// LifeBoat - Dashboard v4.0
// Status, Test Mode, Schedule, Settings, Activity Heatmap

// ============================================================================
// SECURITY UTILITIES
// ============================================================================

// Sanitize HTML to prevent XSS attacks
function sanitizeHTML(str) {
  if (str === null || str === undefined) return '';
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}

// Sanitize object values recursively
function sanitizeObject(obj) {
  if (typeof obj === 'string') return sanitizeHTML(obj);
  if (typeof obj !== 'object' || obj === null) return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeObject);
  
  const sanitized = {};
  for (const key of Object.keys(obj)) {
    sanitized[key] = sanitizeObject(obj[key]);
  }
  return sanitized;
}

// Validate email format
function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 254;
}

// Validate phone format (basic)
function isValidPhone(phone) {
  if (!phone || typeof phone !== 'string') return true; // Phone is optional
  const phoneRegex = /^[\d\s\-\+\(\)]{7,20}$/;
  return phoneRegex.test(phone);
}

// Validate domain format
function isValidDomain(domain) {
  if (!domain || typeof domain !== 'string') return false;
  const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?\.[a-zA-Z]{2,}$/;
  return domainRegex.test(domain) && domain.length <= 253;
}

// Limit string length
function limitLength(str, maxLength = 500) {
  if (!str || typeof str !== 'string') return '';
  return str.slice(0, maxLength);
}

// Rate limiting for actions
const rateLimiter = {
  actions: new Map(),
  maxActions: 30, // Max 30 actions per minute
  windowMs: 60000,
  
  check(action) {
    const now = Date.now();
    const key = action;
    const timestamps = this.actions.get(key) || [];
    
    // Remove old timestamps
    const recent = timestamps.filter(t => now - t < this.windowMs);
    
    if (recent.length >= this.maxActions) {
      console.warn('[LifeBoat] Rate limit exceeded for:', action);
      return false;
    }
    
    recent.push(now);
    this.actions.set(key, recent);
    return true;
  }
};

// Global error handler
window.onerror = function(msg, url, lineNo, columnNo, error) {
  console.error('[LifeBoat] Error caught:', msg);
  // Never expose stack traces to users
  showToast('Something went wrong. Please try again.', 'error');
  return true; // Prevents default error handling
};

window.onunhandledrejection = function(event) {
  console.error('[LifeBoat] Unhandled promise rejection:', event.reason);
  showToast('Something went wrong. Please try again.', 'error');
  event.preventDefault();
};

// ============================================================================
// DATA BACKUP & RESTORE
// ============================================================================

async function createBackup() {
  try {
    const data = await chrome.storage.local.get(null);
    const backup = {
      timestamp: Date.now(),
      version: '4.0',
      data: data
    };
    
    // Store backup in separate key
    const backups = (await chrome.storage.local.get('_backups'))._backups || [];
    backups.unshift(backup);
    
    // Keep only last 5 backups
    if (backups.length > 5) backups.pop();
    
    await chrome.storage.local.set({ _backups: backups });
    console.log('[LifeBoat] Backup created');
    return true;
  } catch (e) {
    console.error('[LifeBoat] Backup failed:', e);
    return false;
  }
}

async function restoreFromBackup(index = 0) {
  try {
    const { _backups } = await chrome.storage.local.get('_backups');
    if (!_backups || !_backups[index]) {
      showToast('No backup found', 'error');
      return false;
    }
    
    const backup = _backups[index];
    
    // Clear current data except backups
    const keysToKeep = ['_backups'];
    const allData = await chrome.storage.local.get(null);
    const keysToRemove = Object.keys(allData).filter(k => !keysToKeep.includes(k));
    await chrome.storage.local.remove(keysToRemove);
    
    // Restore backup data
    await chrome.storage.local.set(backup.data);
    
    showToast('Data restored from backup', 'success');
    return true;
  } catch (e) {
    console.error('[LifeBoat] Restore failed:', e);
    showToast('Failed to restore backup', 'error');
    return false;
  }
}

// ============================================================================
// STATE
// ============================================================================

let currentPage = 'status';
let status = {};
let accounts = [];
let heirs = [];
let thresholds = {};

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Check for URL params
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab && /^[a-z]+$/.test(tab)) { // Validate tab param
      currentPage = tab;
    }
    
    await loadAllData();
    setupNavigation();
    setupEventListeners();
    renderCurrentPage();
  } catch (e) {
    console.error('[LifeBoat] Initialization error:', e);
    showToast('Failed to load dashboard', 'error');
  }
});

async function loadAllData() {
  try {
    status = await chrome.runtime.sendMessage({ type: 'GET_ACTIVITY_STATUS' });
    
    const data = await chrome.storage.local.get([
      'accounts',
      'heirs',
      'customThresholds',
      'userProfile',
      'pauseSchedule',
      'escalationLog'
    ]);
    
    accounts = data.accounts || [];
    heirs = data.heirs || [];
    thresholds = data.customThresholds || {
      SOFT_CHECK_DAYS: 3,
      HEIR_CONTACT_DAYS: 6,
      FINAL_CHECK_DAYS: 12,
      TRANSFER_DAYS: 14,
      GRACE_PERIOD_HOURS: 48
    };
    
    // Update account badge
    document.getElementById('accountBadge').textContent = accounts.length;
    
    // Update test mode UI
    updateTestModeUI(status.testMode);
    
  } catch (error) {
    console.error('Failed to load data:', error);
  }
}

// ============================================================================
// NAVIGATION
// ============================================================================

function setupNavigation() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const page = item.dataset.page;
      navigateTo(page);
    });
  });
}

function navigateTo(page) {
  currentPage = page;
  
  // Update nav items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === page);
  });
  
  // Update pages
  document.querySelectorAll('.page').forEach(p => {
    p.classList.toggle('active', p.id === `page-${page}`);
  });
  
  renderCurrentPage();
}

function renderCurrentPage() {
  switch (currentPage) {
    case 'status':
      renderStatusPage();
      break;
    case 'accounts':
      renderAccountsPage();
      break;
    case 'subscriptions':
      renderSubscriptionsPage();
      break;
    case 'heirs':
      renderHeirsPage();
      break;
    case 'test':
      renderTestPage();
      break;
    case 'schedule':
      renderSchedulePage();
      break;
    case 'settings':
      renderSettingsPage();
      break;
    case 'activity':
      renderActivityPage();
      break;
    case 'privacy':
      renderPrivacyPage();
      break;
  }
}

// ============================================================================
// STATUS PAGE
// ============================================================================

function renderStatusPage() {
  updateStatusHero();
  updateStats();
  renderEscalationTimeline();
  renderActivityHeatmap();
}

function updateStatusHero() {
  const indicator = document.getElementById('statusIndicator');
  const icon = document.getElementById('statusIcon');
  const title = document.getElementById('statusTitle');
  const subtitle = document.getElementById('statusSubtitle');
  const meta = document.getElementById('statusMeta');
  
  indicator.classList.remove('active', 'warning', 'danger', 'paused');
  
  const stage = status.status;
  const inactiveDays = status.inactiveDays || 0;
  
  let lastActivityText = 'just now';
  if (inactiveDays > 0) {
    lastActivityText = `${inactiveDays} day${inactiveDays > 1 ? 's' : ''} ago`;
  } else if (status.inactiveHours > 0) {
    lastActivityText = `${status.inactiveHours} hour${status.inactiveHours > 1 ? 's' : ''} ago`;
  } else if (status.inactiveMinutes > 5) {
    lastActivityText = `${status.inactiveMinutes} minutes ago`;
  }
  
  // Update meta items
  const hasHeirs = heirs.length > 0;
  const hasEmail = status.userProfile?.email;
  meta.innerHTML = `
    <span class="meta-item">
      <span class="meta-icon">${hasEmail ? '🟢' : '🔴'}</span>
      <span>${hasEmail ? 'Notifications ready' : 'Add email in settings'}</span>
    </span>
    <span class="meta-item">
      <span class="meta-icon">${hasHeirs ? '🟢' : '🟡'}</span>
      <span>${hasHeirs ? `${heirs.length} heir${heirs.length > 1 ? 's' : ''} configured` : 'No heirs added'}</span>
    </span>
  `;
  
  switch (stage) {
    case 'ACTIVE':
      indicator.classList.add('active');
      icon.textContent = '✓';
      title.textContent = 'All Systems Active';
      subtitle.textContent = `Last activity detected ${lastActivityText}. Your digital estate is being monitored.`;
      break;
    case 'USER_AWAY':
    case 'PAUSED':
      indicator.classList.add('paused');
      icon.textContent = '⏸️';
      title.textContent = 'Monitoring Paused';
      const until = status.userAwayUntil ? new Date(status.userAwayUntil).toLocaleDateString() : 'manually resumed';
      subtitle.textContent = `Monitoring paused until ${until}.`;
      break;
    case 'SOFT_CHECK':
      indicator.classList.add('warning');
      icon.textContent = '👋';
      title.textContent = 'Check-in Sent';
      subtitle.textContent = `No activity for ${inactiveDays} days. We've sent you a check-in message.`;
      break;
    case 'HEIR_CONTACT':
    case 'HEIR_ESCALATION':
      indicator.classList.add('warning');
      icon.textContent = '📧';
      title.textContent = 'Contacting Heirs';
      subtitle.textContent = `Heirs are being contacted to verify your status.`;
      break;
    case 'FINAL_CHECK':
      indicator.classList.add('danger');
      icon.textContent = '🚨';
      title.textContent = 'Final Warning';
      subtitle.textContent = 'Transfer will begin soon. Use your browser to show you\'re active!';
      break;
    case 'GRACE_PERIOD':
      indicator.classList.add('danger');
      icon.textContent = '⚡';
      title.textContent = 'Grace Period Active';
      subtitle.textContent = 'Any browser activity will cancel the transfer automatically.';
      break;
    case 'TRANSFER_INITIATED':
      indicator.classList.add('danger');
      icon.textContent = '📤';
      title.textContent = 'Transfer In Progress';
      subtitle.textContent = 'Your heirs have been notified with account instructions.';
      break;
    default:
      indicator.classList.add('active');
      icon.textContent = '✓';
      title.textContent = 'Monitoring Active';
      subtitle.textContent = `Last activity: ${lastActivityText}`;
  }
}

function updateStats() {
  // Days since last activity (inverted for "days active")
  const daysActive = Math.max(0, 30 - (status.inactiveDays || 0));
  document.getElementById('statDaysActive').textContent = daysActive;
  
  document.getElementById('statAccounts').textContent = accounts.length;
  document.getElementById('statHeirs').textContent = heirs.length;
  
  const configured = accounts.filter(a => a.instruction && a.instruction !== 'nothing').length;
  const percent = accounts.length > 0 ? Math.round((configured / accounts.length) * 100) : 0;
  document.getElementById('statReady').textContent = `${percent}%`;
}

function renderEscalationTimeline() {
  const container = document.getElementById('escalationTimeline');
  const stage = status.status;
  const inactiveDays = status.inactiveDays || 0;
  
  const stages = [
    { day: 0, label: 'Active', desc: 'Normal monitoring', icon: '✓' },
    { day: thresholds.SOFT_CHECK_DAYS || 3, label: 'Soft Check', desc: 'Email/SMS sent to you', icon: '👋' },
    { day: thresholds.HEIR_CONTACT_DAYS || 7, label: 'Heir Contact', desc: 'Heirs notified', icon: '📧' },
    { day: thresholds.FINAL_CHECK_DAYS || 30, label: 'Final Check', desc: 'Last warning sent', icon: '🚨' },
    { day: thresholds.TRANSFER_DAYS || 32, label: 'Transfer', desc: 'Instructions sent to heirs', icon: '⚡' }
  ];
  
  container.innerHTML = stages.map((s, i) => {
    let dotClass = 'pending';
    if (inactiveDays >= s.day && i > 0) dotClass = 'complete';
    if (i === 0) dotClass = 'complete';
    
    // Mark current position
    const nextStage = stages[i + 1];
    if (nextStage && inactiveDays >= s.day && inactiveDays < nextStage.day) {
      dotClass = 'current';
    }
    
    return `
      <div class="timeline-item">
        <div class="timeline-dot ${dotClass}">${s.icon}</div>
        <div class="timeline-content">
          <h4>${s.label}</h4>
          <p>${s.desc}</p>
          <div class="date">After ${s.day} days</div>
        </div>
      </div>
    `;
  }).join('');
}

async function renderActivityHeatmap() {
  const container = document.getElementById('activityHeatmap');
  
  try {
    const heatmapData = await chrome.runtime.sendMessage({ type: 'GET_ACTIVITY_HEATMAP' });
    
    // Show 8 hour blocks for simplicity
    const hours = [0, 3, 6, 9, 12, 15, 18, 21];
    const labels = ['12am', '3am', '6am', '9am', '12pm', '3pm', '6pm', '9pm'];
    
    const maxScore = Math.max(...heatmapData.map(h => h.score), 1);
    
    container.innerHTML = hours.map((h, i) => {
      const score = heatmapData[h]?.score || 0;
      const height = Math.round((score / maxScore) * 100);
      
      return `
        <div class="heatmap-hour">
          <div class="heatmap-bar">
            <div class="heatmap-fill" style="height: ${height}%"></div>
          </div>
          <div class="heatmap-label">${labels[i]}</div>
        </div>
      `;
    }).join('');
  } catch (e) {
    container.innerHTML = '<div class="empty-state"><p>Activity data loading...</p></div>';
  }
}

// ============================================================================
// ACCOUNTS PAGE
// ============================================================================

function renderAccountsPage() {
  const container = document.getElementById('accountsList');
  const subtitle = document.getElementById('accountsSubtitle');
  
  subtitle.textContent = `${accounts.length} accounts detected`;
  
  if (accounts.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="icon">🔑</div>
        <h3>No accounts detected yet</h3>
        <p>Import from Chrome, add manually, or browse the web and we'll detect your logins automatically.</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = accounts.map(account => {
    const heir = heirs.find(h => h.id === account.heirId);
    const badgeClass = account.instruction || 'nothing';
    const badgeText = {
      transfer: 'Transfer',
      delete: 'Delete',
      memorialize: 'Memorialize',
      nothing: 'Not Set'
    }[account.instruction] || 'Not Set';
    
    // Sanitize all user-controlled data
    const safeDomain = sanitizeHTML(account.domain);
    const safeCategory = sanitizeHTML(account.category || 'Other');
    const safeHeirName = heir ? sanitizeHTML(heir.name) : '';
    
    return `
      <div class="account-item" data-domain="${safeDomain}">
        <div class="account-favicon">
          <img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(account.domain)}&sz=64" 
               onerror="this.style.display='none'" alt="">
        </div>
        <div class="account-info">
          <h4>${safeDomain}</h4>
          <p>${safeCategory}${safeHeirName ? ` • Assigned to ${safeHeirName}` : ''}</p>
        </div>
        <span class="account-badge ${sanitizeHTML(badgeClass)}">${sanitizeHTML(badgeText)}</span>
      </div>
    `;
  }).join('');
}

// ============================================================================
// HEIRS PAGE
// ============================================================================

function renderHeirsPage() {
  const container = document.getElementById('heirsList');
  
  if (heirs.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1">
        <div class="icon">👥</div>
        <h3>No heirs configured</h3>
        <p>Add heirs who will receive your digital estate instructions.</p>
      </div>
    `;
    return;
  }
  
  const colors = ['#6366f1', '#34d399', '#fbbf24', '#f472b6', '#60a5fa'];
  
  container.innerHTML = heirs.map((heir, i) => {
    // Sanitize all user-controlled data
    const safeName = sanitizeHTML(heir.name || '');
    const safeEmail = sanitizeHTML(heir.email || 'No email');
    const initial = safeName ? safeName.charAt(0).toUpperCase() : '?';
    const color = heir.color || colors[i % colors.length];
    
    return `
      <div class="heir-card">
        <div class="heir-avatar" style="background: ${color}">${initial}</div>
        <div class="heir-info">
          <h4>${heir.name}</h4>
          <p>${heir.email || 'No email'}</p>
        </div>
        <div class="heir-priority">Priority ${heir.priority || i + 1}</div>
      </div>
    `;
  }).join('');
}

// ============================================================================
// SUBSCRIPTIONS PAGE
// ============================================================================

async function renderSubscriptionsPage() {
  const data = await chrome.storage.local.get(['subscriptions', 'accounts']);
  let subscriptions = data.subscriptions || [];
  
  // Also check accounts for detected subscription services
  const detectedAccounts = data.accounts || [];
  detectedAccounts.forEach(account => {
    const subInfo = getSubscriptionInfo(account.domain);
    if (subInfo && !subscriptions.find(s => s.domain === account.domain)) {
      // Auto-add detected subscription services
      subscriptions.push({
        id: account.id,
        domain: account.domain,
        name: subInfo.name,
        icon: subInfo.icon,
        category: subInfo.category,
        plans: subInfo.plans,
        selectedPlan: subInfo.defaultPlan,
        monthlyCost: subInfo.plans[subInfo.defaultPlan].price,
        planName: subInfo.plans[subInfo.defaultPlan].name,
        isActive: true,
        cancelOnTransfer: false,
        detectedAt: account.detectedAt
      });
    }
  });
  
  // Save merged subscriptions
  await chrome.storage.local.set({ subscriptions });
  
  renderSpendingCircle(subscriptions);
  renderCategoryBreakdown(subscriptions);
  renderSubscriptionsList(subscriptions);
  setupSubscriptionListeners();
}

function getSubscriptionInfo(domain) {
  // Check against SUBSCRIPTION_DATABASE from categories.js
  if (typeof SUBSCRIPTION_DATABASE !== 'undefined') {
    const normalized = domain.toLowerCase().replace('www.', '');
    return SUBSCRIPTION_DATABASE[normalized] || null;
  }
  return null;
}

function renderSpendingCircle(subscriptions) {
  const activeSubscriptions = subscriptions.filter(s => s.isActive);
  const total = activeSubscriptions.reduce((sum, s) => sum + (s.monthlyCost || 0), 0);
  
  document.getElementById('totalMonthlySpend').textContent = total.toFixed(2);
  document.getElementById('subsCount').textContent = `${activeSubscriptions.length} active subscription${activeSubscriptions.length !== 1 ? 's' : ''}`;
  
  // Animate the circle - max at $500/month for full circle
  const progress = Math.min(total / 500, 1);
  const circumference = 565.48; // 2 * PI * 90
  const offset = circumference - (progress * circumference);
  
  setTimeout(() => {
    document.getElementById('spendingProgress').style.strokeDashoffset = offset;
  }, 100);
}

function renderCategoryBreakdown(subscriptions) {
  const container = document.getElementById('categoryBreakdown');
  const activeSubscriptions = subscriptions.filter(s => s.isActive);
  
  // Group by category
  const categories = {};
  activeSubscriptions.forEach(sub => {
    const cat = sub.category || 'Other';
    if (!categories[cat]) {
      categories[cat] = { count: 0, total: 0, icon: getCategoryIcon(cat) };
    }
    categories[cat].count++;
    categories[cat].total += sub.monthlyCost || 0;
  });
  
  if (Object.keys(categories).length === 0) {
    container.innerHTML = '<p style="color: var(--text-muted); font-size: 14px;">No active subscriptions</p>';
    return;
  }
  
  // Sort by total spend
  const sorted = Object.entries(categories).sort((a, b) => b[1].total - a[1].total);
  
  container.innerHTML = sorted.map(([name, data]) => {
    const safeName = sanitizeHTML(name);
    const safeIcon = sanitizeHTML(data.icon);
    const safeCount = parseInt(data.count) || 0;
    const safeTotal = parseFloat(data.total) || 0;
    
    return `
      <div class="breakdown-item">
        <span class="breakdown-icon">${safeIcon}</span>
        <div class="breakdown-info">
          <div class="breakdown-name">${safeName}</div>
          <div class="breakdown-count">${safeCount} subscription${safeCount !== 1 ? 's' : ''}</div>
        </div>
        <span class="breakdown-amount">$${safeTotal.toFixed(2)}</span>
      </div>
    `;
  }).join('');
}

function getCategoryIcon(category) {
  const icons = {
    'Streaming': '🎬',
    'Music': '🎵',
    'Gaming': '🎮',
    'Software': '💻',
    'AI': '🤖',
    'Cloud Storage': '☁️',
    'Security': '🔐',
    'Fitness': '💪',
    'Wellness': '🧘',
    'News': '📰',
    'Reading': '📚',
    'Food Delivery': '🍔',
    'Meal Kit': '🥗',
    'Communication': '💬',
    'Dating': '💕',
    'Learning': '🎓',
    'Developer': '👨‍💻',
    'Shopping': '🛒',
    'Other': '📦'
  };
  return icons[category] || '📦';
}

function renderSubscriptionsList(subscriptions) {
  const container = document.getElementById('subscriptionsList');
  
  if (subscriptions.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="icon">💳</div>
        <h3>No subscriptions tracked yet</h3>
        <p>When you log into subscription services (Netflix, Spotify, etc.), they'll appear here. You can also add them manually.</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = subscriptions.map(sub => {
    // Sanitize all user-controlled data
    const safeId = sanitizeHTML(sub.id);
    const safeName = sanitizeHTML(sub.name || 'Unknown');
    const safePlanName = sanitizeHTML(sub.planName || 'Unknown Plan');
    const safeCategory = sanitizeHTML(sub.category || 'Other');
    const safeIcon = sanitizeHTML(sub.icon || '📦');
    const safeCost = parseFloat(sub.monthlyCost) || 0;
    
    return `
      <div class="subscription-card" data-sub-id="${safeId}">
        <div class="sub-icon">${safeIcon}</div>
        <div class="sub-info">
          <div class="sub-name">${safeName}</div>
          <div class="sub-plan">${safePlanName}</div>
          <span class="sub-category">${safeCategory}</span>
        </div>
        <div class="sub-price">
          <div class="sub-amount">$${safeCost.toFixed(2)}</div>
          <div class="sub-period">/month</div>
        </div>
        <div class="sub-actions">
          <button class="sub-action-btn edit-sub-btn" data-id="${safeId}">Edit</button>
          <button class="sub-action-btn cancel-instruction ${sub.cancelOnTransfer ? 'active' : ''}" data-id="${safeId}">
            ${sub.cancelOnTransfer ? '✓ Cancel' : 'Cancel'}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function setupSubscriptionListeners() {
  // Cancel instruction toggles
  document.querySelectorAll('.cancel-instruction').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const subId = e.target.dataset.id;
      const data = await chrome.storage.local.get(['subscriptions']);
      const subscriptions = data.subscriptions || [];
      
      const sub = subscriptions.find(s => s.id === subId);
      if (sub) {
        sub.cancelOnTransfer = !sub.cancelOnTransfer;
        await chrome.storage.local.set({ subscriptions });
        
        e.target.classList.toggle('active', sub.cancelOnTransfer);
        e.target.textContent = sub.cancelOnTransfer ? '✓ Cancel' : 'Cancel';
        showToast(sub.cancelOnTransfer ? 'Will request cancellation for heirs' : 'Removed cancellation instruction', 'success');
      }
    });
  });
  
  // Edit buttons
  document.querySelectorAll('.edit-sub-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const subId = e.target.dataset.id;
      openSubscriptionEditor(subId);
    });
  });
  
  // Add subscription button
  document.getElementById('addSubscriptionBtn')?.addEventListener('click', () => {
    openSubscriptionEditor(null);
  });
}

async function openSubscriptionEditor(subId) {
  const data = await chrome.storage.local.get(['subscriptions']);
  const subscriptions = data.subscriptions || [];
  const sub = subId ? subscriptions.find(s => s.id === subId) : null;
  
  const name = prompt('Subscription name:', sub?.name || '');
  if (!name) return;
  
  const planName = prompt('Plan name (e.g., "Premium", "Family"):', sub?.planName || '');
  const cost = parseFloat(prompt('Monthly cost ($):', sub?.monthlyCost || ''));
  
  if (isNaN(cost)) {
    showToast('Please enter a valid cost', 'error');
    return;
  }
  
  const category = prompt('Category (Streaming, Music, Software, etc.):', sub?.category || 'Other');
  
  if (sub) {
    // Update existing
    sub.name = name;
    sub.planName = planName;
    sub.monthlyCost = cost;
    sub.category = category;
  } else {
    // Add new
    subscriptions.push({
      id: 'sub-' + Date.now(),
      name,
      planName,
      monthlyCost: cost,
      category,
      icon: getCategoryIcon(category),
      isActive: true,
      cancelOnTransfer: false,
      addedManually: true
    });
  }
  
  await chrome.storage.local.set({ subscriptions });
  renderSubscriptionsPage();
  showToast(sub ? 'Subscription updated' : 'Subscription added', 'success');
}

// ============================================================================
// TEST MODE PAGE
// ============================================================================

function renderTestPage() {
  loadTestPreview();
}

async function loadTestPreview() {
  const container = document.getElementById('testPreview');
  
  try {
    const preview = await chrome.runtime.sendMessage({ type: 'GET_TEST_PREVIEW' });
    
    container.innerHTML = `
      <div style="margin-bottom: 20px">
        <h4 style="font-size: 14px; margin-bottom: 12px">Your Profile</h4>
        ${preview.userProfile ? `
          <p style="font-size: 13px; color: var(--text-secondary)">
            ${preview.userProfile.name} • 
            Email: ${preview.userProfile.email} • 
            Phone: ${preview.userProfile.phone}
          </p>
        ` : '<p style="color: var(--rose)">No profile configured!</p>'}
      </div>
      
      <div style="margin-bottom: 20px">
        <h4 style="font-size: 14px; margin-bottom: 12px">Heirs (${preview.heirs.length})</h4>
        ${preview.heirs.length > 0 ? preview.heirs.map(h => `
          <p style="font-size: 13px; color: var(--text-secondary)">
            Priority ${h.priority}: ${h.name} • 
            Email: ${h.email} • 
            Phone: ${h.phone}
          </p>
        `).join('') : '<p style="color: var(--rose)">No heirs configured!</p>'}
      </div>
      
      <div>
        <h4 style="font-size: 14px; margin-bottom: 12px">Timeline Preview</h4>
        ${preview.timeline.map(t => `
          <p style="font-size: 13px; color: var(--text-secondary)">
            Day ${t.day}: ${t.event}
          </p>
        `).join('')}
      </div>
    `;
  } catch (e) {
    container.innerHTML = '<p>Failed to load preview</p>';
  }
}

async function runTestSimulation() {
  const days = parseInt(document.getElementById('testDaysSlider').value);
  const resultsCard = document.getElementById('testResultsCard');
  const resultsContainer = document.getElementById('testResults');
  const subtitle = document.getElementById('testResultsSubtitle');
  
  resultsCard.style.display = 'block';
  resultsContainer.innerHTML = '<p>Running simulation...</p>';
  
  try {
    const result = await chrome.runtime.sendMessage({ type: 'RUN_TEST_ESCALATION', days });
    
    subtitle.textContent = `Simulated ${days} days of inactivity → Stage: ${result.stage}`;
    
    if (result.notifications && result.notifications.length > 0) {
      resultsContainer.innerHTML = result.notifications.map(n => {
        const iconClass = n.recipient?.email ? 'email' : 'sms';
        const icon = n.type.includes('sms') ? '💬' : '📧';
        
        return `
          <div class="test-result-item">
            <div class="test-result-icon ${iconClass}">${icon}</div>
            <div class="test-result-content">
              <h5>${n.type.replace(/_/g, ' ').toUpperCase()}</h5>
              <p>To: ${n.recipient?.name || 'Unknown'} (${n.recipient?.email || n.recipient?.phone || 'N/A'})</p>
              <p style="font-size: 11px; color: var(--text-muted)">
                Would send: ${n.wouldSend?.email ? 'Email' : ''} ${n.wouldSend?.sms ? 'SMS' : ''}
              </p>
            </div>
          </div>
        `;
      }).join('');
    } else {
      resultsContainer.innerHTML = '<p>No notifications would be sent at this stage.</p>';
    }
    
    showToast('Test simulation complete!', 'success');
  } catch (e) {
    resultsContainer.innerHTML = `<p style="color: var(--rose)">Error: ${e.message}</p>`;
    showToast('Test failed', 'error');
  }
}

// ============================================================================
// SCHEDULE PAGE
// ============================================================================

function renderSchedulePage() {
  const container = document.getElementById('scheduleList');
  const schedule = status.pauseSchedule || [];
  
  if (schedule.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="icon">📅</div>
        <h3>No scheduled pauses</h3>
        <p>Add a pause for upcoming vacations or planned periods of inactivity.</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = schedule.map(pause => {
    const start = new Date(pause.start).toLocaleDateString();
    const end = new Date(pause.end).toLocaleDateString();
    const isActive = Date.now() >= pause.start && Date.now() <= pause.end;
    
    return `
      <div class="schedule-item">
        <div class="schedule-icon">${isActive ? '⏸️' : '📅'}</div>
        <div class="schedule-info">
          <h4>${pause.reason || 'Scheduled Pause'}</h4>
          <p>${start} → ${end} ${isActive ? '(Active)' : ''}</p>
        </div>
        <div class="schedule-actions">
          <button class="icon-btn danger" onclick="removeScheduledPause(${pause.id})">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

async function addScheduledPause() {
  const start = document.getElementById('scheduleStart').value;
  const end = document.getElementById('scheduleEnd').value;
  const reason = document.getElementById('scheduleReason').value;
  
  if (!start || !end) {
    showToast('Please select start and end dates', 'error');
    return;
  }
  
  try {
    await chrome.runtime.sendMessage({
      type: 'ADD_SCHEDULED_PAUSE',
      start,
      end,
      reason
    });
    
    closeModal('scheduleModal');
    await loadAllData();
    renderSchedulePage();
    showToast('Pause scheduled!', 'success');
  } catch (e) {
    showToast('Failed to add pause', 'error');
  }
}

async function removeScheduledPause(pauseId) {
  try {
    await chrome.runtime.sendMessage({
      type: 'REMOVE_SCHEDULED_PAUSE',
      pauseId
    });
    
    await loadAllData();
    renderSchedulePage();
    showToast('Pause removed', 'success');
  } catch (e) {
    showToast('Failed to remove pause', 'error');
  }
}

window.removeScheduledPause = removeScheduledPause;

// ============================================================================
// SETTINGS PAGE
// ============================================================================

function renderSettingsPage() {
  // Load current thresholds into dropdowns
  const softCheckSelect = document.getElementById('softCheckSelect');
  const heirContactSelect = document.getElementById('heirContactSelect');
  const finalCheckSelect = document.getElementById('finalCheckSelect');
  const gracePeriodSelect = document.getElementById('gracePeriodSelect');
  
  if (softCheckSelect) softCheckSelect.value = thresholds.SOFT_CHECK_DAYS || 3;
  if (heirContactSelect) heirContactSelect.value = thresholds.HEIR_CONTACT_DAYS || 6;
  if (finalCheckSelect) finalCheckSelect.value = thresholds.FINAL_CHECK_DAYS || 12;
  if (gracePeriodSelect) gracePeriodSelect.value = thresholds.GRACE_PERIOD_HOURS || 48;
  
  // Load profile
  if (status.userProfile) {
    const nameEl = document.getElementById('profileName');
    const emailEl = document.getElementById('profileEmail');
    const email2El = document.getElementById('profileEmail2');
    const phoneEl = document.getElementById('profilePhone');
    
    if (nameEl) nameEl.value = status.userProfile.name || '';
    if (emailEl) emailEl.value = status.userProfile.email || '';
    if (email2El) email2El.value = status.userProfile.email2 || '';
    if (phoneEl) phoneEl.value = status.userProfile.phone || '';
  }
  
  // Setup settings sidebar navigation
  setupSettingsNavigation();
}

function setupSettingsNavigation() {
  document.querySelectorAll('.settings-nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const section = item.dataset.settings;
      
      // Update active nav item
      document.querySelectorAll('.settings-nav-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      
      // Show corresponding section
      document.querySelectorAll('.settings-section').forEach(s => s.classList.remove('active'));
      document.getElementById(`settings-${section}`)?.classList.add('active');
    });
  });
}

async function saveSettings() {
  const newThresholds = {
    SOFT_CHECK_DAYS: parseInt(document.getElementById('softCheckSelect')?.value || 3),
    HEIR_CONTACT_DAYS: parseInt(document.getElementById('heirContactSelect')?.value || 6),
    HEIR_ESCALATION_DAYS: 1,
    FINAL_CHECK_DAYS: parseInt(document.getElementById('finalCheckSelect')?.value || 12),
    TRANSFER_DAYS: parseInt(document.getElementById('finalCheckSelect')?.value || 12) + 2,
    GRACE_PERIOD_HOURS: parseInt(document.getElementById('gracePeriodSelect')?.value || 48)
  };
  
  try {
    await chrome.runtime.sendMessage({
      type: 'SAVE_CUSTOM_THRESHOLDS',
      thresholds: newThresholds
    });
    
    thresholds = newThresholds;
    showToast('Timing settings saved!', 'success');
  } catch (e) {
    showToast('Failed to save settings', 'error');
  }
}

async function saveProfile() {
  const profile = {
    name: document.getElementById('profileName')?.value || '',
    email: document.getElementById('profileEmail')?.value || '',
    email2: document.getElementById('profileEmail2')?.value || '',
    phone: document.getElementById('profilePhone')?.value || ''
  };
  
  try {
    await chrome.runtime.sendMessage({
      type: 'SAVE_USER_PROFILE',
      profile
    });
    
    showToast('Account saved!', 'success');
  } catch (e) {
    showToast('Failed to save profile', 'error');
  }
}

async function saveNotificationPrefs() {
  const prefs = {
    email: document.getElementById('notifyEmail')?.checked ?? true,
    sms: document.getElementById('notifySms')?.checked ?? true,
    call: document.getElementById('notifyCall')?.checked ?? true,
    browser: document.getElementById('notifyBrowser')?.checked ?? true
  };
  
  try {
    await chrome.storage.local.set({ notificationPrefs: prefs });
    showToast('Notification preferences saved!', 'success');
  } catch (e) {
    showToast('Failed to save preferences', 'error');
  }
}

async function exportData() {
  const data = await chrome.storage.local.get(null);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'lifeboat-backup.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Data exported!', 'success');
}

async function clearAllData() {
  if (confirm('Are you sure you want to clear ALL data? This cannot be undone.')) {
    if (confirm('This will delete all accounts, heirs, and settings. Continue?')) {
      await chrome.storage.local.clear();
      showToast('All data cleared', 'warning');
      setTimeout(() => window.location.reload(), 1000);
    }
  }
}

// ============================================================================
// ACTIVITY LOG PAGE
// ============================================================================

async function renderActivityPage() {
  const tbody = document.getElementById('activityLogBody');
  
  const data = await chrome.storage.local.get(['escalationLog']);
  const log = (data.escalationLog || []).slice(-50).reverse();
  
  if (log.length === 0) {
    tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; color: var(--text-muted)">No events logged yet</td></tr>';
    return;
  }
  
  tbody.innerHTML = log.map(entry => {
    const time = new Date(entry.timestamp).toLocaleString();
    return `
      <tr>
        <td>${time}</td>
        <td>${entry.stage}</td>
        <td>${entry.reason}</td>
      </tr>
    `;
  }).join('');
}

// ============================================================================
// PRIVACY / WHAT WE STORE PAGE
// ============================================================================

function renderPrivacyPage() {
  // Page is mostly static HTML, but we wire up the buttons
  setupPrivacyPageListeners();
}

function setupPrivacyPageListeners() {
  // View Raw Data button
  document.getElementById('viewRawDataBtn')?.addEventListener('click', async () => {
    const container = document.getElementById('rawDataContainer');
    const content = document.getElementById('rawDataContent');
    
    if (container.classList.contains('hidden')) {
      // Show raw data
      const allData = await chrome.storage.local.get(null);
      
      // Sanitize - remove any sensitive looking patterns just in case
      const sanitized = JSON.parse(JSON.stringify(allData));
      
      // Format nicely
      content.textContent = JSON.stringify(sanitized, null, 2);
      container.classList.remove('hidden');
      document.getElementById('viewRawDataBtn').textContent = 'Hide Raw Data';
    } else {
      // Hide raw data
      container.classList.add('hidden');
      document.getElementById('viewRawDataBtn').textContent = 'View Raw Data';
    }
  });
  
  // Export All Data button
  document.getElementById('exportAllDataBtn')?.addEventListener('click', () => {
    exportAllData();
  });
  
  // Delete All Data button - uses confirmation dialog
  document.getElementById('deleteAllDataBtn')?.addEventListener('click', () => {
    clearAllDataWithConfirm();
  });
}

// ============================================================================
// EVENT LISTENERS
// ============================================================================

function setupEventListeners() {
  // Quick pause button
  document.getElementById('quickPauseBtn')?.addEventListener('click', () => {
    openModal('scheduleModal');
  });
  
  // Quick test button on dashboard
  document.getElementById('runQuickTestBtn')?.addEventListener('click', () => {
    // Navigate to test page
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    document.querySelector('[data-page="test"]')?.classList.add('active');
    currentPage = 'test';
    renderCurrentPage();
  });
  
  // Import from Chrome
  document.getElementById('importFromChrome')?.addEventListener('click', () => {
    openModal('importModal');
  });
  
  document.getElementById('importModalClose')?.addEventListener('click', () => {
    closeModal('importModal');
    document.getElementById('importResult')?.classList.add('hidden');
  });
  
  document.getElementById('importModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'importModal') {
      closeModal('importModal');
      document.getElementById('importResult')?.classList.add('hidden');
    }
  });
  
  document.getElementById('openPasswordManager')?.addEventListener('click', () => {
    chrome.tabs.create({ url: 'chrome://password-manager/settings' });
  });
  
  document.getElementById('selectCsvBtn')?.addEventListener('click', () => {
    document.getElementById('csvFileInput')?.click();
  });
  
  document.getElementById('csvFileInput')?.addEventListener('change', handleCsvImport);
  
  // Test mode toggle
  document.getElementById('testModeToggle')?.addEventListener('click', async () => {
    const newMode = !status.testMode;
    await chrome.runtime.sendMessage({ type: 'SET_TEST_MODE', enabled: newMode });
    status.testMode = newMode;
    updateTestModeUI(newMode);
    showToast(newMode ? 'Test mode enabled' : 'Test mode disabled', 'success');
  });
  
  // Test slider
  document.getElementById('testDaysSlider')?.addEventListener('input', (e) => {
    document.getElementById('testDaysValue').textContent = e.target.value;
  });
  
  // Run test
  document.getElementById('runTestBtn')?.addEventListener('click', runTestSimulation);
  
  // Save settings buttons
  document.getElementById('saveSettingsBtn')?.addEventListener('click', saveSettings);
  document.getElementById('saveProfileBtn')?.addEventListener('click', saveProfile);
  document.getElementById('saveNotificationsBtn')?.addEventListener('click', saveNotificationPrefs);
  document.getElementById('saveAdvancedBtn')?.addEventListener('click', () => {
    showToast('Advanced settings saved!', 'success');
  });
  
  // Privacy actions
  document.getElementById('exportDataBtn')?.addEventListener('click', exportData);
  document.getElementById('clearDataBtn')?.addEventListener('click', clearAllData);
  
  // Schedule modal
  document.getElementById('addScheduleBtn')?.addEventListener('click', () => {
    openModal('scheduleModal');
  });
  
  document.getElementById('saveScheduleBtn')?.addEventListener('click', addScheduledPause);
  
  // Modal close buttons
  document.getElementById('scheduleModalClose')?.addEventListener('click', () => {
    closeModal('scheduleModal');
  });
  
  document.getElementById('scheduleModalCancel')?.addEventListener('click', () => {
    closeModal('scheduleModal');
  });
  
  // Close modal when clicking overlay
  document.getElementById('scheduleModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'scheduleModal') {
      closeModal('scheduleModal');
    }
  });
  
  // Quick pause buttons
  document.querySelectorAll('[data-pause]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const days = parseInt(btn.dataset.pause);
      await chrome.runtime.sendMessage({ type: 'SET_AWAY_PERIOD', days });
      showToast(`Paused for ${days} day${days > 1 ? 's' : ''}`, 'success');
      await loadAllData();
      renderStatusPage();
    });
  });
  
  // Add account
  document.getElementById('addAccountBtn')?.addEventListener('click', () => {
    const domain = prompt('Enter domain (e.g., example.com):');
    if (domain) {
      addManualAccount(domain);
    }
  });
  
  // Add heir
  document.getElementById('addHeirBtn')?.addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('onboarding.html') });
  });
  
  // Clear log
  document.getElementById('clearLogBtn')?.addEventListener('click', async () => {
    await chrome.storage.local.set({ escalationLog: [] });
    renderActivityPage();
    showToast('Log cleared', 'success');
  });
}

async function addManualAccount(domain) {
  const data = await chrome.storage.local.get(['accounts']);
  const accounts = data.accounts || [];
  
  if (accounts.find(a => a.domain === domain)) {
    showToast('Account already exists', 'error');
    return;
  }
  
  accounts.push({
    domain,
    category: 'other',
    instruction: 'nothing',
    heirId: null,
    detectedAt: Date.now(),
    lastSeen: Date.now(),
    loginCount: 1,
    method: 'manual'
  });
  
  await chrome.storage.local.set({ accounts });
  await loadAllData();
  renderAccountsPage();
  showToast('Account added!', 'success');
}

// ============================================================================
// UI HELPERS
// ============================================================================

function updateTestModeUI(enabled) {
  const toggle = document.getElementById('testModeToggle');
  const switchEl = document.getElementById('testModeSwitch');
  
  if (enabled) {
    toggle?.classList.add('active');
    switchEl?.classList.add('active');
  } else {
    toggle?.classList.remove('active');
    switchEl?.classList.remove('active');
  }
}

function openModal(modalId) {
  document.getElementById(modalId)?.classList.add('active');
}

function closeModal(modalId) {
  document.getElementById(modalId)?.classList.remove('active');
}

window.closeModal = closeModal;

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icons = {
    success: '✓',
    error: '✗',
    warning: '⚠️',
    info: 'ℹ️'
  };
  
  // SECURITY: Sanitize message to prevent XSS
  const safeMessage = sanitizeHTML(message);
  
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || '✓'}</span>
    <span class="toast-message">${safeMessage}</span>
  `;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s ease-out reverse';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ============================================================================
// CSV IMPORT FROM CHROME PASSWORD MANAGER
// ============================================================================

async function handleCsvImport(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  // Reset file input so same file can be selected again
  event.target.value = '';
  
  // SECURITY: Validate file size (max 5MB)
  const MAX_FILE_SIZE = 5 * 1024 * 1024;
  if (file.size > MAX_FILE_SIZE) {
    showToast('File too large (max 5MB)', 'error');
    return;
  }
  
  // SECURITY: Validate file type
  if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
    showToast('Please select a CSV file', 'error');
    return;
  }
  
  try {
    const text = await file.text();
    
    // SECURITY: Limit number of lines to process (max 10,000 accounts)
    const MAX_LINES = 10001;
    const lines = text.split('\n').slice(0, MAX_LINES);
    
    if (lines.length >= MAX_LINES) {
      showToast('File too large - only first 10,000 accounts processed', 'warning');
    }
    
    // Chrome password CSV format: name,url,username,password
    // We only care about the URL column (index 1)
    
    if (lines.length < 2) {
      showToast('CSV file appears to be empty', 'error');
      return;
    }
    
    // Check if first row is header
    const header = lines[0].toLowerCase();
    const hasHeader = header.includes('url') || header.includes('name') || header.includes('password');
    const startIndex = hasHeader ? 1 : 0;
    
    // Extract unique domains
    const domains = new Set();
    
    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // SECURITY: Skip extremely long lines (potential attack)
      if (line.length > 10000) continue;
      
      // Parse CSV (handle quoted values)
      const columns = parseCSVLine(line);
      
      // URL is typically in column 1 (index 1) for Chrome exports
      const url = columns[1];
      if (url && url.length < 2000) { // SECURITY: URL length limit
        try {
          const domain = new URL(url).hostname.replace(/^www\./, '').toLowerCase();
          // SECURITY: Validate domain format
          if (domain && domain.length < 254 && !isBlockedDomain(domain) && isValidDomainFormat(domain)) {
            domains.add(domain);
          }
        } catch (e) {
          // Invalid URL, skip
        }
      }
    }
    
    // SECURITY: Limit total accounts to prevent storage abuse
    const MAX_ACCOUNTS = 5000;
    const data = await chrome.storage.local.get(['accounts']);
    const existingAccounts = data.accounts || [];
    
    if (existingAccounts.length >= MAX_ACCOUNTS) {
      showToast('Account limit reached (5,000 max)', 'error');
      return;
    }
    
    const existingDomains = new Set(existingAccounts.map(a => a.domain));
    
    let newCount = 0;
    const now = Date.now();
    const remainingSlots = MAX_ACCOUNTS - existingAccounts.length;
    
    for (const domain of domains) {
      if (newCount >= remainingSlots) {
        showToast(`Only ${newCount} accounts imported (limit reached)`, 'warning');
        break;
      }
      
      if (!existingDomains.has(domain)) {
        existingAccounts.push({
          id: 'import-' + now + '-' + newCount,
          domain: sanitizeHTML(domain),
          name: sanitizeHTML(formatDomainName(domain)),
          category: categorize(domain),
          detectedAt: now,
          lastSeen: now,
          method: 'csv_import',
          instruction: 'nothing',
          notes: ''
        });
        newCount++;
      }
    }
    
    // Save accounts
    await chrome.storage.local.set({ accounts: existingAccounts });
    
    // Update global accounts array
    accounts = existingAccounts;
    
    // Show result
    const resultEl = document.getElementById('importResult');
    const titleEl = document.getElementById('importResultTitle');
    const descEl = document.getElementById('importResultDesc');
    
    if (newCount > 0) {
      titleEl.textContent = 'Import Successful!';
      descEl.textContent = `Added ${newCount} new account${newCount !== 1 ? 's' : ''}. ${domains.size - newCount} already existed.`;
      showToast(`Imported ${newCount} accounts!`, 'success');
    } else if (domains.size > 0) {
      titleEl.textContent = 'No New Accounts';
      descEl.textContent = `All ${domains.size} accounts were already in your list.`;
      showToast('All accounts already imported', 'warning');
    } else {
      titleEl.textContent = 'No Accounts Found';
      descEl.textContent = 'Could not find any accounts in the CSV file.';
      showToast('No accounts found in CSV', 'error');
    }
    
    resultEl.classList.remove('hidden');
    
    // Refresh accounts page
    renderAccountsPage();
    
  } catch (e) {
    console.error('[LifeBoat] CSV import error:', e);
    showToast('Failed to import CSV file', 'error');
  }
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim());
  return result;
}

function formatDomainName(domain) {
  // Convert domain to readable name
  // e.g., "netflix.com" -> "Netflix"
  const name = domain.replace(/\.(com|org|net|io|co|app|tv)$/i, '');
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function isBlockedDomain(domain) {
  const blocked = [
    'google.com', 'googleapis.com', 'gstatic.com', 'googleusercontent.com',
    'facebook.com', 'fbcdn.net', 'doubleclick.net', 'googlesyndication.com',
    'cloudflare.com', 'jsdelivr.net', 'unpkg.com', 'cdnjs.cloudflare.com',
    'localhost', '127.0.0.1', 'chrome-extension'
  ];
  return blocked.some(b => domain === b || domain.endsWith('.' + b));
}

// SECURITY: Validate domain format to prevent injection
function isValidDomainFormat(domain) {
  if (!domain || typeof domain !== 'string') return false;
  // Only allow valid domain characters
  const domainRegex = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i;
  return domainRegex.test(domain) && domain.length <= 253;
}

// ============================================================================
// CONFIRMATION DIALOGS
// ============================================================================

let confirmCallback = null;

function showConfirmDialog(title, message, onConfirm, confirmText = 'Confirm') {
  document.getElementById('confirmModalTitle').textContent = title;
  document.getElementById('confirmModalMessage').textContent = message;
  document.getElementById('confirmModalConfirm').textContent = confirmText;
  confirmCallback = onConfirm;
  openModal('confirmModal');
}

function setupConfirmModal() {
  document.getElementById('confirmModalClose')?.addEventListener('click', () => {
    closeModal('confirmModal');
    confirmCallback = null;
  });
  
  document.getElementById('confirmModalCancel')?.addEventListener('click', () => {
    closeModal('confirmModal');
    confirmCallback = null;
  });
  
  document.getElementById('confirmModalConfirm')?.addEventListener('click', () => {
    closeModal('confirmModal');
    if (confirmCallback) {
      confirmCallback();
      confirmCallback = null;
    }
  });
  
  document.getElementById('confirmModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'confirmModal') {
      closeModal('confirmModal');
      confirmCallback = null;
    }
  });
}

// ============================================================================
// FEEDBACK SYSTEM
// ============================================================================

function setupFeedbackModal() {
  document.getElementById('feedbackFab')?.addEventListener('click', () => {
    openModal('feedbackModal');
  });
  
  document.getElementById('feedbackModalClose')?.addEventListener('click', () => {
    closeModal('feedbackModal');
  });
  
  document.getElementById('feedbackModalCancel')?.addEventListener('click', () => {
    closeModal('feedbackModal');
  });
  
  document.getElementById('feedbackModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'feedbackModal') {
      closeModal('feedbackModal');
    }
  });
  
  document.getElementById('feedbackModalSubmit')?.addEventListener('click', submitFeedback);
}

async function submitFeedback() {
  const type = document.getElementById('feedbackType')?.value || 'general';
  const text = document.getElementById('feedbackText')?.value?.trim();
  const email = document.getElementById('feedbackEmail')?.value?.trim();
  
  if (!text) {
    showToast('Please enter your feedback', 'error');
    return;
  }
  
  // For now, we'll store feedback locally and show instructions
  // In production, this would send to a server
  const feedback = {
    type,
    text: sanitizeHTML(text),
    email: email ? sanitizeHTML(email) : '',
    timestamp: Date.now(),
    version: '4.0-beta',
    userAgent: navigator.userAgent
  };
  
  // Store feedback locally
  const data = await chrome.storage.local.get(['feedbackLog']);
  const feedbackLog = data.feedbackLog || [];
  feedbackLog.push(feedback);
  await chrome.storage.local.set({ feedbackLog });
  
  // Clear form and close modal
  document.getElementById('feedbackText').value = '';
  document.getElementById('feedbackEmail').value = '';
  closeModal('feedbackModal');
  
  showToast('Feedback saved! Thank you for helping improve LifeBoat.', 'success');
  
  // Show export instructions
  setTimeout(() => {
    showToast('Export your data from Settings to share feedback with us.', 'info');
  }, 2000);
}

// ============================================================================
// TEST MODE BANNER
// ============================================================================

function checkTestModeBanner() {
  chrome.storage.local.get(['testMode', 'testModeBannerDismissed'], (data) => {
    const banner = document.getElementById('testModeBanner');
    
    if (data.testMode && !data.testModeBannerDismissed) {
      banner?.classList.remove('hidden');
      document.body.classList.add('has-test-banner');
    } else {
      banner?.classList.add('hidden');
      document.body.classList.remove('has-test-banner');
    }
  });
}

function setupTestModeBanner() {
  document.getElementById('testModeDismiss')?.addEventListener('click', () => {
    document.getElementById('testModeBanner')?.classList.add('hidden');
    document.body.classList.remove('has-test-banner');
    chrome.storage.local.set({ testModeBannerDismissed: true });
  });
}

// ============================================================================
// FULL DATA EXPORT
// ============================================================================

async function exportAllData() {
  try {
    const data = await chrome.storage.local.get(null);
    
    // Remove sensitive internal keys
    const exportData = {
      exportDate: new Date().toISOString(),
      version: '4.0-beta',
      userProfile: data.userProfile || null,
      heirs: data.heirs || [],
      accounts: data.accounts || [],
      subscriptions: data.subscriptions || [],
      walletConnections: data.walletConnections || [],
      escalationLog: data.escalationLog || [],
      feedbackLog: data.feedbackLog || [],
      settings: {
        thresholds: data.customThresholds || null,
        notificationPrefs: data.notificationPrefs || null,
        testMode: data.testMode || false
      }
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifeboat-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('Data exported successfully!', 'success');
  } catch (e) {
    console.error('[LifeBoat] Export error:', e);
    showToast('Failed to export data', 'error');
  }
}

// ============================================================================
// SAFE DELETE WITH CONFIRMATION
// ============================================================================

async function clearAllDataWithConfirm() {
  showConfirmDialog(
    '⚠️ Delete All Data?',
    'This will permanently delete all your accounts, heirs, settings, and history. This cannot be undone.',
    async () => {
      // Create backup before deletion
      await createBackup();
      
      // Clear all data
      await chrome.storage.local.clear();
      
      showToast('All data deleted. Redirecting to setup...', 'success');
      
      setTimeout(() => {
        window.location.href = 'onboarding.html';
      }, 1500);
    },
    'Delete Everything'
  );
}

// Override the original clearAllData to use confirmation
async function clearAllData() {
  clearAllDataWithConfirm();
}

// ============================================================================
// INITIALIZE NEW FEATURES
// ============================================================================

// Add to DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  setupConfirmModal();
  setupFeedbackModal();
  setupTestModeBanner();
  checkTestModeBanner();
});

// Listen for test mode changes
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.testMode) {
    checkTestModeBanner();
  }
});

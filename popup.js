// LifeBoat - Popup v4.0
// Quick Actions, Visual Status, Test Mode

document.addEventListener('DOMContentLoaded', async () => {
  await checkOnboardingStatus();
  await loadStatus();
  setupEventListeners();
});

// ============================================================================
// STATUS LOADING
// ============================================================================

async function loadStatus() {
  try {
    const status = await chrome.runtime.sendMessage({ type: 'GET_ACTIVITY_STATUS' });
    updateStatusDisplay(status);
    updateTimeline(status);
    updateMilestone(status);
    updateStats(status);
    updateTestModeUI(status.testMode);
    checkGracePeriod(status);
  } catch (error) {
    console.error('Failed to load status:', error);
  }
}

function updateStatusDisplay(status) {
  const indicator = document.getElementById('statusIndicator');
  const icon = document.getElementById('statusIcon');
  const label = document.getElementById('statusLabel');
  const sublabel = document.getElementById('statusSublabel');
  
  // Remove all status classes
  indicator.classList.remove('active', 'warning', 'danger', 'paused');
  
  const stage = status.status;
  const inactiveDays = status.inactiveDays || 0;
  const inactiveHours = status.inactiveHours || 0;
  
  // Format last activity
  let lastActivityText = 'just now';
  if (inactiveDays > 0) {
    lastActivityText = `${inactiveDays} day${inactiveDays > 1 ? 's' : ''} ago`;
  } else if (inactiveHours > 0) {
    lastActivityText = `${inactiveHours} hour${inactiveHours > 1 ? 's' : ''} ago`;
  } else if (status.inactiveMinutes > 5) {
    lastActivityText = `${status.inactiveMinutes} minutes ago`;
  }
  
  switch (stage) {
    case 'ACTIVE':
      indicator.classList.add('active');
      icon.textContent = '✓';
      label.textContent = 'All Good';
      sublabel.textContent = `Last activity: ${lastActivityText}`;
      break;
      
    case 'USER_AWAY':
      indicator.classList.add('paused');
      icon.textContent = '✈️';
      label.textContent = 'Away Mode';
      const awayUntil = new Date(status.userAwayUntil);
      sublabel.textContent = `Until ${awayUntil.toLocaleDateString()}`;
      break;
      
    case 'PAUSED':
      indicator.classList.add('paused');
      icon.textContent = '⏸️';
      label.textContent = 'Paused';
      sublabel.textContent = 'Scheduled pause active';
      break;
      
    case 'SOFT_CHECK':
      indicator.classList.add('warning');
      icon.textContent = '👋';
      label.textContent = 'Check-in Sent';
      sublabel.textContent = `${inactiveDays} days inactive — verify you're okay`;
      break;
      
    case 'HEIR_CONTACT':
    case 'HEIR_ESCALATION':
      indicator.classList.add('warning');
      icon.textContent = '📧';
      label.textContent = 'Contacting Heirs';
      const attempts = status.heirContactAttempts?.length || 0;
      sublabel.textContent = `${attempts} heir${attempts !== 1 ? 's' : ''} contacted`;
      break;
      
    case 'FINAL_CHECK':
      indicator.classList.add('danger');
      icon.textContent = '🚨';
      label.textContent = 'Final Warning';
      sublabel.textContent = 'Transfer begins soon — confirm you\'re alive!';
      break;
      
    case 'GRACE_PERIOD':
      indicator.classList.add('danger');
      icon.textContent = '⚡';
      label.textContent = 'Grace Period';
      sublabel.textContent = 'Any activity cancels transfer';
      break;
      
    case 'TRANSFER_INITIATED':
      indicator.classList.add('danger');
      icon.textContent = '📤';
      label.textContent = 'Transfer Active';
      sublabel.textContent = 'Heirs have been notified';
      break;
      
    default:
      indicator.classList.add('active');
      icon.textContent = '✓';
      label.textContent = 'Monitoring';
      sublabel.textContent = `Last activity: ${lastActivityText}`;
  }
}

function updateTimeline(status) {
  const thresholds = status.thresholds || {};
  const inactiveDays = status.inactiveDays || 0;
  const stage = status.status;
  
  // Update labels
  document.getElementById('softLabel').textContent = `${thresholds.SOFT_CHECK_DAYS || 3}d`;
  document.getElementById('heirLabel').textContent = `${thresholds.HEIR_CONTACT_DAYS || 7}d`;
  document.getElementById('finalLabel').textContent = `${thresholds.FINAL_CHECK_DAYS || 30}d`;
  document.getElementById('transferLabel').textContent = `${thresholds.TRANSFER_DAYS || 32}d`;
  
  // Reset all dots and lines
  for (let i = 0; i <= 4; i++) {
    const dot = document.getElementById(`dot${i}`);
    const line = document.getElementById(`line${i}`);
    dot?.classList.remove('complete', 'current', 'danger');
    line?.classList.remove('complete');
  }
  
  // Determine current position
  let currentDot = 0;
  if (inactiveDays >= (thresholds.TRANSFER_DAYS || 32)) currentDot = 4;
  else if (inactiveDays >= (thresholds.FINAL_CHECK_DAYS || 30)) currentDot = 3;
  else if (inactiveDays >= (thresholds.HEIR_CONTACT_DAYS || 7)) currentDot = 2;
  else if (inactiveDays >= (thresholds.SOFT_CHECK_DAYS || 3)) currentDot = 1;
  
  // Mark completed dots and lines
  for (let i = 0; i < currentDot; i++) {
    document.getElementById(`dot${i}`)?.classList.add('complete');
    document.getElementById(`line${i}`)?.classList.add('complete');
  }
  
  // Mark current dot
  const currentDotEl = document.getElementById(`dot${currentDot}`);
  if (currentDot > 0) {
    currentDotEl?.classList.add('current');
  } else {
    currentDotEl?.classList.add('complete');
  }
  
  // Mark danger if in critical stages
  if (stage === 'FINAL_CHECK' || stage === 'GRACE_PERIOD' || stage === 'TRANSFER_INITIATED') {
    document.getElementById(`dot${currentDot}`)?.classList.add('danger');
  }
}

function updateMilestone(status) {
  const card = document.getElementById('milestoneCard');
  const value = document.getElementById('milestoneValue');
  
  if (status.nextMilestone) {
    card.classList.remove('hidden');
    const hours = Math.floor(status.nextMilestone.timeRemaining / (60 * 60 * 1000));
    const days = Math.floor(hours / 24);
    
    let timeStr = '';
    if (days > 0) {
      timeStr = `${days} day${days > 1 ? 's' : ''}`;
    } else if (hours > 0) {
      timeStr = `${hours} hour${hours > 1 ? 's' : ''}`;
    } else {
      timeStr = 'Less than 1 hour';
    }
    
    value.textContent = `${status.nextMilestone.label} in ${timeStr}`;
  } else {
    card.classList.add('hidden');
  }
}

function updateStats(status) {
  // Get accounts count
  chrome.storage.local.get(['accounts'], (data) => {
    const accounts = data.accounts || [];
    document.getElementById('accountCount').textContent = accounts.length;
    
    // Calculate readiness
    const configured = accounts.filter(a => a.instruction && a.instruction !== 'nothing').length;
    const percent = accounts.length > 0 ? Math.round((configured / accounts.length) * 100) : 0;
    document.getElementById('readyPercent').textContent = `${percent}%`;
  });
  
  document.getElementById('heirCount').textContent = (status.heirs || []).length;
}

function checkGracePeriod(status) {
  const warning = document.getElementById('graceWarning');
  
  if (status.gracePerionActive && status.gracePeriodEnd) {
    warning.classList.remove('hidden');
    document.getElementById('statusCard').classList.add('hidden');
    document.getElementById('milestoneCard').classList.add('hidden');
    
    // Start countdown
    updateGraceCountdown(status.gracePeriodEnd);
    setInterval(() => updateGraceCountdown(status.gracePeriodEnd), 1000);
  } else {
    warning.classList.add('hidden');
    document.getElementById('statusCard').classList.remove('hidden');
  }
}

function updateGraceCountdown(endTime) {
  const remaining = endTime - Date.now();
  if (remaining <= 0) {
    document.getElementById('graceCountdown').textContent = '00:00:00';
    return;
  }
  
  const hours = Math.floor(remaining / (60 * 60 * 1000));
  const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));
  const seconds = Math.floor((remaining % (60 * 1000)) / 1000);
  
  document.getElementById('graceCountdown').textContent = 
    `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// ============================================================================
// ONBOARDING CHECK
// ============================================================================

async function checkOnboardingStatus() {
  try {
    const status = await chrome.runtime.sendMessage({ type: 'GET_ONBOARDING_STATUS' });
    
    if (!status.complete) {
      // Show onboarding prompt, hide main UI
      document.getElementById('onboardingPrompt').classList.remove('hidden');
      document.querySelector('.header').classList.add('hidden');
      document.querySelector('.quick-actions').classList.add('hidden');
      document.querySelector('.footer-stats').classList.add('hidden');
      document.getElementById('milestoneCard').classList.add('hidden');
    } else {
      document.getElementById('onboardingPrompt').classList.add('hidden');
    }
  } catch (error) {
    console.error('Failed to check onboarding:', error);
  }
}

// ============================================================================
// EVENT LISTENERS
// ============================================================================

function setupEventListeners() {
  // Start onboarding
  document.getElementById('startOnboarding')?.addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('onboarding.html') });
    window.close();
  });
  
  // Confirm active
  document.getElementById('confirmBtn')?.addEventListener('click', async () => {
    await chrome.runtime.sendMessage({ type: 'CONFIRM_ACTIVE' });
    showToast('Activity confirmed! ✓');
    await loadStatus();
  });
  
  // Pause button - toggle options
  document.getElementById('pauseBtn')?.addEventListener('click', () => {
    const options = document.getElementById('pauseOptions');
    options.classList.toggle('show');
  });
  
  // Pause duration options
  document.querySelectorAll('.pause-option').forEach(btn => {
    btn.addEventListener('click', async () => {
      const days = parseInt(btn.dataset.days);
      await chrome.runtime.sendMessage({ type: 'SET_AWAY_PERIOD', days });
      showToast(`Paused for ${days} day${days > 1 ? 's' : ''}`);
      document.getElementById('pauseOptions').classList.remove('show');
      await loadStatus();
    });
  });
  
  // Test mode button
  document.getElementById('testModeBtn')?.addEventListener('click', async () => {
    const status = await chrome.runtime.sendMessage({ type: 'GET_ACTIVITY_STATUS' });
    const newMode = !status.testMode;
    await chrome.runtime.sendMessage({ type: 'SET_TEST_MODE', enabled: newMode });
    updateTestModeUI(newMode);
    showToast(newMode ? 'Test mode enabled' : 'Test mode disabled');
  });
  
  // Run test button
  document.getElementById('runTestBtn')?.addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html?tab=test') });
    window.close();
  });
  
  // Settings button
  document.getElementById('settingsBtn')?.addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html?tab=settings') });
    window.close();
  });
  
  // Dashboard button
  document.getElementById('dashboardBtn')?.addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') });
    window.close();
  });
  
  // Cancel transfer
  document.getElementById('cancelTransferBtn')?.addEventListener('click', async () => {
    await chrome.runtime.sendMessage({ type: 'CANCEL_TRANSFER', reason: 'User clicked cancel button' });
    showToast('Transfer cancelled! ✓');
    await loadStatus();
  });
}

// ============================================================================
// TEST MODE UI
// ============================================================================

function updateTestModeUI(enabled) {
  const banner = document.getElementById('testBanner');
  const btn = document.getElementById('testModeBtn');
  
  if (enabled) {
    banner.classList.remove('hidden');
    btn.classList.add('test-mode');
  } else {
    banner.classList.add('hidden');
    btn.classList.remove('test-mode');
  }
}

async function disableTestMode() {
  await chrome.runtime.sendMessage({ type: 'SET_TEST_MODE', enabled: false });
  updateTestModeUI(false);
  showToast('Test mode disabled');
  await loadStatus();
}

// Make it globally available for inline onclick
window.disableTestMode = disableTestMode;

// ============================================================================
// TOAST NOTIFICATIONS
// ============================================================================

function showToast(message) {
  // Remove existing toast
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 80px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(255, 255, 255, 0.95);
    color: #111;
    padding: 10px 20px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
    z-index: 1000;
    animation: toastIn 0.3s ease-out;
  `;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s ease-in forwards';
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}

// Add toast animations
const style = document.createElement('style');
style.textContent = `
  @keyframes toastIn {
    from { opacity: 0; transform: translateX(-50%) translateY(10px); }
    to { opacity: 1; transform: translateX(-50%) translateY(0); }
  }
  @keyframes toastOut {
    from { opacity: 1; transform: translateX(-50%) translateY(0); }
    to { opacity: 0; transform: translateX(-50%) translateY(-10px); }
  }
`;
document.head.appendChild(style);

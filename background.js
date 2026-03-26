// LifeBoat - Background Service Worker v4.0
// Complete Inactivity Detection & Escalation System
// Features: Test Mode, Pause Protection, Undo Window, Smart Activity, Custom Thresholds

// ============================================================================
// CONFIGURATION & CONSTANTS
// ============================================================================

const ESCALATION_STAGES = {
  ACTIVE: 'ACTIVE',
  SOFT_CHECK: 'SOFT_CHECK',
  USER_AWAY: 'USER_AWAY',
  PAUSED: 'PAUSED',
  HEIR_CONTACT: 'HEIR_CONTACT',
  HEIR_ESCALATION: 'HEIR_ESCALATION',
  FINAL_CHECK: 'FINAL_CHECK',
  GRACE_PERIOD: 'GRACE_PERIOD',
  TRANSFER_INITIATED: 'TRANSFER_INITIATED'
};

// Default thresholds (can be customized by user)
const DEFAULT_THRESHOLDS = {
  SOFT_CHECK_DAYS: 3,
  HEIR_CONTACT_DAYS: 6,
  HEIR_ESCALATION_DAYS: 1,
  FINAL_CHECK_DAYS: 12,
  TRANSFER_DAYS: 14,
  GRACE_PERIOD_HOURS: 48
};

// Activity weights for smart detection
const ACTIVITY_WEIGHTS = {
  typing: 10,
  click: 5,
  scroll: 2,
  mouse_move: 1,
  tab_switch: 3,
  page_load: 4,
  window_focus: 3,
  manual_confirm: 100
};

const ALARM_NAME = 'inactivity-check';
const ALARM_INTERVAL_MINUTES = 60;

// Backend server URL
const NOTIFICATION_SERVER = 'http://localhost:3001';

// Blocked domains for account detection
const BLOCKED_DOMAINS = [
  'google.com', 'googleapis.com', 'gstatic.com', 'googleusercontent.com',
  'facebook.com', 'fbcdn.net', 'accounts.google.com',
  'doubleclick.net', 'googlesyndication.com', 'googleadservices.com',
  'google-analytics.com', 'googletagmanager.com',
  'cloudflare.com', 'jsdelivr.net', 'unpkg.com', 'cdnjs.cloudflare.com',
  'newrelic.com', 'nr-data.net', 'segment.io', 'segment.com',
  'hotjar.com', 'fullstory.com', 'mixpanel.com', 'amplitude.com',
  'sentry.io', 'bugsnag.com', 'rollbar.com',
  'intercom.io', 'crisp.chat', 'zendesk.com', 'drift.com',
  'recaptcha.net', 'hcaptcha.com',
  'chrome-extension', 'extension', 'localhost', '127.0.0.1'
];

const OAUTH_PROVIDERS = [
  'accounts.google.com', 'appleid.apple.com', 'login.microsoftonline.com',
  'github.com/login/oauth', 'api.twitter.com/oauth', 'www.facebook.com/v',
  'login.live.com', 'login.yahoo.com', 'auth0.com', 'okta.com'
];

// Known crypto wallet popup domains and extensions
const CRYPTO_WALLETS = {
  // Browser extension wallets (detected via popup URLs)
  'metamask.io': { name: 'MetaMask', type: 'browser_wallet' },
  'phantom.app': { name: 'Phantom', type: 'browser_wallet' },
  'solflare.com': { name: 'Solflare', type: 'browser_wallet' },
  'trustwallet.com': { name: 'Trust Wallet', type: 'browser_wallet' },
  'coin98.com': { name: 'Coin98', type: 'browser_wallet' },
  'rabby.io': { name: 'Rabby Wallet', type: 'browser_wallet' },
  'rainbow.me': { name: 'Rainbow', type: 'browser_wallet' },
  'zerion.io': { name: 'Zerion', type: 'browser_wallet' },
  'frame.sh': { name: 'Frame', type: 'browser_wallet' },
  'tally.cash': { name: 'Tally Ho', type: 'browser_wallet' },
  'brave.com': { name: 'Brave Wallet', type: 'browser_wallet' },
  'keplr.app': { name: 'Keplr (Cosmos)', type: 'browser_wallet' },
  'terrastation.io': { name: 'Terra Station', type: 'browser_wallet' },
  'argentlabs.com': { name: 'Argent', type: 'browser_wallet' },
  'myetherwallet.com': { name: 'MyEtherWallet', type: 'web_wallet' },
  'mycrypto.com': { name: 'MyCrypto', type: 'web_wallet' },
  
  // Web-based exchanges/wallets
  'coinbase.com': { name: 'Coinbase', type: 'exchange' },
  'binance.com': { name: 'Binance', type: 'exchange' },
  'kraken.com': { name: 'Kraken', type: 'exchange' },
  'gemini.com': { name: 'Gemini', type: 'exchange' },
  'crypto.com': { name: 'Crypto.com', type: 'exchange' },
  'ftx.com': { name: 'FTX', type: 'exchange' },
  'kucoin.com': { name: 'KuCoin', type: 'exchange' },
  'okx.com': { name: 'OKX', type: 'exchange' },
  'bybit.com': { name: 'Bybit', type: 'exchange' },
  'gate.io': { name: 'Gate.io', type: 'exchange' },
  'bitfinex.com': { name: 'Bitfinex', type: 'exchange' },
  'bitstamp.net': { name: 'Bitstamp', type: 'exchange' },
  'blockchain.com': { name: 'Blockchain.com', type: 'web_wallet' },
  'exodus.com': { name: 'Exodus', type: 'web_wallet' },
  'ledger.com': { name: 'Ledger Live', type: 'hardware_wallet' },
  'trezor.io': { name: 'Trezor', type: 'hardware_wallet' },
  
  // DeFi platforms
  'uniswap.org': { name: 'Uniswap', type: 'defi' },
  'opensea.io': { name: 'OpenSea', type: 'nft_marketplace' },
  'rarible.com': { name: 'Rarible', type: 'nft_marketplace' },
  'aave.com': { name: 'Aave', type: 'defi' },
  'compound.finance': { name: 'Compound', type: 'defi' },
  'curve.fi': { name: 'Curve', type: 'defi' },
  'sushiswap.org': { name: 'SushiSwap', type: 'defi' },
  'pancakeswap.finance': { name: 'PancakeSwap', type: 'defi' }
};

// Popup window tracking
let popupWindows = new Map(); // windowId -> { opener, domain }
let pendingPopupConnections = new Map(); // popup domain -> parent domain

// ============================================================================
// STATE
// ============================================================================

let oauthFlows = new Map();
let tabDomains = new Map();
let activityBuffer = []; // Buffer for weighted activity calculation

// ============================================================================
// INITIALIZATION
// ============================================================================

chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('[LifeBoat] Extension installed/updated:', details.reason);
  
  const data = await chrome.storage.local.get([
    'lastActiveTimestamp', 
    'escalationStage',
    'userProfile',
    'onboardingComplete',
    'customThresholds'
  ]);
  
  // Initialize default data
  const defaults = {
    lastActiveTimestamp: Date.now(),
    escalationStage: ESCALATION_STAGES.ACTIVE,
    escalationLog: [{
      stage: ESCALATION_STAGES.ACTIVE,
      timestamp: Date.now(),
      reason: 'Extension installed'
    }],
    notificationsSent: {},
    heirContactAttempts: [],
    activityHistory: [],
    customThresholds: DEFAULT_THRESHOLDS,
    testMode: false,
    pauseSchedule: [],
    trustedContacts: [],
    gracePerionActive: false
  };
  
  for (const [key, value] of Object.entries(defaults)) {
    if (data[key] === undefined) {
      await chrome.storage.local.set({ [key]: value });
    }
  }
  
  setupAlarms();
});

chrome.runtime.onStartup.addListener(() => {
  console.log('[LifeBoat] Browser started');
  recordActivity('browser_startup', ACTIVITY_WEIGHTS.window_focus);
  setupAlarms();
});

// ============================================================================
// ALARM SETUP
// ============================================================================

function setupAlarms() {
  chrome.alarms.clearAll(() => {
    // Main inactivity check
    chrome.alarms.create(ALARM_NAME, {
      delayInMinutes: 1,
      periodInMinutes: ALARM_INTERVAL_MINUTES
    });
    
    // Response polling
    chrome.alarms.create('poll-responses', { periodInMinutes: 5 });
    
    // Queue processing
    chrome.alarms.create('process-queue', { periodInMinutes: 15 });
    
    // Activity buffer flush
    chrome.alarms.create('flush-activity', { periodInMinutes: 1 });
    
    // Grace period check
    chrome.alarms.create('grace-period-check', { periodInMinutes: 5 });
    
    console.log('[LifeBoat] Alarms configured');
  });
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
  switch (alarm.name) {
    case ALARM_NAME:
      await runEscalationCheck();
      break;
    case 'poll-responses':
      await pollForResponses();
      break;
    case 'process-queue':
      await processNotificationQueue();
      break;
    case 'flush-activity':
      await flushActivityBuffer();
      break;
    case 'grace-period-check':
      await checkGracePeriod();
      break;
  }
});

// ============================================================================
// SMART ACTIVITY TRACKING
// ============================================================================

async function recordActivity(source, weight = 5) {
  const now = Date.now();
  
  // Add to buffer for weighted calculation
  activityBuffer.push({
    source,
    weight,
    timestamp: now
  });
  
  // Update last active timestamp
  const data = await chrome.storage.local.get(['escalationStage', 'onboardingComplete', 'gracePerionActive']);
  
  const updates = {
    lastActiveTimestamp: now,
    lastActivitySource: source
  };
  
  // If in grace period, cancel transfer
  if (data.gracePerionActive) {
    updates.gracePerionActive = false;
    updates.gracePeriodCancelled = now;
    await cancelTransfer('Activity detected during grace period');
  }
  
  // Reset escalation if needed
  if (data.escalationStage !== ESCALATION_STAGES.ACTIVE && 
      data.escalationStage !== ESCALATION_STAGES.USER_AWAY &&
      data.escalationStage !== ESCALATION_STAGES.PAUSED &&
      data.onboardingComplete) {
    updates.escalationStage = ESCALATION_STAGES.ACTIVE;
    updates.notificationsSent = {};
    updates.currentHeirIndex = 0;
    updates.heirContactAttempts = [];
    
    await logEscalation(ESCALATION_STAGES.ACTIVE, 'Activity detected: ' + source);
    console.log('[LifeBoat] Reset to ACTIVE from:', data.escalationStage);
  }
  
  await chrome.storage.local.set(updates);
}

async function flushActivityBuffer() {
  if (activityBuffer.length === 0) return;
  
  const data = await chrome.storage.local.get(['activityHistory']);
  const history = data.activityHistory || [];
  
  // Calculate weighted activity score for this period
  const score = activityBuffer.reduce((sum, a) => sum + a.weight, 0);
  const sources = [...new Set(activityBuffer.map(a => a.source))];
  
  history.push({
    timestamp: Date.now(),
    score,
    sources,
    count: activityBuffer.length
  });
  
  // Keep last 24 hours of history
  const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
  const filtered = history.filter(h => h.timestamp > dayAgo);
  
  await chrome.storage.local.set({ activityHistory: filtered });
  activityBuffer = [];
}

function getActivityScore(history) {
  if (!history || history.length === 0) return 0;
  return history.reduce((sum, h) => sum + h.score, 0);
}

// ============================================================================
// MAIN ESCALATION LOGIC
// ============================================================================

async function runEscalationCheck() {
  const data = await chrome.storage.local.get([
    'lastActiveTimestamp',
    'escalationStage',
    'userProfile',
    'heirs',
    'userAwayUntil',
    'pauseSchedule',
    'currentHeirIndex',
    'notificationsSent',
    'heirContactAttempts',
    'onboardingComplete',
    'customThresholds',
    'testMode',
    'gracePerionActive',
    'gracePeriodStart'
  ]);
  
  // Skip if onboarding not complete
  if (!data.onboardingComplete) {
    return;
  }
  
  // Check for scheduled pauses
  if (await isInScheduledPause(data.pauseSchedule)) {
    if (data.escalationStage !== ESCALATION_STAGES.PAUSED) {
      await updateEscalationStage(ESCALATION_STAGES.PAUSED, 'Scheduled pause active');
    }
    return;
  }
  
  // Check if user is in "away" mode
  if (data.userAwayUntil && Date.now() < data.userAwayUntil) {
    return;
  } else if (data.userAwayUntil && Date.now() >= data.userAwayUntil) {
    await chrome.storage.local.set({ userAwayUntil: null });
  }
  
  const thresholds = data.customThresholds || DEFAULT_THRESHOLDS;
  const lastActive = data.lastActiveTimestamp || Date.now();
  const inactiveTime = Date.now() - lastActive;
  const inactiveDays = Math.floor(inactiveTime / (24 * 60 * 60 * 1000));
  
  // Convert thresholds to milliseconds
  const softCheckMs = thresholds.SOFT_CHECK_DAYS * 24 * 60 * 60 * 1000;
  const heirContactMs = thresholds.HEIR_CONTACT_DAYS * 24 * 60 * 60 * 1000;
  const finalCheckMs = thresholds.FINAL_CHECK_DAYS * 24 * 60 * 60 * 1000;
  const transferMs = thresholds.TRANSFER_DAYS * 24 * 60 * 60 * 1000;
  const heirIntervalMs = thresholds.HEIR_ESCALATION_DAYS * 24 * 60 * 60 * 1000;
  
  console.log('[LifeBoat] Escalation check:', {
    inactiveDays,
    currentStage: data.escalationStage,
    testMode: data.testMode
  });
  
  // Run escalation based on inactivity time
  if (inactiveTime < softCheckMs) {
    if (data.escalationStage !== ESCALATION_STAGES.ACTIVE && 
        data.escalationStage !== ESCALATION_STAGES.USER_AWAY &&
        data.escalationStage !== ESCALATION_STAGES.PAUSED) {
      await updateEscalationStage(ESCALATION_STAGES.ACTIVE, 'Within active threshold');
    }
  } 
  else if (inactiveTime >= softCheckMs && inactiveTime < heirContactMs) {
    await handleSoftCheck(data, inactiveDays, thresholds);
  }
  else if (inactiveTime >= heirContactMs && inactiveTime < finalCheckMs) {
    await handleHeirContact(data, inactiveDays, heirIntervalMs);
  }
  else if (inactiveTime >= finalCheckMs && inactiveTime < transferMs) {
    await handleFinalCheck(data, inactiveDays);
  }
  else if (inactiveTime >= transferMs) {
    await handleTransferInitiation(data, inactiveDays, thresholds);
  }
}

async function isInScheduledPause(schedule) {
  if (!schedule || schedule.length === 0) return false;
  
  const now = Date.now();
  return schedule.some(pause => {
    return now >= pause.start && now <= pause.end;
  });
}

// ============================================================================
// ESCALATION HANDLERS
// ============================================================================

async function handleSoftCheck(data, inactiveDays, thresholds) {
  const notificationsSent = data.notificationsSent || {};
  
  if (!notificationsSent.softCheck) {
    console.log('[LifeBoat] Stage 1: Soft check');
    
    await updateEscalationStage(ESCALATION_STAGES.SOFT_CHECK, `${inactiveDays} days inactive`);
    
    // Show browser notification
    await showNotification(
      'soft-check',
      '👋 Are you okay?',
      `No activity for ${inactiveDays} days. Click to confirm you're alright.`,
      'Click or check your email/SMS'
    );
    
    // Send email/SMS (or simulate in test mode)
    if (data.testMode) {
      await logTestNotification('soft_check', 'user', data.userProfile, { inactiveDays });
    } else {
      await queueUserNotification(data.userProfile, 'soft_check', inactiveDays);
    }
    
    // Also try trusted contacts if configured
    if (data.trustedContacts && data.trustedContacts.length > 0) {
      await notifyTrustedContacts(data.trustedContacts, data.userProfile, inactiveDays);
    }
    
    await chrome.storage.local.set({
      notificationsSent: { ...notificationsSent, softCheck: Date.now() }
    });
  }
}

async function handleHeirContact(data, inactiveDays, heirIntervalMs) {
  const heirs = data.heirs || [];
  const notificationsSent = data.notificationsSent || {};
  const heirContactAttempts = data.heirContactAttempts || [];
  let currentHeirIndex = data.currentHeirIndex || 0;
  
  if (heirs.length === 0) {
    await showNotification(
      'no-heirs',
      '⚠️ No Heirs Configured',
      'Add heirs to enable emergency contact.',
      'Click to open settings'
    );
    return;
  }
  
  const sortedHeirs = [...heirs].sort((a, b) => (a.priority || 99) - (b.priority || 99));
  const lastHeirContact = heirContactAttempts[heirContactAttempts.length - 1];
  const timeSinceLastContact = lastHeirContact ? Date.now() - lastHeirContact.timestamp : Infinity;
  
  if (currentHeirIndex < sortedHeirs.length && timeSinceLastContact >= heirIntervalMs) {
    const heir = sortedHeirs[currentHeirIndex];
    
    console.log('[LifeBoat] Contacting heir:', heir.name);
    
    await updateEscalationStage(
      ESCALATION_STAGES.HEIR_ESCALATION, 
      `Contacting heir ${currentHeirIndex + 1}/${sortedHeirs.length}: ${heir.name}`
    );
    
    if (data.testMode) {
      await logTestNotification('heir_contact', 'heir', heir, { 
        inactiveDays, 
        userName: data.userProfile?.name,
        priority: currentHeirIndex + 1
      });
    } else {
      await queueHeirNotification(heir, data.userProfile, inactiveDays, currentHeirIndex + 1);
    }
    
    heirContactAttempts.push({
      heirId: heir.id,
      heirName: heir.name,
      timestamp: Date.now(),
      priority: currentHeirIndex + 1
    });
    
    await chrome.storage.local.set({
      currentHeirIndex: currentHeirIndex + 1,
      heirContactAttempts,
      notificationsSent: { ...notificationsSent, heirContact: Date.now() }
    });
    
    await showNotification(
      'heir-contact-' + currentHeirIndex,
      '📧 Heir Contacted',
      `Contacted ${heir.name} (Priority ${currentHeirIndex + 1})`,
      'Waiting for response'
    );
  }
}

async function handleFinalCheck(data, inactiveDays) {
  const notificationsSent = data.notificationsSent || {};
  
  if (!notificationsSent.finalCheck) {
    console.log('[LifeBoat] Final check');
    
    await updateEscalationStage(ESCALATION_STAGES.FINAL_CHECK, `${inactiveDays} days inactive`);
    
    await showNotification(
      'final-check',
      '🚨 URGENT: Final Check',
      `No activity for ${inactiveDays} days. Transfer begins in 48 hours!`,
      'Click IMMEDIATELY if you are alive'
    );
    
    if (data.testMode) {
      await logTestNotification('final_check', 'user', data.userProfile, { inactiveDays });
    } else {
      await queueUserNotification(data.userProfile, 'final_check', inactiveDays);
      
      // Also make automated phone call if configured
      if (data.userProfile?.phone) {
        await queuePhoneCall(data.userProfile, 'final_check', inactiveDays);
      }
    }
    
    await chrome.storage.local.set({
      notificationsSent: { ...notificationsSent, finalCheck: Date.now() }
    });
  }
}

async function handleTransferInitiation(data, inactiveDays, thresholds) {
  const notificationsSent = data.notificationsSent || {};
  
  if (!notificationsSent.transferInitiated) {
    console.log('[LifeBoat] Initiating transfer with grace period');
    
    // Start grace period first
    const gracePeriodMs = (thresholds.GRACE_PERIOD_HOURS || 48) * 60 * 60 * 1000;
    
    await chrome.storage.local.set({
      gracePerionActive: true,
      gracePeriodStart: Date.now(),
      gracePeriodEnd: Date.now() + gracePeriodMs
    });
    
    await updateEscalationStage(
      ESCALATION_STAGES.GRACE_PERIOD, 
      `Grace period started - ${thresholds.GRACE_PERIOD_HOURS}h to cancel`
    );
    
    await showNotification(
      'grace-period',
      '⚡ Transfer Starting - Grace Period Active',
      `You have ${thresholds.GRACE_PERIOD_HOURS} hours to cancel. Any activity will stop the transfer.`,
      'Click to cancel transfer'
    );
    
    // Send grace period warning
    if (!data.testMode) {
      await queueUserNotification(data.userProfile, 'grace_period', inactiveDays);
    }
  }
}

async function checkGracePeriod() {
  const data = await chrome.storage.local.get([
    'gracePerionActive',
    'gracePeriodEnd',
    'userProfile',
    'heirs',
    'accounts',
    'testMode',
    'notificationsSent'
  ]);
  
  if (!data.gracePerionActive) return;
  
  if (Date.now() >= data.gracePeriodEnd) {
    console.log('[LifeBoat] Grace period ended - executing transfer');
    
    await chrome.storage.local.set({
      gracePerionActive: false,
      notificationsSent: { ...data.notificationsSent, transferInitiated: Date.now() },
      transferInitiatedAt: Date.now()
    });
    
    await updateEscalationStage(ESCALATION_STAGES.TRANSFER_INITIATED, 'Grace period ended');
    
    // Send transfer emails to all heirs
    const heirs = data.heirs || [];
    for (const heir of heirs) {
      if (data.testMode) {
        await logTestNotification('transfer', 'heir', heir, {
          userName: data.userProfile?.name,
          accounts: data.accounts
        });
      } else {
        await queueTransferEmail(heir, data.userProfile, data.accounts);
      }
    }
    
    await showNotification(
      'transfer-initiated',
      '⚡ Transfer Process Started',
      'Heirs have been notified with instructions.',
      'View transfer status'
    );
  }
}

async function cancelTransfer(reason) {
  console.log('[LifeBoat] Transfer cancelled:', reason);
  
  await chrome.storage.local.set({
    gracePerionActive: false,
    escalationStage: ESCALATION_STAGES.ACTIVE,
    notificationsSent: {},
    currentHeirIndex: 0,
    heirContactAttempts: []
  });
  
  await logEscalation(ESCALATION_STAGES.ACTIVE, 'Transfer cancelled: ' + reason);
  
  await showNotification(
    'transfer-cancelled',
    '✅ Transfer Cancelled',
    reason,
    'Returning to normal monitoring'
  );
}

// ============================================================================
// TEST MODE
// ============================================================================

async function logTestNotification(type, recipientType, recipient, data) {
  const testLog = {
    id: Date.now(),
    type,
    recipientType,
    recipient: {
      name: recipient?.name,
      email: recipient?.email,
      phone: recipient?.phone
    },
    data,
    timestamp: Date.now(),
    wouldSend: {
      email: !!recipient?.email,
      sms: !!recipient?.phone
    }
  };
  
  const stored = await chrome.storage.local.get(['testNotificationLog']);
  const log = stored.testNotificationLog || [];
  log.push(testLog);
  
  // Keep last 50 test notifications
  if (log.length > 50) log.splice(0, log.length - 50);
  
  await chrome.storage.local.set({ testNotificationLog: log });
  
  console.log('[LifeBoat] TEST MODE - Would send:', testLog);
  
  return testLog;
}

async function runTestEscalation(days) {
  const data = await chrome.storage.local.get(['testMode']);
  
  if (!data.testMode) {
    await chrome.storage.local.set({ testMode: true });
  }
  
  // Clear previous test log
  await chrome.storage.local.set({ testNotificationLog: [] });
  
  // Simulate the specified days of inactivity
  const simulatedTimestamp = Date.now() - (days * 24 * 60 * 60 * 1000);
  
  await chrome.storage.local.set({
    lastActiveTimestamp: simulatedTimestamp,
    notificationsSent: {},
    currentHeirIndex: 0,
    heirContactAttempts: [],
    gracePerionActive: false
  });
  
  // Run check
  await runEscalationCheck();
  
  // Get results
  const results = await chrome.storage.local.get([
    'testNotificationLog',
    'escalationStage',
    'escalationLog'
  ]);
  
  return {
    simulatedDays: days,
    stage: results.escalationStage,
    notifications: results.testNotificationLog || [],
    log: (results.escalationLog || []).slice(-5)
  };
}

async function getTestModePreview() {
  const data = await chrome.storage.local.get([
    'userProfile',
    'heirs',
    'customThresholds',
    'trustedContacts'
  ]);
  
  const thresholds = data.customThresholds || DEFAULT_THRESHOLDS;
  
  return {
    userProfile: data.userProfile ? {
      name: data.userProfile.name,
      email: data.userProfile.email ? '✓' : '✗',
      phone: data.userProfile.phone ? '✓' : '✗'
    } : null,
    heirs: (data.heirs || []).map(h => ({
      name: h.name,
      priority: h.priority,
      email: h.email ? '✓' : '✗',
      phone: h.phone ? '✓' : '✗'
    })),
    trustedContacts: (data.trustedContacts || []).length,
    timeline: [
      { day: 0, event: 'Last activity' },
      { day: thresholds.SOFT_CHECK_DAYS, event: 'Soft check → Email/SMS to you' },
      { day: thresholds.HEIR_CONTACT_DAYS, event: 'Heir contact begins' },
      { day: thresholds.FINAL_CHECK_DAYS, event: 'Final check → Urgent alerts' },
      { day: thresholds.TRANSFER_DAYS, event: 'Grace period starts' },
      { day: thresholds.TRANSFER_DAYS + (thresholds.GRACE_PERIOD_HOURS / 24), event: 'Transfer executes' }
    ]
  };
}

// ============================================================================
// PAUSE & SCHEDULE MANAGEMENT
// ============================================================================

async function addScheduledPause(startDate, endDate, reason) {
  const data = await chrome.storage.local.get(['pauseSchedule']);
  const schedule = data.pauseSchedule || [];
  
  schedule.push({
    id: Date.now(),
    start: new Date(startDate).getTime(),
    end: new Date(endDate).getTime(),
    reason: reason || 'Scheduled pause',
    createdAt: Date.now()
  });
  
  // Sort by start date
  schedule.sort((a, b) => a.start - b.start);
  
  await chrome.storage.local.set({ pauseSchedule: schedule });
  
  return schedule;
}

async function removeScheduledPause(pauseId) {
  const data = await chrome.storage.local.get(['pauseSchedule']);
  const schedule = (data.pauseSchedule || []).filter(p => p.id !== pauseId);
  await chrome.storage.local.set({ pauseSchedule: schedule });
  return schedule;
}

async function setQuickPause(days) {
  const start = Date.now();
  const end = start + (days * 24 * 60 * 60 * 1000);
  
  await chrome.storage.local.set({
    userAwayUntil: end,
    escalationStage: ESCALATION_STAGES.USER_AWAY
  });
  
  await logEscalation(ESCALATION_STAGES.USER_AWAY, `Quick pause for ${days} days`);
  
  return { start, end, days };
}

// ============================================================================
// TRUSTED CONTACTS
// ============================================================================

async function addTrustedContact(contact) {
  const data = await chrome.storage.local.get(['trustedContacts']);
  const contacts = data.trustedContacts || [];
  
  contacts.push({
    id: Date.now(),
    ...contact,
    addedAt: Date.now()
  });
  
  await chrome.storage.local.set({ trustedContacts: contacts });
  return contacts;
}

async function notifyTrustedContacts(contacts, userProfile, inactiveDays) {
  for (const contact of contacts) {
    await sendNotification('trusted_contact_check', {
      email: contact.email,
      phone: contact.phone,
      name: contact.name
    }, {
      userName: userProfile?.name,
      inactiveDays
    });
  }
}

// ============================================================================
// NOTIFICATION SYSTEM
// ============================================================================

async function sendNotification(type, recipient, data) {
  try {
    const response = await fetch(`${NOTIFICATION_SERVER}/api/notify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, recipient, data })
    });
    
    const result = await response.json();
    
    if (result.success && result.token) {
      const tokenData = await chrome.storage.local.get(['activeTokens']);
      const tokens = tokenData.activeTokens || {};
      tokens[result.token] = { type, recipient, data, createdAt: Date.now() };
      await chrome.storage.local.set({ activeTokens: tokens });
    }
    
    return result;
  } catch (error) {
    console.error('[LifeBoat] Notification error:', error);
    await queueNotificationLocally(type, recipient, data);
    return { success: false, error: error.message, queued: true };
  }
}

async function queueNotificationLocally(type, recipient, data) {
  const stored = await chrome.storage.local.get(['notificationQueue']);
  const queue = stored.notificationQueue || [];
  
  queue.push({
    id: Date.now(),
    type,
    recipient,
    data,
    timestamp: Date.now(),
    status: 'pending',
    retries: 0
  });
  
  await chrome.storage.local.set({ notificationQueue: queue });
}

async function processNotificationQueue() {
  const data = await chrome.storage.local.get(['notificationQueue', 'testMode']);
  const queue = data.notificationQueue || [];
  
  if (queue.length === 0 || data.testMode) return;
  
  const remaining = [];
  
  for (const notif of queue) {
    if (notif.retries >= 5) continue;
    
    try {
      const result = await sendNotification(notif.type, notif.recipient, notif.data);
      if (!result.success && !result.queued) {
        notif.retries++;
        remaining.push(notif);
      }
    } catch (err) {
      notif.retries++;
      remaining.push(notif);
    }
  }
  
  await chrome.storage.local.set({ notificationQueue: remaining });
}

async function pollForResponses() {
  const data = await chrome.storage.local.get(['activeTokens']);
  const tokens = data.activeTokens || {};
  
  for (const [token, info] of Object.entries(tokens)) {
    if (Date.now() - info.createdAt > 7 * 24 * 60 * 60 * 1000) {
      delete tokens[token];
      continue;
    }
    
    try {
      const response = await fetch(`${NOTIFICATION_SERVER}/api/response/${token}`);
      const result = await response.json();
      
      if (result.found && result.response) {
        await handleExternalResponse(result.response, info);
        delete tokens[token];
      }
    } catch (err) {
      // Server might be down
    }
  }
  
  await chrome.storage.local.set({ activeTokens: tokens });
}

async function handleExternalResponse(response, tokenInfo) {
  const { action, days } = response;
  
  switch (action) {
    case 'confirm':
      await recordActivity('email_confirmation', ACTIVITY_WEIGHTS.manual_confirm);
      break;
    case 'away':
      await setQuickPause(parseInt(days) || 7);
      break;
    case 'user-ok':
      await recordActivity('heir_confirmed_alive', ACTIVITY_WEIGHTS.manual_confirm);
      break;
    case 'deceased':
      const data = await chrome.storage.local.get(['userProfile', 'heirs', 'accounts']);
      await handleTransferInitiation(data, 0, DEFAULT_THRESHOLDS);
      break;
    case 'cancel-transfer':
      await cancelTransfer('Cancelled via email link');
      break;
  }
}

async function queueUserNotification(userProfile, type, inactiveDays) {
  if (!userProfile) return;
  
  // Send to primary email
  await sendNotification(type, {
    email: userProfile.email,
    phone: userProfile.phone,
    name: userProfile.name
  }, {
    userName: userProfile.name,
    inactiveDays
  });
  
  // Also send to secondary email if available
  if (userProfile.email2) {
    await sendNotification(type, {
      email: userProfile.email2,
      phone: null, // Don't double-send SMS
      name: userProfile.name
    }, {
      userName: userProfile.name,
      inactiveDays
    });
  }
}

async function queueHeirNotification(heir, userProfile, inactiveDays, priority) {
  return await sendNotification('heir_contact', {
    email: heir.email,
    phone: heir.phone,
    name: heir.name
  }, {
    heirName: heir.name,
    userName: userProfile?.name || 'User',
    inactiveDays,
    priority
  });
}

async function queueTransferEmail(heir, userProfile, accounts) {
  const heirAccounts = (accounts || []).filter(a => 
    a.heirId === heir.id && a.instruction !== 'nothing'
  );
  
  return await sendNotification('transfer', {
    email: heir.email,
    phone: heir.phone,
    name: heir.name
  }, {
    heirName: heir.name,
    userName: userProfile?.name || 'User',
    accounts: heirAccounts
  });
}

async function queuePhoneCall(userProfile, type, inactiveDays) {
  return await sendNotification('phone_call', {
    phone: userProfile.phone,
    name: userProfile.name
  }, {
    type,
    inactiveDays
  });
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

async function updateEscalationStage(stage, reason) {
  await chrome.storage.local.set({ escalationStage: stage });
  await logEscalation(stage, reason);
  console.log('[LifeBoat] Stage:', stage, '-', reason);
}

async function logEscalation(stage, reason) {
  const data = await chrome.storage.local.get(['escalationLog']);
  const log = data.escalationLog || [];
  
  log.push({
    stage,
    timestamp: Date.now(),
    reason
  });
  
  if (log.length > 100) log.splice(0, log.length - 100);
  
  await chrome.storage.local.set({ escalationLog: log });
}

async function showNotification(id, title, message, contextMessage) {
  try {
    await chrome.notifications.create(id, {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title,
      message,
      contextMessage,
      priority: 2,
      requireInteraction: true
    });
  } catch (error) {
    console.error('[LifeBoat] Notification error:', error);
  }
}

chrome.notifications.onClicked.addListener(async (notificationId) => {
  if (notificationId === 'grace-period' || notificationId === 'transfer-cancelled') {
    await recordActivity('notification_click', ACTIVITY_WEIGHTS.manual_confirm);
  }
  
  chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') });
  chrome.notifications.clear(notificationId);
});

// ============================================================================
// ACTIVITY LISTENERS
// ============================================================================

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    if (tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('chrome-extension://')) {
      await recordActivity('tab_activated', ACTIVITY_WEIGHTS.tab_switch);
    }
  } catch (e) {}
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    if (!tab.url.startsWith('chrome://') && !tab.url.startsWith('chrome-extension://')) {
      await recordActivity('page_load', ACTIVITY_WEIGHTS.page_load);
      await handleOAuthDetection(tabId, tab.url);
    }
  }
});

chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId !== chrome.windows.WINDOW_ID_NONE) {
    await recordActivity('window_focus', ACTIVITY_WEIGHTS.window_focus);
  }
});

// ============================================================================
// POPUP WINDOW DETECTION (for wallet extensions like MetaMask, Phantom)
// ============================================================================

// Track when new windows are created (popups)
chrome.windows.onCreated.addListener(async (window) => {
  if (window.type === 'popup' || window.type === 'normal') {
    // Get the currently focused tab to know what site opened this popup
    try {
      const [activeTab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      if (activeTab && activeTab.url) {
        const openerDomain = extractDomain(activeTab.url);
        popupWindows.set(window.id, {
          openerId: activeTab.id,
          openerDomain: openerDomain,
          openerUrl: activeTab.url,
          openedAt: Date.now(),
          oauthDetected: false
        });
        console.log('[LifeBoat] Popup window opened from:', openerDomain);
      }
    } catch (e) {
      console.log('[LifeBoat] Could not track popup opener:', e);
    }
  }
});

// Track popup window closes - save account if OAuth was detected
chrome.windows.onRemoved.addListener(async (windowId) => {
  const popupInfo = popupWindows.get(windowId);
  if (popupInfo) {
    console.log('[LifeBoat] Popup closed, was opened from:', popupInfo.openerDomain, 'OAuth:', popupInfo.oauthDetected);
    
    // If this was an OAuth popup and we know the opener, save the account
    if (popupInfo.oauthDetected && popupInfo.openerDomain && !isBlockedDomain(popupInfo.openerDomain)) {
      await saveAccount(popupInfo.openerDomain, 'oauth_popup');
      console.log('[LifeBoat] Account saved from OAuth popup:', popupInfo.openerDomain);
    }
    
    popupWindows.delete(windowId);
  }
});

// Detect wallet/login popups by their URL
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.url && tab.windowId) {
    const popupInfo = popupWindows.get(tab.windowId);
    const domain = extractDomain(changeInfo.url);
    
    // Check if this is a known crypto wallet popup
    const walletInfo = matchCryptoWallet(domain, changeInfo.url);
    if (walletInfo) {
      console.log('[LifeBoat] Wallet popup detected:', walletInfo.name);
      
      // If we know what site opened this popup, record the connection
      if (popupInfo && popupInfo.openerDomain) {
        await recordWalletConnection(walletInfo, popupInfo.openerDomain);
      } else {
        // Record just the wallet interaction
        await recordWalletInteraction(walletInfo);
      }
    }
    
    // Check if this popup is an OAuth/login page (Google, Facebook, etc.)
    if (isOAuthPopup(changeInfo.url)) {
      console.log('[LifeBoat] OAuth popup detected:', domain, 'for site:', popupInfo?.openerDomain);
      if (popupInfo) {
        // Mark that OAuth was used in this popup
        popupInfo.oauthDetected = true;
        popupInfo.oauthProvider = domain;
        popupWindows.set(tab.windowId, popupInfo);
      }
    }
  }
});

// Match URL against known crypto wallets
function matchCryptoWallet(domain, url) {
  // Check direct domain match
  for (const [walletDomain, info] of Object.entries(CRYPTO_WALLETS)) {
    if (domain.includes(walletDomain)) {
      return { ...info, domain: walletDomain };
    }
  }
  
  // Check for chrome-extension URLs (browser wallet popups)
  if (url && url.startsWith('chrome-extension://')) {
    // Try to identify by extension patterns
    const lowerUrl = url.toLowerCase();
    
    if (lowerUrl.includes('metamask') || lowerUrl.includes('nkbihfbeogaeaoehlefnkodbefgpgknn')) {
      return { name: 'MetaMask', type: 'browser_wallet', domain: 'metamask.io' };
    }
    if (lowerUrl.includes('phantom') || lowerUrl.includes('bfnaelmomeimhlpmgjnjophhpkkoljpa')) {
      return { name: 'Phantom', type: 'browser_wallet', domain: 'phantom.app' };
    }
    if (lowerUrl.includes('solflare') || lowerUrl.includes('bhhhlbepdkbapadjdnnojkbgioiodbic')) {
      return { name: 'Solflare', type: 'browser_wallet', domain: 'solflare.com' };
    }
    if (lowerUrl.includes('coinbase') || lowerUrl.includes('hnfanknocfeofbddgcijnmhnfnkdnaad')) {
      return { name: 'Coinbase Wallet', type: 'browser_wallet', domain: 'coinbase.com' };
    }
    if (lowerUrl.includes('trust') || lowerUrl.includes('egjidjbpglichdcondbcbdnbeeppgdph')) {
      return { name: 'Trust Wallet', type: 'browser_wallet', domain: 'trustwallet.com' };
    }
    if (lowerUrl.includes('rabby') || lowerUrl.includes('acmacodkjbdgmoleebolmdjonilkdbch')) {
      return { name: 'Rabby Wallet', type: 'browser_wallet', domain: 'rabby.io' };
    }
    if (lowerUrl.includes('keplr') || lowerUrl.includes('dmkamcknogkgcdfhhbddcghachkejeap')) {
      return { name: 'Keplr', type: 'browser_wallet', domain: 'keplr.app' };
    }
    
    // Generic extension wallet detection
    if (lowerUrl.includes('wallet') || lowerUrl.includes('connect') || lowerUrl.includes('approve')) {
      return { name: 'Unknown Wallet Extension', type: 'browser_wallet', domain: 'extension' };
    }
  }
  
  return null;
}

// Check if URL is an OAuth popup
function isOAuthPopup(url) {
  if (!url) return false;
  return OAUTH_PROVIDERS.some(provider => url.includes(provider));
}

// Record wallet connection to a site
async function recordWalletConnection(walletInfo, connectedSite) {
  const data = await chrome.storage.local.get(['accounts', 'walletConnections']);
  const accounts = data.accounts || [];
  const walletConnections = data.walletConnections || [];
  
  // Check if we already have this wallet
  const existingWallet = accounts.find(a => 
    a.domain === walletInfo.domain || a.name === walletInfo.name
  );
  
  if (!existingWallet) {
    accounts.push({
      id: 'wallet-' + Date.now(),
      domain: walletInfo.domain,
      name: walletInfo.name,
      category: 'Crypto & Web3',
      isWallet: true,
      walletType: walletInfo.type,
      detectedAt: Date.now(),
      lastSeen: Date.now(),
      connectedSites: [connectedSite],
      instruction: 'nothing',
      notes: ''
    });
    console.log('[LifeBoat] New wallet detected:', walletInfo.name);
  } else {
    // Update last seen and add connected site
    existingWallet.lastSeen = Date.now();
    if (!existingWallet.connectedSites) {
      existingWallet.connectedSites = [];
    }
    if (!existingWallet.connectedSites.includes(connectedSite)) {
      existingWallet.connectedSites.push(connectedSite);
    }
  }
  
  // Also track the connection relationship
  walletConnections.push({
    wallet: walletInfo.name,
    site: connectedSite,
    timestamp: Date.now()
  });
  
  // Keep only last 100 connections
  if (walletConnections.length > 100) {
    walletConnections.splice(0, walletConnections.length - 100);
  }
  
  await chrome.storage.local.set({ accounts, walletConnections });
}

// Record standalone wallet interaction
async function recordWalletInteraction(walletInfo) {
  const data = await chrome.storage.local.get(['accounts']);
  const accounts = data.accounts || [];
  
  const existingWallet = accounts.find(a => 
    a.domain === walletInfo.domain || a.name === walletInfo.name
  );
  
  if (!existingWallet) {
    accounts.push({
      id: 'wallet-' + Date.now(),
      domain: walletInfo.domain,
      name: walletInfo.name,
      category: 'Crypto & Web3',
      isWallet: true,
      walletType: walletInfo.type,
      detectedAt: Date.now(),
      lastSeen: Date.now(),
      connectedSites: [],
      instruction: 'nothing',
      notes: ''
    });
    console.log('[LifeBoat] Wallet interaction detected:', walletInfo.name);
    await chrome.storage.local.set({ accounts });
  } else {
    existingWallet.lastSeen = Date.now();
    await chrome.storage.local.set({ accounts });
  }
}

// ============================================================================
// MESSAGE HANDLING
// ============================================================================

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message, sender).then(sendResponse);
  return true;
});

async function handleMessage(message, sender) {
  switch (message.type) {
    case 'USER_ACTIVITY':
      const weight = ACTIVITY_WEIGHTS[message.source] || 5;
      await recordActivity(message.source, weight);
      return { success: true };
      
    case 'LOGIN_DETECTED':
      await handleLoginDetected(message, sender);
      return { success: true };
      
    case 'OAUTH_STARTED':
      handleOAuthStarted(message, sender);
      return { success: true };
      
    case 'GET_ACTIVITY_STATUS':
      return await getActivityStatus();
      
    case 'CONFIRM_ACTIVE':
      await recordActivity('manual_confirmation', ACTIVITY_WEIGHTS.manual_confirm);
      return { success: true };
      
    case 'SET_AWAY_PERIOD':
      return await setQuickPause(message.days);
      
    case 'ADD_SCHEDULED_PAUSE':
      return await addScheduledPause(message.start, message.end, message.reason);
      
    case 'REMOVE_SCHEDULED_PAUSE':
      return await removeScheduledPause(message.pauseId);
      
    case 'ADD_TRUSTED_CONTACT':
      return await addTrustedContact(message.contact);
      
    case 'SAVE_USER_PROFILE':
      await chrome.storage.local.set({ userProfile: message.profile });
      return { success: true };
      
    case 'SAVE_HEIRS':
      message.heirs.forEach((heir, index) => {
        if (!heir.priority) heir.priority = index + 1;
        if (!heir.id) heir.id = 'heir-' + Date.now() + '-' + index;
      });
      await chrome.storage.local.set({ heirs: message.heirs });
      return { success: true };
      
    case 'SAVE_CUSTOM_THRESHOLDS':
      await chrome.storage.local.set({ customThresholds: message.thresholds });
      return { success: true };
      
    case 'COMPLETE_ONBOARDING':
      await chrome.storage.local.set({ 
        onboardingComplete: true,
        lastActiveTimestamp: Date.now(),
        escalationStage: ESCALATION_STAGES.ACTIVE
      });
      return { success: true };
      
    case 'GET_ONBOARDING_STATUS':
      return await getOnboardingStatus();
      
    case 'SET_TEST_MODE':
      await chrome.storage.local.set({ testMode: message.enabled });
      return { success: true, testMode: message.enabled };
      
    case 'RUN_TEST_ESCALATION':
      return await runTestEscalation(message.days);
      
    case 'GET_TEST_PREVIEW':
      return await getTestModePreview();
      
    case 'CANCEL_TRANSFER':
      await cancelTransfer(message.reason || 'User cancelled');
      return { success: true };
      
    case 'GET_ESCALATION_TIMELINE':
      return await getEscalationTimeline();
      
    case 'GET_ACTIVITY_HEATMAP':
      return await getActivityHeatmap();
      
    default:
      return { error: 'Unknown message type' };
  }
}

async function getActivityStatus() {
  const data = await chrome.storage.local.get([
    'lastActiveTimestamp',
    'escalationStage',
    'lastActivitySource',
    'userAwayUntil',
    'onboardingComplete',
    'userProfile',
    'heirs',
    'heirContactAttempts',
    'escalationLog',
    'customThresholds',
    'testMode',
    'pauseSchedule',
    'gracePerionActive',
    'gracePeriodEnd',
    'activityHistory',
    'notificationQueue'
  ]);
  
  const thresholds = data.customThresholds || DEFAULT_THRESHOLDS;
  const inactiveTime = Date.now() - (data.lastActiveTimestamp || Date.now());
  const inactiveDays = Math.floor(inactiveTime / (24 * 60 * 60 * 1000));
  
  // Calculate next milestone
  let nextMilestone = null;
  const softCheckMs = thresholds.SOFT_CHECK_DAYS * 24 * 60 * 60 * 1000;
  const heirContactMs = thresholds.HEIR_CONTACT_DAYS * 24 * 60 * 60 * 1000;
  const finalCheckMs = thresholds.FINAL_CHECK_DAYS * 24 * 60 * 60 * 1000;
  
  if (inactiveTime < softCheckMs) {
    nextMilestone = {
      stage: 'SOFT_CHECK',
      label: 'Check-in email',
      timeRemaining: softCheckMs - inactiveTime
    };
  } else if (inactiveTime < heirContactMs) {
    nextMilestone = {
      stage: 'HEIR_CONTACT',
      label: 'Heir notification',
      timeRemaining: heirContactMs - inactiveTime
    };
  } else if (inactiveTime < finalCheckMs) {
    nextMilestone = {
      stage: 'FINAL_CHECK',
      label: 'Final warning',
      timeRemaining: finalCheckMs - inactiveTime
    };
  }
  
  return {
    lastActiveTimestamp: data.lastActiveTimestamp || Date.now(),
    status: data.escalationStage || ESCALATION_STAGES.ACTIVE,
    lastActivitySource: data.lastActivitySource || 'unknown',
    inactiveMinutes: Math.round(inactiveTime / 60000),
    inactiveDays,
    inactiveHours: Math.round(inactiveTime / (60 * 60 * 1000)),
    userAwayUntil: data.userAwayUntil,
    onboardingComplete: data.onboardingComplete || false,
    userProfile: data.userProfile,
    heirs: data.heirs || [],
    heirContactAttempts: data.heirContactAttempts || [],
    recentLog: (data.escalationLog || []).slice(-10),
    thresholds,
    testMode: data.testMode || false,
    pauseSchedule: data.pauseSchedule || [],
    gracePerionActive: data.gracePerionActive || false,
    gracePeriodEnd: data.gracePeriodEnd,
    activityScore: getActivityScore(data.activityHistory),
    pendingNotifications: (data.notificationQueue || []).length,
    nextMilestone
  };
}

async function getOnboardingStatus() {
  const data = await chrome.storage.local.get([
    'onboardingComplete',
    'userProfile',
    'heirs',
    'customThresholds'
  ]);
  
  return {
    complete: data.onboardingComplete || false,
    hasUserProfile: !!data.userProfile,
    hasHeirs: (data.heirs || []).length > 0,
    userProfile: data.userProfile,
    heirs: data.heirs || [],
    thresholds: data.customThresholds || DEFAULT_THRESHOLDS
  };
}

async function getEscalationTimeline() {
  const data = await chrome.storage.local.get([
    'lastActiveTimestamp',
    'customThresholds',
    'escalationLog',
    'heirContactAttempts',
    'notificationsSent'
  ]);
  
  const thresholds = data.customThresholds || DEFAULT_THRESHOLDS;
  const lastActive = data.lastActiveTimestamp || Date.now();
  
  const timeline = [
    {
      day: 0,
      label: 'Last activity',
      date: new Date(lastActive).toLocaleDateString(),
      status: 'complete'
    },
    {
      day: thresholds.SOFT_CHECK_DAYS,
      label: 'Soft check',
      date: new Date(lastActive + thresholds.SOFT_CHECK_DAYS * 24 * 60 * 60 * 1000).toLocaleDateString(),
      status: data.notificationsSent?.softCheck ? 'complete' : 'pending'
    },
    {
      day: thresholds.HEIR_CONTACT_DAYS,
      label: 'Heir contact',
      date: new Date(lastActive + thresholds.HEIR_CONTACT_DAYS * 24 * 60 * 60 * 1000).toLocaleDateString(),
      status: data.notificationsSent?.heirContact ? 'complete' : 'pending'
    },
    {
      day: thresholds.FINAL_CHECK_DAYS,
      label: 'Final check',
      date: new Date(lastActive + thresholds.FINAL_CHECK_DAYS * 24 * 60 * 60 * 1000).toLocaleDateString(),
      status: data.notificationsSent?.finalCheck ? 'complete' : 'pending'
    },
    {
      day: thresholds.TRANSFER_DAYS,
      label: 'Transfer begins',
      date: new Date(lastActive + thresholds.TRANSFER_DAYS * 24 * 60 * 60 * 1000).toLocaleDateString(),
      status: data.notificationsSent?.transferInitiated ? 'complete' : 'pending'
    }
  ];
  
  return {
    timeline,
    log: data.escalationLog || [],
    heirAttempts: data.heirContactAttempts || []
  };
}

async function getActivityHeatmap() {
  const data = await chrome.storage.local.get(['activityHistory']);
  const history = data.activityHistory || [];
  
  // Group by hour
  const hourlyData = {};
  for (let i = 0; i < 24; i++) {
    hourlyData[i] = { hour: i, score: 0, count: 0 };
  }
  
  history.forEach(entry => {
    const hour = new Date(entry.timestamp).getHours();
    hourlyData[hour].score += entry.score;
    hourlyData[hour].count += entry.count;
  });
  
  return Object.values(hourlyData);
}

// ============================================================================
// ACCOUNT DETECTION
// ============================================================================

function getDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

// Alias for consistency
function extractDomain(url) {
  return getDomain(url);
}

function isBlockedDomain(domain) {
  if (!domain) return true;
  return BLOCKED_DOMAINS.some(blocked => 
    domain === blocked || domain.endsWith('.' + blocked)
  );
}

function isOAuthProvider(hostname, pathname) {
  const fullPath = hostname + (pathname || '');
  return OAUTH_PROVIDERS.some(provider => fullPath.includes(provider));
}

async function handleOAuthDetection(tabId, url) {
  const urlObj = new URL(url);
  const domain = getDomain(url);
  
  const isCallback = urlObj.pathname.includes('/callback') ||
                     urlObj.search.includes('code=') ||
                     urlObj.hash.includes('access_token');
  
  if (isCallback && oauthFlows.has(tabId)) {
    const flow = oauthFlows.get(tabId);
    if (Date.now() - flow.timestamp < 5 * 60 * 1000) {
      await saveAccount(flow.originDomain, 'oauth_callback');
      oauthFlows.delete(tabId);
      return;
    }
  }
  
  const prevDomain = tabDomains.get(tabId);
  tabDomains.set(tabId, domain);
  
  if (isOAuthProvider(urlObj.hostname, urlObj.pathname)) {
    if (prevDomain && !isBlockedDomain(prevDomain) && prevDomain !== domain) {
      oauthFlows.set(tabId, { originDomain: prevDomain, timestamp: Date.now() });
    }
  }
}

function handleOAuthStarted(message, sender) {
  if (!sender.tab) return;
  const domain = getDomain(sender.tab.url);
  if (domain && !isBlockedDomain(domain)) {
    oauthFlows.set(sender.tab.id, { originDomain: domain, timestamp: Date.now() });
  }
}

async function handleLoginDetected(message, sender) {
  if (!sender.tab || !sender.tab.url) return;
  const domain = getDomain(sender.tab.url);
  if (domain && !isBlockedDomain(domain)) {
    await saveAccount(domain, message.method || 'form_login');
  }
}

async function saveAccount(domain, method) {
  if (!domain || isBlockedDomain(domain)) return;
  
  const data = await chrome.storage.local.get(['accounts']);
  const accounts = data.accounts || [];
  
  const existing = accounts.find(a => a.domain === domain);
  const now = Date.now();
  
  if (existing) {
    existing.lastSeen = now;
    existing.loginCount = (existing.loginCount || 1) + 1;
  } else {
    accounts.push({
      domain,
      category: categorize(domain),
      instruction: 'nothing',
      heirId: null,
      detectedAt: now,
      lastSeen: now,
      loginCount: 1,
      method
    });
  }
  
  await chrome.storage.local.set({ accounts });
}

function categorize(domain) {
  const FINANCE = ['paypal.com', 'venmo.com', 'chase.com', 'bankofamerica.com', 'wellsfargo.com', 'robinhood.com', 'coinbase.com', 'fidelity.com', 'schwab.com'];
  const SOCIAL = ['facebook.com', 'twitter.com', 'instagram.com', 'linkedin.com', 'tiktok.com', 'reddit.com', 'snapchat.com'];
  const SUBS = ['netflix.com', 'spotify.com', 'hulu.com', 'disneyplus.com', 'amazon.com', 'apple.com', 'youtube.com'];
  const WORK = ['github.com', 'gitlab.com', 'slack.com', 'notion.so', 'dropbox.com', 'google.com', 'microsoft.com'];
  
  if (FINANCE.some(d => domain.includes(d))) return 'finance';
  if (SOCIAL.some(d => domain.includes(d))) return 'social';
  if (SUBS.some(d => domain.includes(d))) return 'subscriptions';
  if (WORK.some(d => domain.includes(d))) return 'work';
  return 'other';
}

chrome.tabs.onRemoved.addListener((tabId) => {
  oauthFlows.delete(tabId);
  tabDomains.delete(tabId);
});

console.log('[LifeBoat] Background service worker v4.0 initialized');

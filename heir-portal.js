// LifeBoat - Heir Execution Portal
// "TurboTax for Digital Account Closure"

// ============================================
// DATA STRUCTURES
// ============================================

/*
ACCOUNT DATA STRUCTURE:
{
  domain: "netflix.com",
  category: "subscriptions",
  instruction: "delete" | "transfer" | "memorialize" | "nothing",
  heirId: "heir-123",
  detectedAt: 1234567890,
  lastSeen: 1234567890,
  
  // Execution tracking (new fields)
  executionStatus: "not-started" | "in-progress" | "completed",
  executionNotes: "Called customer service on 3/15",
  completedAt: null | 1234567890
}

HEIR DATA STRUCTURE:
{
  id: "heir-123",
  name: "Sarah Mitchell",
  email: "sarah@example.com",
  color: "#6366f1"
}

DECEASED INFO (stored separately):
{
  name: "John Smith",
  dateOfPassing: "2024-03-01",
  heirAccessCode: "ABC123" // Optional: for security
}
*/

// ============================================
// PLATFORM-SPECIFIC GUIDANCE DATABASE
// ============================================

var PLATFORM_GUIDES = {
  // Social Media
  'facebook.com': {
    delete: {
      steps: [
        { title: 'Go to Facebook\'s Special Request Page', description: 'Visit the official page for managing accounts of deceased users.', link: 'https://www.facebook.com/help/contact/305593649477238' },
        { title: 'Select "Request to remove a deceased person\'s account"', description: 'Choose this option from the form.' },
        { title: 'Provide proof of death', description: 'Upload a death certificate or obituary link.' },
        { title: 'Submit your relationship to the deceased', description: 'Explain your connection (family member, executor, etc.).' },
        { title: 'Wait for confirmation', description: 'Facebook typically responds within 30 days.' }
      ],
      requirements: ['Death certificate', 'Your ID', 'Proof of relationship'],
      timeline: '30-90 days'
    },
    memorialize: {
      steps: [
        { title: 'Go to Memorialization Request Page', description: 'Visit Facebook\'s memorialization form.', link: 'https://www.facebook.com/help/contact/305593649477238' },
        { title: 'Select "Memorialize account"', description: 'This preserves the profile with "Remembering" before their name.' },
        { title: 'Provide verification', description: 'Submit death certificate or obituary.' },
        { title: 'Optionally request Legacy Contact access', description: 'If they designated you, you can manage the memorialized profile.' }
      ],
      requirements: ['Death certificate or obituary', 'Your contact information'],
      timeline: '7-30 days'
    },
    transfer: {
      steps: [
        { title: 'Note: Full transfer is not available', description: 'Facebook does not transfer account ownership.' },
        { title: 'Request Legacy Contact access', description: 'If designated, you can download their data and manage the profile.', link: 'https://www.facebook.com/help/1568013990080948' },
        { title: 'Download account data', description: 'Use the Legacy Contact tools to download photos and posts.' }
      ],
      requirements: ['Legacy Contact designation (must be set up before death)', 'Death certificate'],
      timeline: '14-30 days'
    }
  },

  'instagram.com': {
    delete: {
      steps: [
        { title: 'Visit Instagram\'s Deceased User Form', description: 'Go to the official request page.', link: 'https://help.instagram.com/contact/1474899482730688' },
        { title: 'Select "Remove account"', description: 'Choose deletion over memorialization.' },
        { title: 'Provide proof of death and authority', description: 'Upload death certificate and proof you\'re an immediate family member.' },
        { title: 'Wait for processing', description: 'Instagram will review and confirm deletion.' }
      ],
      requirements: ['Death certificate', 'Proof of immediate family relationship', 'Your ID'],
      timeline: '30-60 days'
    },
    memorialize: {
      steps: [
        { title: 'Submit memorialization request', description: 'Use Instagram\'s official form.', link: 'https://help.instagram.com/contact/1474899482730688' },
        { title: 'Provide proof of passing', description: 'Submit obituary or death certificate.' },
        { title: 'Account will show "Remembering"', description: 'Profile becomes a memorial that friends can visit.' }
      ],
      requirements: ['Proof of death (obituary or certificate)'],
      timeline: '7-14 days'
    }
  },

  'twitter.com': {
    delete: {
      steps: [
        { title: 'Contact Twitter Support', description: 'Submit a request to deactivate a deceased user\'s account.', link: 'https://help.twitter.com/forms/privacy' },
        { title: 'Provide required documentation', description: 'Include your ID, death certificate, and relationship proof.' },
        { title: 'Twitter will verify and process', description: 'They\'ll deactivate the account after verification.' }
      ],
      requirements: ['Death certificate', 'Your government ID', 'Proof of relationship or executor status'],
      timeline: '30-60 days'
    }
  },

  'x.com': {
    delete: {
      steps: [
        { title: 'Contact X Support', description: 'Submit a request to deactivate a deceased user\'s account.', link: 'https://help.twitter.com/forms/privacy' },
        { title: 'Provide required documentation', description: 'Include your ID, death certificate, and relationship proof.' },
        { title: 'X will verify and process', description: 'They\'ll deactivate the account after verification.' }
      ],
      requirements: ['Death certificate', 'Your government ID', 'Proof of relationship or executor status'],
      timeline: '30-60 days'
    }
  },

  'linkedin.com': {
    delete: {
      steps: [
        { title: 'Visit LinkedIn\'s Deceased Member Form', description: 'Go to the official removal request page.', link: 'https://www.linkedin.com/help/linkedin/ask/TS-RDMLP' },
        { title: 'Fill out the verification form', description: 'Provide the member\'s name, profile URL, and your relationship.' },
        { title: 'Submit proof of death', description: 'Upload death certificate or obituary link.' },
        { title: 'LinkedIn removes the profile', description: 'Account will be removed after verification.' }
      ],
      requirements: ['Death certificate or obituary', 'Profile URL', 'Your contact information'],
      timeline: '14-30 days'
    }
  },

  // Email & Cloud
  'google.com': {
    delete: {
      steps: [
        { title: 'Go to Google\'s Inactive Account Manager', description: 'Start the deceased user request process.', link: 'https://support.google.com/accounts/troubleshooter/6357590' },
        { title: 'Submit request for data or account closure', description: 'Choose whether you need their data or just want to close the account.' },
        { title: 'Provide legal documentation', description: 'Upload death certificate, your ID, and proof of authority.' },
        { title: 'Google reviews the request', description: 'They\'ll contact you with next steps or data access.' }
      ],
      requirements: ['Death certificate', 'Your government ID', 'Proof of executor/next-of-kin status', 'Email address of deceased'],
      timeline: '30-90 days'
    },
    transfer: {
      steps: [
        { title: 'Request data access via Google', description: 'Google may provide data to verified family members.', link: 'https://support.google.com/accounts/troubleshooter/6357590' },
        { title: 'Submit legal documentation', description: 'Provide all required verification documents.' },
        { title: 'Google provides data download', description: 'If approved, you\'ll receive access to download emails, photos, etc.' }
      ],
      requirements: ['Death certificate', 'Court order or proof of executor status', 'Your ID'],
      timeline: '60-90 days'
    }
  },

  'gmail.com': {
    delete: {
      steps: [
        { title: 'Go to Google\'s Inactive Account Manager', description: 'Start the deceased user request process.', link: 'https://support.google.com/accounts/troubleshooter/6357590' },
        { title: 'Submit request for account closure', description: 'Follow the prompts for deceased user accounts.' },
        { title: 'Provide legal documentation', description: 'Upload death certificate, your ID, and proof of authority.' }
      ],
      requirements: ['Death certificate', 'Your government ID', 'Proof of executor/next-of-kin status'],
      timeline: '30-90 days'
    }
  },

  'outlook.com': {
    delete: {
      steps: [
        { title: 'Contact Microsoft Support', description: 'Submit a Next of Kin request.', link: 'https://support.microsoft.com/en-us/account-billing/accessing-the-outlook-com-account-of-a-deceased-relative-7e7e1e9f-5a80-4e3a-a57f-7d8f0d3f5a0f' },
        { title: 'Provide death certificate and legal documents', description: 'Include court order if you need data access.' },
        { title: 'Microsoft processes the request', description: 'They\'ll provide data or close the account as requested.' }
      ],
      requirements: ['Death certificate', 'Court order (for data access)', 'Your ID'],
      timeline: '30-60 days'
    }
  },

  'icloud.com': {
    delete: {
      steps: [
        { title: 'Use Apple\'s Digital Legacy Program', description: 'If set up, use your Legacy Contact access.', link: 'https://support.apple.com/en-us/HT212360' },
        { title: 'Or contact Apple Support', description: 'If no Digital Legacy was set up, contact Apple directly.' },
        { title: 'Provide death certificate', description: 'Apple requires proof of death and your relationship.' },
        { title: 'Request data or account closure', description: 'Specify what you need.' }
      ],
      requirements: ['Death certificate', 'Proof of relationship', 'Device access codes (if available)'],
      timeline: '30-60 days'
    }
  },

  // Subscriptions
  'netflix.com': {
    delete: {
      steps: [
        { title: 'Log into the Netflix account', description: 'If you have password access, log in directly.' },
        { title: 'Go to Account Settings', description: 'Navigate to Account > Cancel Membership.', link: 'https://www.netflix.com/cancelplan' },
        { title: 'If no password, contact Netflix', description: 'Call 1-866-579-7172 or use chat support.' },
        { title: 'Provide proof of death', description: 'They may waive remaining charges with documentation.' }
      ],
      requirements: ['Account email address', 'Death certificate (for fee waiver)', 'Payment method details'],
      timeline: 'Immediate if logged in, 7-14 days otherwise'
    }
  },

  'spotify.com': {
    delete: {
      steps: [
        { title: 'Contact Spotify Support', description: 'Use the online contact form.', link: 'https://support.spotify.com/contact-spotify-support/' },
        { title: 'Request account closure', description: 'Explain the situation and provide account email.' },
        { title: 'Provide death certificate if requested', description: 'They may ask for verification.' }
      ],
      requirements: ['Account email', 'Death certificate'],
      timeline: '7-14 days'
    }
  },

  'amazon.com': {
    delete: {
      steps: [
        { title: 'Contact Amazon Customer Service', description: 'Call or chat with Amazon support.', link: 'https://www.amazon.com/gp/help/customer/contact-us' },
        { title: 'Request account closure for deceased', description: 'Explain the situation to the representative.' },
        { title: 'Provide required documentation', description: 'They\'ll guide you on what\'s needed.' },
        { title: 'Handle any subscriptions separately', description: 'Prime, Kindle Unlimited, etc. may need separate cancellation.' }
      ],
      requirements: ['Death certificate', 'Order history or account email', 'Your ID'],
      timeline: '14-30 days'
    }
  },

  // Finance
  'paypal.com': {
    delete: {
      steps: [
        { title: 'Contact PayPal\'s Estate Team', description: 'Call 1-888-221-1161 and ask for the estate/deceased account department.' },
        { title: 'Provide legal documentation', description: 'Send death certificate, letters testamentary, and your ID.' },
        { title: 'Handle remaining balance', description: 'Funds can be transferred to the estate account.' },
        { title: 'Account closure', description: 'After funds are transferred, the account will be closed.' }
      ],
      requirements: ['Death certificate', 'Letters testamentary or court order', 'Executor ID', 'Estate bank account info'],
      timeline: '30-60 days'
    },
    transfer: {
      steps: [
        { title: 'Contact PayPal Estate Team', description: 'Call the dedicated line for estate matters.' },
        { title: 'Provide executor documentation', description: 'Letters testamentary and death certificate required.' },
        { title: 'Request fund transfer to estate', description: 'Funds will be sent to the estate bank account.' }
      ],
      requirements: ['Death certificate', 'Letters testamentary', 'Executor ID', 'Estate bank account'],
      timeline: '30-45 days'
    }
  },

  // Work/Professional
  'github.com': {
    delete: {
      steps: [
        { title: 'Contact GitHub Support', description: 'Submit a support request.', link: 'https://support.github.com/contact' },
        { title: 'Explain the situation', description: 'Request account closure for a deceased user.' },
        { title: 'Download any needed repositories first', description: 'If repos need to be preserved, clone them before closure.' }
      ],
      requirements: ['Death certificate', 'Proof of relationship/authority'],
      timeline: '14-30 days'
    },
    transfer: {
      steps: [
        { title: 'If you have account access', description: 'Transfer repository ownership to another account first.' },
        { title: 'Contact GitHub for organization transfers', description: 'If the deceased owned organizations, contact support.' }
      ],
      requirements: ['Account access or death certificate', 'List of repositories to transfer'],
      timeline: '7-14 days with access, 30+ days without'
    }
  },

  'slack.com': {
    delete: {
      steps: [
        { title: 'Contact the Workspace Owner', description: 'Ask the workspace admin to remove the account.' },
        { title: 'For paid accounts, contact Slack', description: 'Submit a support ticket.', link: 'https://slack.com/help/contact' },
        { title: 'Provide documentation', description: 'Death certificate may be required for billing issues.' }
      ],
      requirements: ['Workspace owner contact', 'Death certificate (for billing)'],
      timeline: '1-7 days'
    }
  }
};

// Default guide for platforms without specific guidance
var DEFAULT_GUIDE = {
  delete: {
    steps: [
      { title: 'Look for account settings', description: 'Most services have an account deletion option in Settings > Account > Delete Account.' },
      { title: 'Check for a help/contact page', description: 'Look for "deceased user" or "close account" in their help center.' },
      { title: 'Contact customer support', description: 'Email or call their support team explaining the situation.' },
      { title: 'Provide necessary documentation', description: 'Be prepared to send death certificate and proof of authority.' }
    ],
    requirements: ['Death certificate', 'Account email/username', 'Your ID'],
    timeline: '14-60 days (varies by service)'
  },
  transfer: {
    steps: [
      { title: 'Check if transfer is possible', description: 'Many services don\'t allow account transfers.' },
      { title: 'Download account data first', description: 'Look for "Download my data" in account settings.' },
      { title: 'Contact customer support', description: 'Explain the situation and ask about options.' }
    ],
    requirements: ['Death certificate', 'Proof of executor status'],
    timeline: 'Varies by service'
  },
  memorialize: {
    steps: [
      { title: 'Check if memorialization is available', description: 'Only some social platforms offer this option.' },
      { title: 'Look for "deceased user" policies', description: 'Check their help center for specific instructions.' },
      { title: 'Contact support if no self-service option', description: 'Request memorialization via customer support.' }
    ],
    requirements: ['Death certificate or obituary'],
    timeline: 'Varies by service'
  }
};

// ============================================
// EMAIL TEMPLATES
// ============================================

function generateEmailTemplate(account, instruction, deceasedName, heirName) {
  var domain = account.domain;
  var templates = {
    delete: 'Subject: Request to Close Account of Deceased User - ' + domain + '\n\n' +
      'Dear ' + capitalizeFirst(domain.replace('.com', '').replace('.org', '').replace('.net', '')) + ' Support Team,\n\n' +
      'I am writing to request the closure of an account belonging to ' + deceasedName + ', who passed away recently.\n\n' +
      'Account Details:\n' +
      '- Website/Service: ' + domain + '\n' +
      '- Account holder name: ' + deceasedName + '\n' +
      '- Account email (if known): [Please fill in]\n\n' +
      'I am the [relationship - e.g., spouse, child, executor] of the deceased and am handling their digital estate. ' +
      'I have attached the following documentation:\n' +
      '- Death certificate\n' +
      '- My government-issued ID\n' +
      '- [Proof of executor status / relationship]\n\n' +
      'Please close this account and cancel any associated subscriptions or recurring payments. ' +
      'If there are any remaining credits or balances, please advise on the process to transfer these to the estate.\n\n' +
      'If you require any additional documentation, please let me know.\n\n' +
      'Thank you for your assistance during this difficult time.\n\n' +
      'Sincerely,\n' +
      heirName + '\n' +
      '[Your phone number]\n' +
      '[Your email]',

    transfer: 'Subject: Request for Data Access - Account of Deceased User - ' + domain + '\n\n' +
      'Dear ' + capitalizeFirst(domain.replace('.com', '').replace('.org', '').replace('.net', '')) + ' Support Team,\n\n' +
      'I am writing regarding the account of ' + deceasedName + ', who passed away recently. ' +
      'As the authorized representative handling their digital estate, I am requesting access to their account data.\n\n' +
      'Account Details:\n' +
      '- Website/Service: ' + domain + '\n' +
      '- Account holder name: ' + deceasedName + '\n' +
      '- Account email (if known): [Please fill in]\n\n' +
      'I have attached the following documentation:\n' +
      '- Death certificate\n' +
      '- Letters testamentary / Proof of executor status\n' +
      '- My government-issued ID\n\n' +
      'Please advise on:\n' +
      '1. The process to access or download account data\n' +
      '2. Any forms that need to be completed\n' +
      '3. Timeline for processing this request\n\n' +
      'Thank you for your assistance.\n\n' +
      'Sincerely,\n' +
      heirName + '\n' +
      '[Your phone number]\n' +
      '[Your email]',

    memorialize: 'Subject: Request to Memorialize Account - ' + deceasedName + '\n\n' +
      'Dear ' + capitalizeFirst(domain.replace('.com', '').replace('.org', '').replace('.net', '')) + ' Support Team,\n\n' +
      'I am writing to request that the account of ' + deceasedName + ' be memorialized. ' +
      'They passed away recently and their family would like to preserve their profile as a memorial.\n\n' +
      'Account Details:\n' +
      '- Website/Service: ' + domain + '\n' +
      '- Account holder name: ' + deceasedName + '\n' +
      '- Profile URL (if known): [Please fill in]\n\n' +
      'Attached please find:\n' +
      '- Death certificate / Obituary\n' +
      '- My contact information\n\n' +
      'Please convert this account to a memorialized state so friends and family can continue to visit and remember them.\n\n' +
      'Thank you for your compassion during this difficult time.\n\n' +
      'Sincerely,\n' +
      heirName + '\n' +
      '[Your phone number]\n' +
      '[Your email]'
  };

  return templates[instruction] || templates.delete;
}

function capitalizeFirst(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// ============================================
// STATE & INITIALIZATION
// ============================================

var accounts = [];
var heirs = [];
var deceasedInfo = { name: 'Your Loved One' };
var currentView = 'checklist';
var statusFilter = 'all';
var expandedAccount = null;

document.addEventListener('DOMContentLoaded', function() {
  loadData();
  setupEventListeners();
});

function loadData() {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['accounts', 'heirs', 'deceasedInfo'], function(result) {
      accounts = result.accounts || [];
      heirs = result.heirs || [];
      deceasedInfo = result.deceasedInfo || { name: 'Your Loved One' };
      
      // Initialize execution status for accounts that don't have it
      accounts.forEach(function(acc) {
        if (!acc.executionStatus) acc.executionStatus = 'not-started';
      });
      
      render();
    });
  } else {
    // Demo data for testing
    accounts = [
      { domain: 'facebook.com', category: 'social', instruction: 'memorialize', executionStatus: 'not-started', heirId: 'heir-1' },
      { domain: 'netflix.com', category: 'subscriptions', instruction: 'delete', executionStatus: 'in-progress', heirId: 'heir-1' },
      { domain: 'gmail.com', category: 'work', instruction: 'transfer', executionStatus: 'completed', heirId: 'heir-1' },
      { domain: 'paypal.com', category: 'finance', instruction: 'transfer', executionStatus: 'not-started', heirId: 'heir-2' },
      { domain: 'spotify.com', category: 'subscriptions', instruction: 'delete', executionStatus: 'not-started', heirId: 'heir-1' }
    ];
    heirs = [
      { id: 'heir-1', name: 'Sarah Mitchell', email: 'sarah@example.com', color: '#6366f1' },
      { id: 'heir-2', name: 'Michael Johnson', email: 'michael@example.com', color: '#10b981' }
    ];
    render();
  }
}

function saveData() {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.set({ accounts: accounts, heirs: heirs, deceasedInfo: deceasedInfo });
  }
}

// ============================================
// RENDERING
// ============================================

function render() {
  var main = document.getElementById('mainContent');
  
  if (accounts.length === 0 || accounts.filter(function(a) { return a.instruction !== 'nothing'; }).length === 0) {
    main.innerHTML = renderEmptyState();
    return;
  }
  
  main.innerHTML = renderWelcome() + renderProgress() + renderFilters() + renderAccountsList();
}

function renderEmptyState() {
  return '<div class="empty-state">' +
    '<div class="empty-icon">📋</div>' +
    '<h3>No accounts to process</h3>' +
    '<p>There are no accounts with instructions set up. Please go to the main dashboard to configure account instructions first.</p>' +
  '</div>';
}

function renderWelcome() {
  return '<div class="welcome-section">' +
    '<h2>Heir Execution Portal</h2>' +
    '<p>This guide will help you handle the digital accounts of <span class="deceased-name">' + escapeHtml(deceasedInfo.name) + '</span>. ' +
    'Each account has step-by-step instructions, templates, and links to help you through this process. ' +
    'Take your time — there\'s no rush.</p>' +
  '</div>';
}

function renderProgress() {
  var actionable = accounts.filter(function(a) { return a.instruction !== 'nothing'; });
  var total = actionable.length;
  var completed = actionable.filter(function(a) { return a.executionStatus === 'completed'; }).length;
  var inProgress = actionable.filter(function(a) { return a.executionStatus === 'in-progress'; }).length;
  var remaining = total - completed - inProgress;
  var percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return '<div class="progress-section">' +
    '<div class="progress-card">' +
      '<div class="progress-card-header">' +
        '<div class="progress-icon total">📊</div>' +
        '<div>' +
          '<div class="progress-value">' + total + '</div>' +
          '<div class="progress-label">Total Accounts</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="progress-card">' +
      '<div class="progress-card-header">' +
        '<div class="progress-icon completed">✅</div>' +
        '<div>' +
          '<div class="progress-value" style="color:var(--emerald)">' + completed + '</div>' +
          '<div class="progress-label">Completed</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="progress-card">' +
      '<div class="progress-card-header">' +
        '<div class="progress-icon progress">⏳</div>' +
        '<div>' +
          '<div class="progress-value" style="color:var(--amber)">' + inProgress + '</div>' +
          '<div class="progress-label">In Progress</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="progress-card">' +
      '<div class="progress-card-header">' +
        '<div class="progress-icon remaining">📝</div>' +
        '<div>' +
          '<div class="progress-value" style="color:var(--rose)">' + remaining + '</div>' +
          '<div class="progress-label">Not Started</div>' +
        '</div>' +
      '</div>' +
      '<div class="progress-bar-container">' +
        '<div class="progress-bar-bg">' +
          '<div class="progress-bar-fill" style="width:' + percentage + '%"></div>' +
        '</div>' +
        '<div class="progress-bar-text">' + percentage + '% complete</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function renderFilters() {
  var actionable = accounts.filter(function(a) { return a.instruction !== 'nothing'; });
  var counts = {
    all: actionable.length,
    'not-started': actionable.filter(function(a) { return a.executionStatus === 'not-started'; }).length,
    'in-progress': actionable.filter(function(a) { return a.executionStatus === 'in-progress'; }).length,
    completed: actionable.filter(function(a) { return a.executionStatus === 'completed'; }).length
  };

  return '<div class="filter-tabs" id="filterTabs">' +
    '<button class="filter-tab' + (statusFilter === 'all' ? ' active' : '') + '" data-filter="all">' +
      'All <span class="filter-count">' + counts.all + '</span>' +
    '</button>' +
    '<button class="filter-tab' + (statusFilter === 'not-started' ? ' active' : '') + '" data-filter="not-started">' +
      '📝 Not Started <span class="filter-count">' + counts['not-started'] + '</span>' +
    '</button>' +
    '<button class="filter-tab' + (statusFilter === 'in-progress' ? ' active' : '') + '" data-filter="in-progress">' +
      '⏳ In Progress <span class="filter-count">' + counts['in-progress'] + '</span>' +
    '</button>' +
    '<button class="filter-tab' + (statusFilter === 'completed' ? ' active' : '') + '" data-filter="completed">' +
      '✅ Completed <span class="filter-count">' + counts.completed + '</span>' +
    '</button>' +
  '</div>';
}

function renderAccountsList() {
  var actionable = accounts.filter(function(a) { return a.instruction !== 'nothing'; });
  
  if (statusFilter !== 'all') {
    actionable = actionable.filter(function(a) { return a.executionStatus === statusFilter; });
  }

  if (actionable.length === 0) {
    return '<div class="empty-state">' +
      '<div class="empty-icon">🎉</div>' +
      '<h3>' + (statusFilter === 'completed' ? 'No completed tasks yet' : 'All caught up!') + '</h3>' +
      '<p>No accounts match this filter.</p>' +
    '</div>';
  }

  var html = '<div class="accounts-list" id="accountsList">';
  actionable.forEach(function(acc) {
    html += renderAccountCard(acc);
  });
  html += '</div>';
  return html;
}

function renderAccountCard(acc) {
  var isExpanded = expandedAccount === acc.domain;
  var heir = heirs.find(function(h) { return h.id === acc.heirId; });
  var favicon = 'https://www.google.com/s2/favicons?domain=' + acc.domain + '&sz=128';
  
  var instructionLabels = {
    transfer: '↗ Transfer',
    delete: '× Delete',
    memorialize: '♥ Memorialize'
  };

  var statusLabels = {
    'not-started': '📝 Not Started',
    'in-progress': '⏳ In Progress',
    completed: '✅ Completed'
  };

  var categoryLabels = {
    finance: '💰 Finance',
    social: '👥 Social',
    subscriptions: '🎬 Subscriptions',
    work: '💼 Work',
    other: '📦 Other'
  };

  var html = '<div class="account-card' + (isExpanded ? ' expanded' : '') + '" data-domain="' + escapeHtml(acc.domain) + '">' +
    '<div class="account-header" data-domain="' + escapeHtml(acc.domain) + '">' +
      '<div class="account-icon ' + (acc.category || 'other') + '">' +
        '<img src="' + favicon + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\'">' +
        '<span class="fallback" style="display:none">' + acc.domain.charAt(0).toUpperCase() + '</span>' +
      '</div>' +
      '<div class="account-info">' +
        '<div class="account-domain">' + escapeHtml(acc.domain) + '</div>' +
        '<div class="account-meta">' +
          '<span class="meta-badge instruction ' + acc.instruction + '">' + instructionLabels[acc.instruction] + '</span>' +
          (heir ? '<span class="meta-badge heir">→ ' + escapeHtml(heir.name) + '</span>' : '') +
          '<span class="meta-badge category">' + (categoryLabels[acc.category] || '📦 Other') + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="account-status">' +
        '<span class="status-badge ' + acc.executionStatus + '">' + statusLabels[acc.executionStatus] + '</span>' +
        '<div class="expand-btn">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>' +
        '</div>' +
      '</div>' +
    '</div>';

  if (isExpanded) {
    html += renderAccountDetails(acc, heir);
  }

  html += '</div>';
  return html;
}

function renderAccountDetails(acc, heir) {
  var guide = PLATFORM_GUIDES[acc.domain];
  var instructionGuide;
  
  if (guide && guide[acc.instruction]) {
    instructionGuide = guide[acc.instruction];
  } else {
    instructionGuide = DEFAULT_GUIDE[acc.instruction] || DEFAULT_GUIDE.delete;
  }

  var heirName = heir ? heir.name : 'Heir';
  var template = generateEmailTemplate(acc, acc.instruction, deceasedInfo.name, heirName);

  var html = '<div class="account-details">' +
    '<div class="details-grid">' +
      // Steps Section
      '<div class="steps-section">' +
        '<div class="steps-header">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>' +
          'Step-by-Step Guide' +
        '</div>';

  instructionGuide.steps.forEach(function(step, i) {
    html += '<div class="step-item">' +
      '<div class="step-number">' + (i + 1) + '</div>' +
      '<div class="step-content">' +
        '<div class="step-title">' + escapeHtml(step.title) + '</div>' +
        '<div class="step-description">' + escapeHtml(step.description) + '</div>' +
        (step.link ? '<a href="' + step.link + '" target="_blank" class="step-link">Open Link →</a>' : '') +
      '</div>' +
    '</div>';
  });

  html += '<div style="margin-top:16px;padding:12px;background:var(--border-light);border-radius:8px;font-size:13px;color:var(--text-secondary)">' +
    '<strong>⏱ Expected Timeline:</strong> ' + (instructionGuide.timeline || 'Varies') +
  '</div></div>';

  // Requirements Section
  html += '<div class="requirements-section">' +
    '<div class="steps-header">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>' +
      'Required Documents' +
    '</div>';

  (instructionGuide.requirements || []).forEach(function(req) {
    html += '<div class="requirement-item">' +
      '<div class="requirement-icon">📄</div>' +
      '<div class="requirement-text">' + escapeHtml(req) + '</div>' +
      '<span class="requirement-status">Needed</span>' +
    '</div>';
  });

  html += '</div>';

  // Email Template Section
  html += '<div class="template-section">' +
    '<div class="template-header">' +
      '<div class="template-title">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:20px;height:20px;color:var(--accent)"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>' +
        'Email Template' +
      '</div>' +
      '<div class="template-actions">' +
        '<button class="btn btn-sm btn-outline copy-template-btn" data-domain="' + escapeHtml(acc.domain) + '">📋 Copy</button>' +
      '</div>' +
    '</div>' +
    '<textarea class="template-textarea" id="template-' + escapeHtml(acc.domain) + '">' + escapeHtml(template) + '</textarea>' +
  '</div>';

  // Action Bar
  html += '<div class="action-bar">' +
    '<button class="btn btn-outline status-btn" data-domain="' + escapeHtml(acc.domain) + '" data-status="not-started">' +
      '📝 Not Started' +
    '</button>' +
    '<button class="btn btn-outline status-btn" data-domain="' + escapeHtml(acc.domain) + '" data-status="in-progress" style="border-color:var(--amber);color:var(--amber)">' +
      '⏳ Mark In Progress' +
    '</button>' +
    '<button class="btn btn-success status-btn" data-domain="' + escapeHtml(acc.domain) + '" data-status="completed">' +
      '✅ Mark Complete' +
    '</button>' +
  '</div>';

  html += '</div></div>';
  return html;
}

// ============================================
// EVENT HANDLERS
// ============================================

function setupEventListeners() {
  document.addEventListener('click', function(e) {
    // Filter tabs
    var filterTab = e.target.closest('.filter-tab');
    if (filterTab) {
      statusFilter = filterTab.dataset.filter;
      render();
      return;
    }

    // Account header (expand/collapse)
    var header = e.target.closest('.account-header');
    if (header && !e.target.closest('.expand-btn')) {
      var domain = header.dataset.domain;
      expandedAccount = expandedAccount === domain ? null : domain;
      render();
      return;
    }

    // Expand button
    var expandBtn = e.target.closest('.expand-btn');
    if (expandBtn) {
      var card = expandBtn.closest('.account-card');
      var domain = card.dataset.domain;
      expandedAccount = expandedAccount === domain ? null : domain;
      render();
      return;
    }

    // Copy template
    var copyBtn = e.target.closest('.copy-template-btn');
    if (copyBtn) {
      var domain = copyBtn.dataset.domain;
      var textarea = document.getElementById('template-' + domain);
      if (textarea) {
        textarea.select();
        document.execCommand('copy');
        showToast('Email template copied to clipboard!');
      }
      return;
    }

    // Status buttons
    var statusBtn = e.target.closest('.status-btn');
    if (statusBtn) {
      var domain = statusBtn.dataset.domain;
      var newStatus = statusBtn.dataset.status;
      updateAccountStatus(domain, newStatus);
      return;
    }

    // Navigation
    if (e.target.id === 'navChecklist') {
      currentView = 'checklist';
      document.getElementById('navChecklist').classList.add('active');
      document.getElementById('navResources').classList.remove('active');
      render();
      return;
    }

    if (e.target.id === 'navResources') {
      currentView = 'resources';
      document.getElementById('navResources').classList.add('active');
      document.getElementById('navChecklist').classList.remove('active');
      renderResources();
      return;
    }
  });
}

function updateAccountStatus(domain, newStatus) {
  for (var i = 0; i < accounts.length; i++) {
    if (accounts[i].domain === domain) {
      accounts[i].executionStatus = newStatus;
      if (newStatus === 'completed') {
        accounts[i].completedAt = Date.now();
      }
      break;
    }
  }
  saveData();
  showToast('Status updated to ' + newStatus.replace('-', ' '));
  render();
}

function showToast(message) {
  var toast = document.getElementById('toast');
  var msg = document.getElementById('toastMessage');
  msg.textContent = message;
  toast.classList.add('show');
  setTimeout(function() {
    toast.classList.remove('show');
  }, 3000);
}

function renderResources() {
  var main = document.getElementById('mainContent');
  main.innerHTML = '<div class="welcome-section" style="background:var(--bg-card);color:var(--text-primary);border:1px solid var(--border)">' +
    '<h2 style="color:var(--text-primary)">📚 Resources & Support</h2>' +
    '<p style="color:var(--text-secondary)">Helpful information for managing digital estates.</p>' +
  '</div>' +
  '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px;margin-top:24px">' +
    '<div class="progress-card">' +
      '<h3 style="margin-bottom:12px">📋 General Tips</h3>' +
      '<ul style="color:var(--text-secondary);font-size:14px;padding-left:20px;line-height:1.8">' +
        '<li>Keep a copy of the death certificate handy</li>' +
        '<li>Document every request you submit</li>' +
        '<li>Follow up after 2-3 weeks if no response</li>' +
        '<li>Ask for confirmation numbers</li>' +
        '<li>Keep records of all communications</li>' +
      '</ul>' +
    '</div>' +
    '<div class="progress-card">' +
      '<h3 style="margin-bottom:12px">📞 Priority Order</h3>' +
      '<ol style="color:var(--text-secondary);font-size:14px;padding-left:20px;line-height:1.8">' +
        '<li>Financial accounts (banks, PayPal)</li>' +
        '<li>Email accounts (needed for verification)</li>' +
        '<li>Subscriptions (stop recurring charges)</li>' +
        '<li>Social media (memorialize or delete)</li>' +
        '<li>Other services</li>' +
      '</ol>' +
    '</div>' +
    '<div class="progress-card">' +
      '<h3 style="margin-bottom:12px">🔗 Helpful Links</h3>' +
      '<div style="display:flex;flex-direction:column;gap:8px">' +
        '<a href="https://www.consumer.ftc.gov/articles/what-do-after-someone-dies-checklist" target="_blank" style="color:var(--accent);font-size:14px">FTC: What to Do After Someone Dies</a>' +
        '<a href="https://www.ssa.gov/benefits/survivors/" target="_blank" style="color:var(--accent);font-size:14px">Social Security Survivor Benefits</a>' +
        '<a href="https://www.thedigitalbeyond.com/online-services-ede/" target="_blank" style="color:var(--accent);font-size:14px">Digital Beyond: Service Policies</a>' +
      '</div>' +
    '</div>' +
  '</div>';
}

// ============================================
// UTILITIES
// ============================================

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

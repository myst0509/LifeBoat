// LifeBoat - Onboarding Script

// State
var currentStep = 0;
var userProfile = { name: '', email: '', email2: '', phone: '' };
var heirs = [];

// Elements
var step0, step1, step2, step3;
var step0Prog, step1Prog, step2Prog, step3Prog;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
  step0 = document.getElementById('step0');
  step1 = document.getElementById('step1');
  step2 = document.getElementById('step2');
  step3 = document.getElementById('step3');
  step0Prog = document.getElementById('step0Prog');
  step1Prog = document.getElementById('step1Prog');
  step2Prog = document.getElementById('step2Prog');
  step3Prog = document.getElementById('step3Prog');
  
  loadExistingData();
  updateProgressBar();
  setupEventListeners();
});

function loadExistingData() {
  chrome.storage.local.get(['userProfile', 'heirs', 'onboardingComplete'], function(data) {
    if (data.onboardingComplete) {
      window.location.href = 'dashboard.html';
      return;
    }
    
    if (data.userProfile) {
      userProfile = data.userProfile;
      document.getElementById('userName').value = userProfile.name || '';
      document.getElementById('userEmail').value = userProfile.email || '';
      document.getElementById('userEmail2').value = userProfile.email2 || '';
      document.getElementById('userPhone').value = userProfile.phone || '';
    }
    
    if (data.heirs && data.heirs.length > 0) {
      heirs = data.heirs;
    }
  });
}

function setupEventListeners() {
  // Privacy checkbox enables Get Started button
  var privacyCheckbox = document.getElementById('privacyCheckbox');
  var step0NextBtn = document.getElementById('step0Next');
  
  privacyCheckbox.addEventListener('change', function() {
    step0NextBtn.disabled = !privacyCheckbox.checked;
  });
  
  // Also allow clicking the checkbox group
  document.getElementById('privacyCheckboxGroup').addEventListener('click', function(e) {
    if (e.target !== privacyCheckbox) {
      privacyCheckbox.checked = !privacyCheckbox.checked;
      step0NextBtn.disabled = !privacyCheckbox.checked;
    }
  });
  
  // Step 0 (Welcome/Privacy)
  step0NextBtn.addEventListener('click', function() {
    goToStep(1);
  });
  
  // Step 1
  document.getElementById('step1Back').addEventListener('click', function() {
    goToStep(0);
  });
  
  document.getElementById('step1Next').addEventListener('click', function() {
    if (validateStep1()) {
      saveUserProfile();
      // Initialize heir slots when entering step 2
      if (document.querySelectorAll('.heir-card').length === 0) {
        if (heirs.length > 0) {
          renderHeirs();
        } else {
          addHeirSlot(1);
        }
      }
      goToStep(2);
    }
  });
  
  // Step 2
  document.getElementById('step2Back').addEventListener('click', function() {
    goToStep(1);
  });
  
  document.getElementById('step2Next').addEventListener('click', function() {
    if (validateStep2()) {
      saveHeirs();
      updateSummary();
      goToStep(3);
    }
  });
  
  document.getElementById('addHeirBtn').addEventListener('click', function() {
    var cards = document.querySelectorAll('.heir-card');
    if (cards.length < 3) {
      addHeirSlot(cards.length + 1);
    }
  });
  
  // Step 3
  document.getElementById('step3Back').addEventListener('click', function() {
    goToStep(2);
  });
  
  document.getElementById('step3Complete').addEventListener('click', completeOnboarding);
}

function goToStep(step) {
  currentStep = step;
  
  step0.classList.toggle('hidden', step !== 0);
  step1.classList.toggle('hidden', step !== 1);
  step2.classList.toggle('hidden', step !== 2);
  step3.classList.toggle('hidden', step !== 3);
  
  updateProgressBar();
  
  // Scroll to top
  window.scrollTo(0, 0);
}

function updateProgressBar() {
  step0Prog.className = 'progress-step' + (currentStep >= 0 ? ' active' : '') + (currentStep > 0 ? ' complete' : '');
  step1Prog.className = 'progress-step' + (currentStep >= 1 ? ' active' : '') + (currentStep > 1 ? ' complete' : '');
  step2Prog.className = 'progress-step' + (currentStep >= 2 ? ' active' : '') + (currentStep > 2 ? ' complete' : '');
  step3Prog.className = 'progress-step' + (currentStep >= 3 ? ' active' : '');
}

function validateStep1() {
  var name = document.getElementById('userName').value.trim();
  var email = document.getElementById('userEmail').value.trim();
  var email2 = document.getElementById('userEmail2').value.trim();
  var phone = document.getElementById('userPhone').value.trim();
  
  if (!name) {
    alert('Please enter your name');
    return false;
  }
  if (!email || !email.includes('@')) {
    alert('Please enter a valid email address');
    return false;
  }
  if (email2 && !email2.includes('@')) {
    alert('Please enter a valid secondary email address');
    return false;
  }
  // Phone is now optional
  
  userProfile = { name: name, email: email, email2: email2, phone: phone };
  return true;
}

function saveUserProfile() {
  chrome.runtime.sendMessage({
    type: 'SAVE_USER_PROFILE',
    profile: userProfile
  });
}

function validateStep2() {
  collectHeirsFromForm();
  
  var validHeirs = heirs.filter(function(h) {
    return h.name && h.email;
  });
  
  if (validHeirs.length === 0) {
    alert('Please add at least one heir with name and email');
    return false;
  }
  
  heirs = validHeirs;
  return true;
}

function collectHeirsFromForm() {
  heirs = [];
  var cards = document.querySelectorAll('.heir-card');
  cards.forEach(function(card, index) {
    var name = card.querySelector('.heir-name').value.trim();
    var email = card.querySelector('.heir-email').value.trim();
    var phone = card.querySelector('.heir-phone').value.trim();
    
    if (name || email) {
      heirs.push({
        id: 'heir-' + Date.now() + '-' + index,
        name: name,
        email: email,
        phone: phone,
        priority: index + 1,
        color: ['#34d399', '#fbbf24', '#6366f1'][index] || '#6366f1'
      });
    }
  });
}

function saveHeirs() {
  chrome.runtime.sendMessage({
    type: 'SAVE_HEIRS',
    heirs: heirs
  });
}

function addHeirSlot(priority) {
  var container = document.getElementById('heirsList');
  var priorityLabels = ['Primary Heir', 'Secondary Heir', 'Tertiary Heir'];
  
  var card = document.createElement('div');
  card.className = 'heir-card priority-' + priority;
  card.innerHTML = 
    '<span class="heir-priority">' + priorityLabels[priority - 1] + '</span>' +
    (priority > 1 ? '<button class="remove-heir" type="button">×</button>' : '') +
    '<div class="form-group">' +
      '<label class="form-label">Full Name</label>' +
      '<input type="text" class="form-input heir-name" placeholder="Heir\'s full name">' +
    '</div>' +
    '<div class="heir-row">' +
      '<div class="form-group">' +
        '<label class="form-label">Email</label>' +
        '<input type="email" class="form-input heir-email" placeholder="heir@example.com">' +
      '</div>' +
      '<div class="form-group">' +
        '<label class="form-label">Phone (optional)</label>' +
        '<input type="tel" class="form-input heir-phone" placeholder="+1 (555) 000-0000">' +
      '</div>' +
    '</div>';
  
  container.appendChild(card);
  
  // Add remove button listener
  var removeBtn = card.querySelector('.remove-heir');
  if (removeBtn) {
    removeBtn.addEventListener('click', function() {
      card.remove();
      updateAddButton();
      renumberHeirs();
    });
  }
  
  updateAddButton();
}

function renumberHeirs() {
  var cards = document.querySelectorAll('.heir-card');
  var priorityLabels = ['Primary Heir', 'Secondary Heir', 'Tertiary Heir'];
  
  cards.forEach(function(card, index) {
    card.className = 'heir-card priority-' + (index + 1);
    card.querySelector('.heir-priority').textContent = priorityLabels[index];
  });
}

function updateAddButton() {
  var cards = document.querySelectorAll('.heir-card');
  var btn = document.getElementById('addHeirBtn');
  btn.style.display = cards.length >= 3 ? 'none' : 'block';
}

function renderHeirs() {
  var container = document.getElementById('heirsList');
  container.innerHTML = '';
  
  heirs.forEach(function(heir, index) {
    addHeirSlot(index + 1);
    var card = container.lastElementChild;
    card.querySelector('.heir-name').value = heir.name || '';
    card.querySelector('.heir-email').value = heir.email || '';
    card.querySelector('.heir-phone').value = heir.phone || '';
  });
}

function updateSummary() {
  document.getElementById('summaryUserName').textContent = userProfile.name;
  
  var contactInfo = userProfile.email;
  if (userProfile.phone) {
    contactInfo += ' • ' + userProfile.phone;
  }
  document.getElementById('summaryUserContact').textContent = contactInfo;
  
  document.getElementById('summaryHeirsCount').textContent = heirs.length + ' Digital Heir' + (heirs.length !== 1 ? 's' : '');
  
  var heirNames = heirs.map(function(h, i) {
    var ordinal = ['1st', '2nd', '3rd'][i];
    return h.name.split(' ')[0] + ' (' + ordinal + ')';
  }).join(', ');
  document.getElementById('summaryHeirsList').textContent = heirNames || 'None added';
}

function completeOnboarding() {
  // Check if test mode should be enabled
  var testModeEnabled = document.getElementById('testModeCheckbox').checked;
  
  // Save test mode preference
  chrome.storage.local.set({ testMode: testModeEnabled }, function() {
    chrome.runtime.sendMessage({ 
      type: 'COMPLETE_ONBOARDING',
      testMode: testModeEnabled
    }, function() {
      window.location.href = 'dashboard.html';
    });
  });
}

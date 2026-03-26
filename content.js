// LifeBoat - Content Script
// Detects login events, OAuth button clicks, and tracks user activity

(function() {
  'use strict';
  
  if (window.__lifeboatLoaded) return;
  window.__lifeboatLoaded = true;

  // Only run on main frame
  if (window.self !== window.top) return;

  var domain = window.location.hostname.replace(/^www\./, '').toLowerCase();

  // Don't run on browser pages
  if (!domain || window.location.protocol === 'chrome:' || window.location.protocol === 'chrome-extension:') {
    return;
  }

  var hasReportedLogin = false;
  var extensionValid = true;
  
  // ============================================================================
  // SAFE MESSAGE SENDING (handles extension reload/invalidation)
  // ============================================================================
  
  function safeSendMessage(message) {
    if (!extensionValid) return;
    
    // Check if extension context is still valid
    // chrome.runtime.id will be undefined if context is invalidated
    if (!chrome.runtime || !chrome.runtime.id) {
      extensionValid = false;
      return;
    }
    
    try {
      chrome.runtime.sendMessage(message, function(response) {
        // Check for error in callback
        if (chrome.runtime.lastError) {
          extensionValid = false;
        }
      });
    } catch (e) {
      // Extension context is invalid
      extensionValid = false;
    }
  }
  
  // ============================================================================
  // ACTIVITY TRACKING
  // ============================================================================
  
  var lastActivityReport = 0;
  var ACTIVITY_THROTTLE = 30000; // Only report activity every 30 seconds max
  
  function reportActivity(source) {
    if (!extensionValid) return;
    
    var now = Date.now();
    if (now - lastActivityReport < ACTIVITY_THROTTLE) return;
    lastActivityReport = now;
    
    safeSendMessage({
      type: 'USER_ACTIVITY',
      source: source,
      domain: domain,
      timestamp: now
    });
  }
  
  // Track mouse clicks (throttled)
  document.addEventListener('click', function() {
    reportActivity('click');
  }, { passive: true, capture: true });
  
  // Track key presses (throttled)
  document.addEventListener('keydown', function(e) {
    // Only track actual typing, not just modifier keys
    if (!e.ctrlKey && !e.altKey && !e.metaKey && e.key && e.key.length === 1) {
      reportActivity('keypress');
    }
  }, { passive: true, capture: true });
  
  // Track scrolling (throttled)
  var scrollTimeout = null;
  document.addEventListener('scroll', function() {
    if (scrollTimeout) return;
    scrollTimeout = setTimeout(function() {
      scrollTimeout = null;
      reportActivity('scroll');
    }, 5000); // At most once per 5 seconds for scrolling
  }, { passive: true, capture: true });
  
  // Track mouse movement (very throttled - once per minute)
  var lastMouseReport = 0;
  document.addEventListener('mousemove', function() {
    var now = Date.now();
    if (now - lastMouseReport > 60000) { // Once per minute max
      lastMouseReport = now;
      reportActivity('mouse_move');
    }
  }, { passive: true, capture: true });
  
  // Report initial page load as activity
  reportActivity('page_load');

  // ============================================================================
  // LOGIN DETECTION
  // ============================================================================

  function reportLogin(source) {
    if (hasReportedLogin || !extensionValid) return;
    hasReportedLogin = true;
    
    console.log('[LifeBoat] Login detected via ' + source + ': ' + domain);
    
    safeSendMessage({
      type: 'LOGIN_DETECTED',
      domain: domain,
      timestamp: Date.now(),
      source: source
    });
  }

  function reportOAuthStarted() {
    if (!extensionValid) return;
    
    console.log('[LifeBoat] OAuth button clicked on: ' + domain);
    
    safeSendMessage({
      type: 'OAUTH_STARTED',
      domain: domain,
      timestamp: Date.now()
    });
  }

  function isLoginForm(form) {
    var hasPassword = form.querySelector('input[type="password"]');
    if (!hasPassword) return false;
    
    var hasIdentifier = form.querySelector('input[type="email"], input[type="text"], input[name*="user"], input[name*="email"]');
    return hasIdentifier !== null;
  }

  // Monitor form submissions
  document.addEventListener('submit', function(e) {
    if (e.target.tagName === 'FORM' && isLoginForm(e.target)) {
      reportLogin('form-submit');
    }
  }, true);

  // Monitor clicks for OAuth and login buttons
  document.addEventListener('click', function(e) {
    var target = e.target;
    if (!target) return;
    
    var clickable = target.closest('button, a, [role="button"], input[type="submit"]');
    if (!clickable) clickable = target;
    
    var text = (clickable.textContent || clickable.value || clickable.title || clickable.getAttribute('aria-label') || '').toLowerCase();
    var classes = (clickable.className || '').toLowerCase();
    var id = (clickable.id || '').toLowerCase();
    var href = (clickable.href || '').toLowerCase();
    
    // OAuth patterns
    var oauthPatterns = [
      'sign in with google', 'continue with google', 'login with google', 'google sign',
      'sign in with facebook', 'continue with facebook', 'login with facebook', 'facebook sign',
      'sign in with apple', 'continue with apple', 'login with apple', 'apple sign',
      'sign in with microsoft', 'continue with microsoft', 'login with microsoft', 'microsoft sign',
      'sign in with github', 'continue with github', 'login with github', 'github sign',
      'sign in with twitter', 'sign in with x',
      'sign in with discord', 'continue with discord',
      'sign in with linkedin', 'continue with linkedin',
      'sign in with amazon',
      'single sign-on', 'sso login', 'sso sign'
    ];
    
    var isOAuth = oauthPatterns.some(function(pattern) {
      return text.includes(pattern) || classes.includes(pattern.replace(/ /g, '')) || id.includes(pattern.replace(/ /g, ''));
    });
    
    var oauthClassPatterns = ['google-sign', 'google-login', 'google-btn', 'google-auth',
                              'facebook-sign', 'facebook-login', 'fb-login', 'fb-btn',
                              'apple-sign', 'apple-login', 'apple-btn',
                              'microsoft-sign', 'microsoft-login', 'ms-login',
                              'github-sign', 'github-login', 'github-btn',
                              'social-login', 'social-sign', 'oauth-btn', 'sso-btn'];
    
    if (!isOAuth) {
      isOAuth = oauthClassPatterns.some(function(pattern) {
        return classes.includes(pattern) || id.includes(pattern);
      });
    }
    
    if (!isOAuth && href) {
      var oauthUrls = ['accounts.google.com', 'facebook.com/v', 'facebook.com/dialog', 
                       'appleid.apple.com', 'github.com/login/oauth', 'login.microsoftonline.com',
                       'discord.com/oauth', 'linkedin.com/oauth'];
      isOAuth = oauthUrls.some(function(url) {
        return href.includes(url);
      });
    }
    
    if (isOAuth) {
      reportOAuthStarted();
      return;
    }
    
    // Check for regular login button
    var loginPatterns = ['log in', 'login', 'sign in', 'signin', 'submit', 'continue'];
    var isLoginButton = loginPatterns.some(function(pattern) {
      return text.includes(pattern) || classes.includes(pattern.replace(' ', '')) || id.includes(pattern.replace(' ', ''));
    });
    
    if (isLoginButton) {
      var passwordField = document.querySelector('input[type="password"]');
      if (passwordField && passwordField.value) {
        reportLogin('button-click');
      }
    }
  }, true);

  // Check for logged-in state on page load
  function checkLoggedInState() {
    var loggedInSelectors = [
      '[class*="logout"]', '[class*="signout"]', '[class*="sign-out"]',
      '[class*="log-out"]', 'a[href*="logout"]', 'a[href*="signout"]',
      '[class*="user-menu"]', '[class*="usermenu"]', '[class*="account-menu"]',
      '[class*="my-account"]', '[class*="myaccount"]',
      '[aria-label*="Sign out"]', '[aria-label*="Log out"]',
      '[title*="Sign out"]', '[title*="Log out"]'
    ];
    
    for (var i = 0; i < loggedInSelectors.length; i++) {
      try {
        if (document.querySelector(loggedInSelectors[i])) {
          return true;
        }
      } catch (e) {}
    }
    
    return false;
  }

  function isOAuthCallback() {
    var path = window.location.pathname.toLowerCase();
    var search = window.location.search.toLowerCase();
    var hash = window.location.hash.toLowerCase();
    
    return path.includes('/callback') ||
           path.includes('/oauth') ||
           path.includes('/auth/') ||
           search.includes('code=') ||
           search.includes('state=') ||
           hash.includes('access_token') ||
           hash.includes('id_token');
  }

  function init() {
    if (isOAuthCallback() && checkLoggedInState()) {
      reportLogin('oauth-callback');
    }
    
    setTimeout(function() {
      if (!hasReportedLogin && checkLoggedInState() && isOAuthCallback()) {
        reportLogin('oauth-callback-delayed');
      }
    }, 2000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

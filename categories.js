// Categories module for Account Detector
// Easy to extend - just add domains/keywords to existing categories or create new ones

const CATEGORIES = {
  finance: {
    name: 'Finance',
    icon: 'bank',
    color: '#10b981', // green
    domains: [
      // Banks
      'chase.com', 'bankofamerica.com', 'wellsfargo.com', 'citi.com', 'citibank.com',
      'usbank.com', 'pnc.com', 'capitalone.com', 'discover.com', 'ally.com',
      'marcus.com', 'schwab.com', 'fidelity.com', 'vanguard.com', 'etrade.com',
      'tdameritrade.com', 'robinhood.com', 'webull.com', 'sofi.com', 'chime.com',
      // International banks
      'hsbc.com', 'barclays.com', 'santander.com', 'ing.com', 'revolut.com',
      // Crypto
      'coinbase.com', 'binance.com', 'kraken.com', 'gemini.com', 'crypto.com',
      'ftx.com', 'kucoin.com', 'bitstamp.com', 'bitfinex.com', 'blockchain.com',
      'metamask.io', 'phantom.app', 'opensea.io', 'uniswap.org',
      // Payment services
      'paypal.com', 'venmo.com', 'zelle.com', 'cash.app', 'wise.com',
      'stripe.com', 'square.com', 'plaid.com',
      // Credit & loans
      'creditkarma.com', 'experian.com', 'equifax.com', 'transunion.com',
      'mint.com', 'ynab.com', 'personalcapital.com',
      // Trading
      'tradingview.com', 'thinkorswim.com', 'interactivebrokers.com',
      'tastytrade.com', 'tradestation.com'
    ],
    keywords: [
      'bank', 'banking', 'finance', 'invest', 'trading', 'broker', 'stock',
      'crypto', 'bitcoin', 'wallet', 'payment', 'pay', 'money', 'credit',
      'loan', 'mortgage', 'wealth', 'capital', 'fund', 'asset'
    ]
  },

  social: {
    name: 'Social',
    icon: 'users',
    color: '#8b5cf6', // purple
    domains: [
      // Major social networks
      'facebook.com', 'instagram.com', 'twitter.com', 'x.com', 'tiktok.com',
      'snapchat.com', 'pinterest.com', 'linkedin.com', 'tumblr.com',
      'reddit.com', 'quora.com', 'medium.com', 'substack.com',
      // Messaging
      'messenger.com', 'whatsapp.com', 'telegram.org', 'discord.com',
      'signal.org', 'slack.com', 'skype.com', 'zoom.us',
      // Dating
      'tinder.com', 'bumble.com', 'hinge.co', 'match.com', 'okcupid.com',
      // Forums & communities
      'threads.net', 'mastodon.social', 'bsky.app', 'clubhouse.com',
      // Video social
      'youtube.com', 'twitch.tv', 'kick.com',
      // Regional
      'weibo.com', 'vk.com', 'line.me', 'kakaotalk.com'
    ],
    keywords: [
      'social', 'chat', 'message', 'messenger', 'friend', 'follow',
      'post', 'share', 'community', 'forum', 'dating', 'meet'
    ]
  },

  subscriptions: {
    name: 'Subscriptions',
    icon: 'play',
    color: '#f59e0b', // amber
    domains: [
      // Streaming video
      'netflix.com', 'hulu.com', 'disneyplus.com', 'max.com', 'hbomax.com',
      'primevideo.com', 'amazon.com', 'peacocktv.com', 'paramountplus.com',
      'appletv.apple.com', 'crunchyroll.com', 'funimation.com', 'vrv.co',
      'britbox.com', 'acorn.tv', 'shudder.com', 'mubi.com', 'criterion.com',
      // Streaming music
      'spotify.com', 'music.apple.com', 'tidal.com', 'deezer.com',
      'pandora.com', 'soundcloud.com', 'audiomack.com', 'bandcamp.com',
      // Gaming subscriptions
      'xbox.com', 'playstation.com', 'ea.com', 'ubisoft.com',
      'epicgames.com', 'steampowered.com', 'gog.com', 'humblebundle.com',
      // News & reading
      'nytimes.com', 'washingtonpost.com', 'wsj.com', 'economist.com',
      'bloomberg.com', 'ft.com', 'theatlantic.com', 'newyorker.com',
      'wired.com', 'audible.com', 'kindle.amazon.com', 'scribd.com',
      // Fitness
      'peloton.com', 'classpass.com', 'mindbody.com', 'myfitnesspal.com',
      'strava.com', 'nike.com', 'headspace.com', 'calm.com',
      // Software subscriptions
      'adobe.com', 'canva.com', 'figma.com', 'sketch.com',
      'grammarly.com', 'lastpass.com', '1password.com', 'nordvpn.com',
      'expressvpn.com', 'dropbox.com', 'box.com', 'icloud.com',
      // Food delivery
      'doordash.com', 'ubereats.com', 'grubhub.com', 'postmates.com',
      'instacart.com', 'hellofresh.com', 'blueapron.com'
    ],
    keywords: [
      'stream', 'subscribe', 'subscription', 'premium', 'plus', 'pro',
      'watch', 'listen', 'music', 'video', 'movie', 'show', 'tv',
      'game', 'gaming', 'play', 'fitness', 'workout', 'meditation'
    ]
  },

  work: {
    name: 'Work & Productivity',
    icon: 'briefcase',
    color: '#3b82f6', // blue
    domains: [
      // Email & communication
      'gmail.com', 'mail.google.com', 'outlook.com', 'office.com',
      'mail.yahoo.com', 'protonmail.com', 'zoho.com', 'fastmail.com',
      // Productivity suites
      'docs.google.com', 'drive.google.com', 'sheets.google.com',
      'notion.so', 'airtable.com', 'coda.io', 'clickup.com',
      'monday.com', 'asana.com', 'trello.com', 'basecamp.com',
      'todoist.com', 'evernote.com', 'onenote.com', 'roamresearch.com',
      // Development
      'github.com', 'gitlab.com', 'bitbucket.org', 'stackoverflow.com',
      'vercel.com', 'netlify.com', 'heroku.com', 'aws.amazon.com',
      'cloud.google.com', 'azure.microsoft.com', 'digitalocean.com',
      'firebase.google.com', 'supabase.com', 'railway.app',
      // Design
      'figma.com', 'sketch.com', 'invisionapp.com', 'zeplin.io',
      'miro.com', 'whimsical.com', 'lucidchart.com', 'draw.io',
      // Business tools
      'salesforce.com', 'hubspot.com', 'zendesk.com', 'intercom.com',
      'mailchimp.com', 'constantcontact.com', 'hootsuite.com',
      'buffer.com', 'sproutsocial.com', 'later.com',
      // Meetings & collaboration
      'zoom.us', 'meet.google.com', 'teams.microsoft.com', 'webex.com',
      'loom.com', 'calendly.com', 'doodle.com',
      // HR & recruiting
      'workday.com', 'bamboohr.com', 'gusto.com', 'rippling.com',
      'lever.co', 'greenhouse.io', 'indeed.com', 'glassdoor.com',
      // Learning
      'coursera.org', 'udemy.com', 'skillshare.com', 'linkedin.com',
      'pluralsight.com', 'codecademy.com', 'freecodecamp.org',
      // Cloud storage
      'dropbox.com', 'box.com', 'onedrive.com', 'mega.nz'
    ],
    keywords: [
      'work', 'office', 'business', 'enterprise', 'team', 'project',
      'task', 'manage', 'collaborate', 'productivity', 'document',
      'cloud', 'drive', 'mail', 'email', 'calendar', 'meeting',
      'code', 'develop', 'deploy', 'host', 'analytics', 'crm'
    ]
  },

  other: {
    name: 'Other',
    icon: 'grid',
    color: '#6b7280', // gray
    domains: [],
    keywords: []
  }
};

// ============================================================================
// KNOWN SUBSCRIPTION SERVICES WITH PRICING
// ============================================================================

const SUBSCRIPTION_DATABASE = {
  // Streaming Video
  'netflix.com': {
    name: 'Netflix',
    category: 'Streaming',
    icon: '🎬',
    plans: [
      { name: 'Standard with Ads', price: 6.99 },
      { name: 'Standard', price: 15.49 },
      { name: 'Premium', price: 22.99 }
    ],
    defaultPlan: 1
  },
  'hulu.com': {
    name: 'Hulu',
    category: 'Streaming',
    icon: '📺',
    plans: [
      { name: 'With Ads', price: 7.99 },
      { name: 'No Ads', price: 17.99 },
      { name: '+ Live TV', price: 76.99 }
    ],
    defaultPlan: 0
  },
  'disneyplus.com': {
    name: 'Disney+',
    category: 'Streaming',
    icon: '🏰',
    plans: [
      { name: 'Basic (Ads)', price: 7.99 },
      { name: 'Premium', price: 13.99 },
      { name: 'Bundle (Duo)', price: 9.99 }
    ],
    defaultPlan: 1
  },
  'max.com': {
    name: 'Max (HBO)',
    category: 'Streaming',
    icon: '🎭',
    plans: [
      { name: 'With Ads', price: 9.99 },
      { name: 'Ad-Free', price: 15.99 },
      { name: 'Ultimate', price: 19.99 }
    ],
    defaultPlan: 1
  },
  'primevideo.com': {
    name: 'Prime Video',
    category: 'Streaming',
    icon: '📦',
    plans: [
      { name: 'With Prime', price: 14.99 },
      { name: 'Video Only', price: 8.99 }
    ],
    defaultPlan: 0
  },
  'amazon.com': {
    name: 'Amazon Prime',
    category: 'Shopping',
    icon: '📦',
    plans: [
      { name: 'Monthly', price: 14.99 },
      { name: 'Annual', price: 12.49 },
      { name: 'Student', price: 7.49 }
    ],
    defaultPlan: 0
  },
  'peacocktv.com': {
    name: 'Peacock',
    category: 'Streaming',
    icon: '🦚',
    plans: [
      { name: 'Premium', price: 5.99 },
      { name: 'Premium Plus', price: 11.99 }
    ],
    defaultPlan: 0
  },
  'paramountplus.com': {
    name: 'Paramount+',
    category: 'Streaming',
    icon: '⭐',
    plans: [
      { name: 'Essential', price: 5.99 },
      { name: 'With Showtime', price: 11.99 }
    ],
    defaultPlan: 0
  },
  'crunchyroll.com': {
    name: 'Crunchyroll',
    category: 'Streaming',
    icon: '🍥',
    plans: [
      { name: 'Fan', price: 7.99 },
      { name: 'Mega Fan', price: 9.99 },
      { name: 'Ultimate Fan', price: 14.99 }
    ],
    defaultPlan: 0
  },
  'appletv.apple.com': {
    name: 'Apple TV+',
    category: 'Streaming',
    icon: '🍎',
    plans: [
      { name: 'Monthly', price: 9.99 },
      { name: 'Apple One Individual', price: 19.95 },
      { name: 'Apple One Family', price: 25.95 }
    ],
    defaultPlan: 0
  },

  // Music Streaming
  'spotify.com': {
    name: 'Spotify',
    category: 'Music',
    icon: '🎵',
    plans: [
      { name: 'Individual', price: 11.99 },
      { name: 'Duo', price: 16.99 },
      { name: 'Family', price: 19.99 },
      { name: 'Student', price: 5.99 }
    ],
    defaultPlan: 0
  },
  'music.apple.com': {
    name: 'Apple Music',
    category: 'Music',
    icon: '🎵',
    plans: [
      { name: 'Individual', price: 10.99 },
      { name: 'Family', price: 16.99 },
      { name: 'Student', price: 5.99 }
    ],
    defaultPlan: 0
  },
  'tidal.com': {
    name: 'Tidal',
    category: 'Music',
    icon: '🌊',
    plans: [
      { name: 'HiFi', price: 10.99 },
      { name: 'HiFi Plus', price: 19.99 },
      { name: 'Family', price: 16.99 }
    ],
    defaultPlan: 0
  },
  'youtube.com': {
    name: 'YouTube Premium',
    category: 'Streaming',
    icon: '▶️',
    plans: [
      { name: 'Individual', price: 13.99 },
      { name: 'Family', price: 22.99 },
      { name: 'Student', price: 7.99 }
    ],
    defaultPlan: 0
  },

  // Cloud Storage
  'dropbox.com': {
    name: 'Dropbox',
    category: 'Cloud Storage',
    icon: '📁',
    plans: [
      { name: 'Plus', price: 11.99 },
      { name: 'Professional', price: 19.99 },
      { name: 'Family', price: 19.99 }
    ],
    defaultPlan: 0
  },
  'icloud.com': {
    name: 'iCloud+',
    category: 'Cloud Storage',
    icon: '☁️',
    plans: [
      { name: '50GB', price: 0.99 },
      { name: '200GB', price: 2.99 },
      { name: '2TB', price: 10.99 }
    ],
    defaultPlan: 1
  },
  'drive.google.com': {
    name: 'Google One',
    category: 'Cloud Storage',
    icon: '🔵',
    plans: [
      { name: '100GB', price: 1.99 },
      { name: '200GB', price: 2.99 },
      { name: '2TB', price: 9.99 }
    ],
    defaultPlan: 0
  },

  // Software & Productivity
  'adobe.com': {
    name: 'Adobe Creative Cloud',
    category: 'Software',
    icon: '🎨',
    plans: [
      { name: 'Photography', price: 9.99 },
      { name: 'Single App', price: 22.99 },
      { name: 'All Apps', price: 59.99 }
    ],
    defaultPlan: 2
  },
  'canva.com': {
    name: 'Canva',
    category: 'Software',
    icon: '🖼️',
    plans: [
      { name: 'Pro', price: 14.99 },
      { name: 'Teams', price: 29.99 }
    ],
    defaultPlan: 0
  },
  'figma.com': {
    name: 'Figma',
    category: 'Software',
    icon: '✏️',
    plans: [
      { name: 'Professional', price: 15.00 },
      { name: 'Organization', price: 45.00 }
    ],
    defaultPlan: 0
  },
  'notion.so': {
    name: 'Notion',
    category: 'Software',
    icon: '📝',
    plans: [
      { name: 'Plus', price: 10.00 },
      { name: 'Business', price: 18.00 }
    ],
    defaultPlan: 0
  },
  'grammarly.com': {
    name: 'Grammarly',
    category: 'Software',
    icon: '✍️',
    plans: [
      { name: 'Premium', price: 12.00 },
      { name: 'Business', price: 15.00 }
    ],
    defaultPlan: 0
  },
  'chatgpt.com': {
    name: 'ChatGPT Plus',
    category: 'AI',
    icon: '🤖',
    plans: [
      { name: 'Plus', price: 20.00 },
      { name: 'Pro', price: 200.00 }
    ],
    defaultPlan: 0
  },
  'openai.com': {
    name: 'ChatGPT Plus',
    category: 'AI',
    icon: '🤖',
    plans: [
      { name: 'Plus', price: 20.00 },
      { name: 'Pro', price: 200.00 }
    ],
    defaultPlan: 0
  },
  'claude.ai': {
    name: 'Claude Pro',
    category: 'AI',
    icon: '🧠',
    plans: [
      { name: 'Pro', price: 20.00 },
      { name: 'Team', price: 30.00 }
    ],
    defaultPlan: 0
  },
  'midjourney.com': {
    name: 'Midjourney',
    category: 'AI',
    icon: '🎨',
    plans: [
      { name: 'Basic', price: 10.00 },
      { name: 'Standard', price: 30.00 },
      { name: 'Pro', price: 60.00 }
    ],
    defaultPlan: 1
  },

  // VPN & Security
  'nordvpn.com': {
    name: 'NordVPN',
    category: 'Security',
    icon: '🔐',
    plans: [
      { name: 'Standard', price: 12.99 },
      { name: 'Plus', price: 13.99 },
      { name: 'Complete', price: 14.99 }
    ],
    defaultPlan: 0
  },
  'expressvpn.com': {
    name: 'ExpressVPN',
    category: 'Security',
    icon: '🛡️',
    plans: [
      { name: 'Monthly', price: 12.95 }
    ],
    defaultPlan: 0
  },
  '1password.com': {
    name: '1Password',
    category: 'Security',
    icon: '🔑',
    plans: [
      { name: 'Individual', price: 2.99 },
      { name: 'Family', price: 4.99 }
    ],
    defaultPlan: 0
  },
  'lastpass.com': {
    name: 'LastPass',
    category: 'Security',
    icon: '🔒',
    plans: [
      { name: 'Premium', price: 3.00 },
      { name: 'Family', price: 4.00 }
    ],
    defaultPlan: 0
  },

  // Fitness & Health
  'peloton.com': {
    name: 'Peloton',
    category: 'Fitness',
    icon: '🚴',
    plans: [
      { name: 'App', price: 12.99 },
      { name: 'All-Access', price: 44.00 }
    ],
    defaultPlan: 0
  },
  'strava.com': {
    name: 'Strava',
    category: 'Fitness',
    icon: '🏃',
    plans: [
      { name: 'Subscription', price: 11.99 }
    ],
    defaultPlan: 0
  },
  'headspace.com': {
    name: 'Headspace',
    category: 'Wellness',
    icon: '🧘',
    plans: [
      { name: 'Monthly', price: 12.99 },
      { name: 'Family', price: 19.99 }
    ],
    defaultPlan: 0
  },
  'calm.com': {
    name: 'Calm',
    category: 'Wellness',
    icon: '😌',
    plans: [
      { name: 'Premium', price: 14.99 },
      { name: 'Family', price: 24.99 }
    ],
    defaultPlan: 0
  },
  'myfitnesspal.com': {
    name: 'MyFitnessPal',
    category: 'Fitness',
    icon: '🍎',
    plans: [
      { name: 'Premium', price: 19.99 }
    ],
    defaultPlan: 0
  },

  // Gaming
  'xbox.com': {
    name: 'Xbox Game Pass',
    category: 'Gaming',
    icon: '🎮',
    plans: [
      { name: 'Core', price: 9.99 },
      { name: 'Standard', price: 14.99 },
      { name: 'Ultimate', price: 19.99 }
    ],
    defaultPlan: 2
  },
  'playstation.com': {
    name: 'PlayStation Plus',
    category: 'Gaming',
    icon: '🎮',
    plans: [
      { name: 'Essential', price: 9.99 },
      { name: 'Extra', price: 14.99 },
      { name: 'Premium', price: 17.99 }
    ],
    defaultPlan: 0
  },
  'ea.com': {
    name: 'EA Play',
    category: 'Gaming',
    icon: '⚽',
    plans: [
      { name: 'Standard', price: 4.99 },
      { name: 'Pro', price: 16.99 }
    ],
    defaultPlan: 0
  },

  // News & Reading
  'nytimes.com': {
    name: 'New York Times',
    category: 'News',
    icon: '📰',
    plans: [
      { name: 'Basic', price: 4.00 },
      { name: 'All Access', price: 25.00 }
    ],
    defaultPlan: 0
  },
  'washingtonpost.com': {
    name: 'Washington Post',
    category: 'News',
    icon: '📰',
    plans: [
      { name: 'Digital', price: 10.00 }
    ],
    defaultPlan: 0
  },
  'wsj.com': {
    name: 'Wall Street Journal',
    category: 'News',
    icon: '📈',
    plans: [
      { name: 'Digital', price: 38.99 }
    ],
    defaultPlan: 0
  },
  'audible.com': {
    name: 'Audible',
    category: 'Reading',
    icon: '🎧',
    plans: [
      { name: 'Plus', price: 7.95 },
      { name: 'Premium Plus', price: 14.95 }
    ],
    defaultPlan: 1
  },
  'kindle.amazon.com': {
    name: 'Kindle Unlimited',
    category: 'Reading',
    icon: '📚',
    plans: [
      { name: 'Unlimited', price: 11.99 }
    ],
    defaultPlan: 0
  },
  'medium.com': {
    name: 'Medium',
    category: 'Reading',
    icon: '📖',
    plans: [
      { name: 'Member', price: 5.00 }
    ],
    defaultPlan: 0
  },

  // Food & Delivery
  'doordash.com': {
    name: 'DashPass',
    category: 'Food Delivery',
    icon: '🍔',
    plans: [
      { name: 'DashPass', price: 9.99 }
    ],
    defaultPlan: 0
  },
  'ubereats.com': {
    name: 'Uber One',
    category: 'Food Delivery',
    icon: '🚗',
    plans: [
      { name: 'Uber One', price: 9.99 }
    ],
    defaultPlan: 0
  },
  'instacart.com': {
    name: 'Instacart+',
    category: 'Food Delivery',
    icon: '🛒',
    plans: [
      { name: 'Instacart+', price: 9.99 }
    ],
    defaultPlan: 0
  },
  'hellofresh.com': {
    name: 'HelloFresh',
    category: 'Meal Kit',
    icon: '🥗',
    plans: [
      { name: '2 People', price: 60.00 },
      { name: '4 People', price: 100.00 }
    ],
    defaultPlan: 0
  },

  // Communication
  'zoom.us': {
    name: 'Zoom',
    category: 'Communication',
    icon: '📹',
    plans: [
      { name: 'Pro', price: 15.99 },
      { name: 'Business', price: 21.99 }
    ],
    defaultPlan: 0
  },
  'slack.com': {
    name: 'Slack',
    category: 'Communication',
    icon: '💬',
    plans: [
      { name: 'Pro', price: 8.75 },
      { name: 'Business+', price: 15.00 }
    ],
    defaultPlan: 0
  },
  'discord.com': {
    name: 'Discord Nitro',
    category: 'Communication',
    icon: '🎮',
    plans: [
      { name: 'Nitro Basic', price: 2.99 },
      { name: 'Nitro', price: 9.99 }
    ],
    defaultPlan: 1
  },

  // Dating
  'tinder.com': {
    name: 'Tinder',
    category: 'Dating',
    icon: '🔥',
    plans: [
      { name: 'Plus', price: 9.99 },
      { name: 'Gold', price: 24.99 },
      { name: 'Platinum', price: 34.99 }
    ],
    defaultPlan: 1
  },
  'bumble.com': {
    name: 'Bumble',
    category: 'Dating',
    icon: '🐝',
    plans: [
      { name: 'Boost', price: 14.99 },
      { name: 'Premium', price: 29.99 }
    ],
    defaultPlan: 0
  },
  'hinge.co': {
    name: 'Hinge',
    category: 'Dating',
    icon: '💕',
    plans: [
      { name: 'Preferred', price: 29.99 },
      { name: 'HingeX', price: 49.99 }
    ],
    defaultPlan: 0
  },

  // Learning
  'coursera.org': {
    name: 'Coursera Plus',
    category: 'Learning',
    icon: '🎓',
    plans: [
      { name: 'Plus Monthly', price: 59.00 }
    ],
    defaultPlan: 0
  },
  'skillshare.com': {
    name: 'Skillshare',
    category: 'Learning',
    icon: '🎨',
    plans: [
      { name: 'Premium', price: 13.99 }
    ],
    defaultPlan: 0
  },
  'masterclass.com': {
    name: 'MasterClass',
    category: 'Learning',
    icon: '🌟',
    plans: [
      { name: 'Individual', price: 10.00 },
      { name: 'Duo', price: 15.00 },
      { name: 'Family', price: 20.00 }
    ],
    defaultPlan: 0
  },
  'duolingo.com': {
    name: 'Duolingo Super',
    category: 'Learning',
    icon: '🦉',
    plans: [
      { name: 'Super', price: 12.99 },
      { name: 'Family', price: 19.99 }
    ],
    defaultPlan: 0
  },

  // Developer Tools
  'github.com': {
    name: 'GitHub',
    category: 'Developer',
    icon: '🐙',
    plans: [
      { name: 'Pro', price: 4.00 },
      { name: 'Team', price: 4.00 },
      { name: 'Enterprise', price: 21.00 }
    ],
    defaultPlan: 0
  },
  'vercel.com': {
    name: 'Vercel',
    category: 'Developer',
    icon: '▲',
    plans: [
      { name: 'Pro', price: 20.00 },
      { name: 'Enterprise', price: 0 }
    ],
    defaultPlan: 0
  }
};

/**
 * Check if a domain is a known subscription service
 */
function isKnownSubscription(domain) {
  const normalized = domain.toLowerCase().replace('www.', '');
  return SUBSCRIPTION_DATABASE[normalized] || null;
}

/**
 * Get subscription info for a domain
 */
function getSubscriptionInfo(domain) {
  const normalized = domain.toLowerCase().replace('www.', '');
  return SUBSCRIPTION_DATABASE[normalized] || null;
}

/**
 * Get all subscription categories
 */
function getSubscriptionCategories() {
  const categories = new Set();
  Object.values(SUBSCRIPTION_DATABASE).forEach(sub => {
    categories.add(sub.category);
  });
  return Array.from(categories).sort();
}

// Category priority order (first match wins)
const CATEGORY_PRIORITY = ['finance', 'work', 'subscriptions', 'social', 'other'];

/**
 * Categorize a domain based on exact match or keyword analysis
 * @param {string} domain - The domain to categorize
 * @returns {string} - Category key (finance, social, subscriptions, work, other)
 */
function categorize(domain) {
  const normalizedDomain = domain.toLowerCase().trim();
  
  // First: Check for exact domain match
  for (const categoryKey of CATEGORY_PRIORITY) {
    if (categoryKey === 'other') continue;
    
    const category = CATEGORIES[categoryKey];
    if (category.domains.some(d => {
      // Match exact or subdomain
      return normalizedDomain === d || 
             normalizedDomain.endsWith('.' + d) ||
             normalizedDomain.includes(d.replace('.com', '').replace('.org', '').replace('.io', ''));
    })) {
      return categoryKey;
    }
  }
  
  // Second: Check for keyword match in domain
  for (const categoryKey of CATEGORY_PRIORITY) {
    if (categoryKey === 'other') continue;
    
    const category = CATEGORIES[categoryKey];
    if (category.keywords.some(keyword => normalizedDomain.includes(keyword))) {
      return categoryKey;
    }
  }
  
  // Default to other
  return 'other';
}

/**
 * Get category metadata
 * @param {string} categoryKey - Category key
 * @returns {object} - Category metadata (name, icon, color)
 */
function getCategoryInfo(categoryKey) {
  return CATEGORIES[categoryKey] || CATEGORIES.other;
}

/**
 * Get all category keys
 * @returns {string[]} - Array of category keys
 */
function getAllCategories() {
  return CATEGORY_PRIORITY;
}

/**
 * Add a new domain to a category (for runtime customization)
 * @param {string} categoryKey - Category to add to
 * @param {string} domain - Domain to add
 */
function addDomainToCategory(categoryKey, domain) {
  if (CATEGORIES[categoryKey]) {
    CATEGORIES[categoryKey].domains.push(domain.toLowerCase());
  }
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CATEGORIES, SUBSCRIPTION_DATABASE, categorize, getCategoryInfo, getAllCategories, addDomainToCategory, isKnownSubscription, getSubscriptionInfo };
}

# 🚤 LifeBoat

**Your digital estate planning companion.**

LifeBoat is a Chrome extension that helps ensure your online accounts and final wishes reach your loved ones if something happens to you.

![Version](https://img.shields.io/badge/version-4.0--beta-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Chrome](https://img.shields.io/badge/platform-Chrome-yellow)

---

## 🎯 The Problem

We all have dozens of online accounts — banking, social media, subscriptions, crypto wallets. But what happens to them if you're suddenly gone? Your family is left guessing what accounts exist, how to access them, and what your wishes were.

## 💡 The Solution

LifeBoat automatically detects your accounts as you browse, lets you designate digital heirs, and ensures your instructions reach them if you become inactive.

---

## ✨ Features

- **🔍 Automatic Account Detection** — Detects logins as you browse, no manual entry needed
- **👥 Digital Heirs** — Designate up to 3 heirs with priority ordering
- **⏰ Inactivity Monitoring** — Configurable check-in system before contacting heirs
- **💳 Subscription Tracking** — Track recurring payments so heirs know what to cancel
- **🔐 Wallet Integration** — Detects Web3 wallet connections (MetaMask, etc.)
- **📝 Custom Instructions** — Add notes and transfer instructions per account
- **📤 Data Export** — Export everything as JSON anytime
- **🧪 Test Mode** — Safely test the escalation flow without real notifications

---

## 🔒 Privacy First

- **100% Local Storage** — All your data stays in your browser
- **No Tracking** — We don't track your browsing or sell your data
- **No Passwords Stored** — We only store domain names, never credentials
- **Open Source** — Audit the code yourself

---

## 📦 Installation

### From Source (Developer Mode)

1. Clone this repository:
   ```bash
   git clone https://github.com/myst0509/LifeBoat.git
   ```

2. Open Chrome and go to `chrome://extensions/`

3. Enable **Developer mode** (toggle in top right)

4. Click **Load unpacked** and select the `lifeboat-extension` folder

5. Click the LifeBoat icon in your toolbar to start setup

---

## 🚀 How It Works

```
Day 0-3     You browse normally, LifeBoat tracks activity silently
Day 3       No activity detected → We email/text YOU to check in
Day 6       Still no response → We contact your heirs to verify
Day 12      Final warning sent to you
Day 14      Transfer instructions sent to your heirs
```

All thresholds are customizable in settings.

---

## 🛠️ Tech Stack

- **Extension**: Vanilla JavaScript, Chrome Extension Manifest V3
- **Backend**: Node.js, Express (optional, for notifications)
- **Storage**: Chrome Storage API (local)
- **Notifications**: SendGrid (email), Twilio (SMS/calls)

---

## 📁 Project Structure

```
lifeboat-extension/
├── manifest.json        # Extension configuration
├── background.js        # Service worker for detection
├── content.js           # Page injection for form detection
├── dashboard.html/js    # Main management interface
├── onboarding.html/js   # Setup wizard
├── popup.html/js        # Quick status popup
├── heir-portal.html/js  # Portal for heirs to view instructions
├── categories.js        # Account categorization logic
└── icons/               # Extension icons
```

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📋 Roadmap

- [ ] Chrome Web Store publication
- [ ] Firefox extension port
- [ ] Cloud backup (optional, encrypted)
- [ ] Mobile app for check-ins
- [ ] Legal document templates
- [ ] Multi-language support

---

## ⚠️ Disclaimer

LifeBoat is a tool to help organize and communicate your digital estate wishes. It is **not** a legal document and does not replace a proper will or estate plan. Please consult with a legal professional for official estate planning.

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 💬 Feedback

Found a bug? Have a feature request? 

- Open an [issue](https://github.com/myst0509/LifeBoat/issues)
- Use the in-app feedback button (💬)

---

<p align="center">
  <b>Because your digital life matters.</b>
</p>

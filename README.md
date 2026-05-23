# X Cleaner 🧹

**Bulk delete your X (Twitter) tweets and retweets by date range with zero interaction.**

A powerful Chrome extension that automates mass deletion of tweets and retweets. Perfect for cleaning up old content, managing your digital footprint, or resetting your timeline.

---

## ✨ Features

- **Dual-Mode Deletion**: Delete tweets, retweets, or both simultaneously
- **Date Range Filtering**: Target specific time periods for deletion
- **Ghost Retweet Handling**: Automatically handles X's caching glitches for retweets
- **Author Validation**: Only deletes YOUR tweets (never other people's)
- **Universal Page Support**: Works on profile pages and `/with_replies` pages
- **Anti-Bot Protection**: Built-in delays prevent rate limiting and detection
- **Live Progress Tracking**: Real-time counters for deleted, skipped, and scanned items
- **Modern UI**: Premium design with smooth animations and visual feedback

---

## 🚀 Installation

1. **Clone or download** this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer Mode** (toggle in top-right)
4. Click **Load unpacked** and select the `x-cleaner` folder
5. The extension icon appears in your Chrome toolbar

---

## 📖 How to Use

### Quick Start

1. **Go to your X profile** (e.g., `https://x.com/yourUsername` or `/with_replies`)
2. **Open the extension popup** by clicking the X Cleaner icon
3. **Select options:**
   - ✅ Normal Tweets (to delete your tweets)
   - ✅ Retweets (to undo your retweets)
   - Adjust speed slider (1-5, higher = faster)
4. **Set date range** (From/To dates)
5. **Click "▶ START CLEANING"** and keep the extension popup open
6. **Wait** for the process to complete (progress shown in popup)

### Important Notes

- **Stay on the profile page** while deletion runs
- **Keep extension popup open** (deletes while visible)
- **Deletions are permanent** - no undo!
- Works best with a stable internet connection
- Respects X's rate limiting (built-in delays)

---

## 🛡️ Safety Features

✅ **Author Validation**: Only deletes tweets you authored  
✅ **Ghost Retweet Handling**: Handles X's caching inconsistencies  
✅ **Anti-Bot Delays**: 2.5-4.5 second delays between operations  
✅ **Date Range Protection**: Won't delete outside your specified dates  
✅ **Error Handling**: Graceful failures with status messages  

---

## 🔧 Technical Details

### Architecture
- **Manifest v3**: Modern Chrome extension standards
- **Content Script**: Runs DOM automation on X.com pages
- **Message Passing**: Secure popup ↔ content script communication
- **One-Tweet-Per-Loop**: Prevents DOM mutation crashes

### Key Files
- `manifest.json` - Extension configuration
- `popup.html` - UI template with premium styling
- `popup.js` - Event handling and message coordination
- `content.js` - DOM automation and deletion logic

### Anti-Bot Constraints
- **Delay Between Operations**: randomDelay(2500, 4500ms)
- **Scroll Wait**: 3500ms per infinite scroll cycle
- **Ghost Retweet Sync**: 2000ms X backend synchronization
- **Max Scroll Cycles**: 4 consecutive empty scrolls before stopping

---

## 🤝 Contributing

Contributions welcome! To contribute:

1. **Fork** this repository
2. **Create a branch** for your feature (`git checkout -b feature/AmazingFeature`)
3. **Make your changes** with clear commit messages
4. **Push to your fork** (`git push origin feature/AmazingFeature`)
5. **Open a Pull Request** describing your changes

### Ideas for Contributions
- Language translations
- Additional filtering options (by keyword, likes, replies)
- Export deletion logs
- Undo/recovery features
- Support for other platforms

---

## ⚠️ Disclaimer

- **Use at your own risk** - deletions are permanent
- **Not affiliated with X/Twitter** - unofficial extension
- **Respect X's Terms of Service** - use responsibly
- **No guarantees** - X may change their DOM/API at any time
- **Your data** - this extension runs only locally, never stores your data

---

## 📝 License

MIT License - See [LICENSE](LICENSE) file for details

---

## 🐛 Issues & Bugs

Found a bug? Submit an issue on GitHub with:
- Steps to reproduce
- Expected vs actual behavior
- Screenshots/logs if relevant
- Your browser/OS version

---

## 💡 FAQ

**Q: Is this safe?**  
A: Yes, it only runs on X.com and only performs actions you explicitly request. No data is sent anywhere.

**Q: Will X ban me?**  
A: Unlikely. It uses normal browser interactions (clicks), not API abuse. Use reasonable delays between runs.

**Q: Can I delete other people's tweets?**  
A: No - author validation prevents this. The script only deletes tweets you authored.

**Q: What if it crashes?**  
A: Stop the process and refresh the page. Your tweets are safe - the script only deletes successfully processed items.

**Q: Can I use this on mobile?**  
A: Only on Android via Kiwi Browser or Yandex Browser (Chrome extensions). Not on iOS (Apple restrictions).

---

## 🙏 Credits

Built with ❤️ for X users who want control over their digital presence.

---

**Happy cleaning! 🧹**

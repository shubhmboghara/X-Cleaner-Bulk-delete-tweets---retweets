# Contributing to X Cleaner

Thank you for your interest in contributing! We welcome all contributions - bug fixes, features, docs, and more.

---

## 🚀 Getting Started

1. **Fork** the repository on GitHub
2. **Clone** your fork locally:
   ```bash
   git clone https://github.com/YOUR-USERNAME/x-cleaner.git
   cd x-cleaner
   ```
3. **Create a branch** for your changes:
   ```bash
   git checkout -b feature/your-feature-name
   ```

---

## 📝 Development Workflow

### Loading the Extension During Development

1. Open `chrome://extensions/`
2. Enable **Developer Mode** (top-right toggle)
3. Click **Load unpacked** and select your `x-cleaner` folder
4. Changes to `.js` and `.html` files take effect after reloading the extension

### Testing Your Changes

1. Go to `https://x.com/yourUsername`
2. Click the X Cleaner icon
3. Test the specific feature you changed
4. Check browser console (F12) for errors
5. Verify UI renders correctly

---

## 🐛 Reporting Bugs

Found a bug? Please submit an issue with:

- **Title**: Clear, descriptive summary
- **Description**: What happened vs expected behavior
- **Steps to Reproduce**: Exact steps to recreate
- **Screenshots**: If relevant
- **Environment**: Browser version, OS, X.com page type
- **Logs**: Console errors (F12 → Console tab)

---

## ✨ Suggesting Features

Have an idea? Open an issue with:

- **Title**: Feature summary
- **Use Case**: Why this feature is needed
- **Proposed Solution**: How it should work
- **Alternatives**: Other ways to solve it

---

## 💻 Code Style

### JavaScript
- Use `async/await` for asynchronous operations
- Use arrow functions `() => {}`
- Clear variable names: `const myHandle` not `const mh`
- Add comments for complex logic
- Test in console before submitting

### HTML/CSS
- Use semantic HTML5 elements
- Use CSS variables (--accent, --surface, etc.)
- Keep mobile-friendly responsive design
- Test on 360px width (popup size)

---

## 🔑 Key Files to Know

- **manifest.json** - Extension metadata, permissions, host patterns
- **content.js** - Main deletion logic, DOM automation (most critical)
- **popup.js** - UI event handling, message passing
- **popup.html** - Extension UI template and styling

### Important: DOM Selectors
- Tweets: `article[data-testid="tweet"]`
- Delete button: `[data-testid="caret"]`
- Retweet button: `[data-testid="unretweet"]` / `[data-testid="retweet"]`
- Author handle: Look for `a[role="link"][href^="/"]`

---

## ⚠️ Critical Rules

1. **Never remove the random delays** (2500-4500ms) - they prevent bot detection
2. **Always validate authors** - never delete other people's tweets
3. **Preserve one-tweet-per-loop** - prevents DOM crashes
4. **Test thoroughly** - broken updates affect all users
5. **Respect X's ToS** - don't implement features that abuse their API

---

## 📤 Submitting a Pull Request

1. **Commit your changes** with clear messages:
   ```bash
   git commit -m "feat: add author validation"
   git commit -m "fix: handle ghost retweets better"
   ```

2. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

3. **Open a Pull Request** on GitHub with:
   - Clear title describing the change
   - Description of what changed and why
   - Any related issues (e.g., "Fixes #42")
   - Screenshots if UI changes

4. **Respond to review feedback** - we may suggest improvements

---

## 🎯 Contribution Ideas

- **Easy**: Improve README, add FAQ, fix typos
- **Medium**: Add new filtering options, improve UI, add error handling
- **Hard**: Add undo functionality, support other platforms, optimize performance

---

## 📞 Questions?

- Check existing issues and PRs for answers
- Open a discussion issue for general questions
- Comment on relevant issues with context

---

**Thank you for contributing! 🙏**

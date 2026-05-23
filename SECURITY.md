# Security Policy

## Reporting Security Vulnerabilities

If you discover a security vulnerability in X Cleaner, **do not open a public issue**. Instead:

1. **Email the maintainers** with details
2. Include:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if available)

Please allow reasonable time for a response and fix before public disclosure.

---

## Security Considerations

### What This Extension Does (Safe)
✅ Runs locally in your browser only  
✅ Uses normal browser clicks (no API abuse)  
✅ Never stores your data  
✅ Never sends data to external servers  
✅ Only runs on x.com/twitter.com  
✅ Respects X's rate limiting  

### What This Extension Does NOT Do (Safe)
❌ Never stores passwords or credentials  
❌ Never modifies other users' tweets  
❌ Never collects analytics or usage data  
❌ Never communicates with external services  
❌ Never persists data across sessions  

---

## Permissions Explained

- **activeTab**: Required to inject script on x.com
- **scripting**: Required to execute deletion logic
- **runtime messaging**: Required for popup ↔ content script communication

We request only the minimum permissions needed.

---

## Best Practices for Users

1. **Keep Chrome updated** - Security patches are critical
2. **Only load from official sources** - Use the official GitHub repo
3. **Review the code** - This is open source, anyone can audit it
4. **Use reasonable delays** - Don't hammer X's servers
5. **Test on a small batch first** - Before bulk deletion

---

## Supported Versions

| Version | Status |
|---------|--------|
| 1.0.0+  | Actively maintained |
| < 1.0.0 | No longer supported |

---

## Dependency Security

This extension has **zero external dependencies**. All code is:
- Self-contained
- Auditable
- Free of npm vulnerabilities

---

**Report security issues responsibly. Thank you! 🛡️**

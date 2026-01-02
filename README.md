# 📊 Daily Work Status Reporter

An intelligent, fully automated system that tracks your daily work activities and sends professional status update emails to your manager without manual input.

## 🎯 What Does It Do?

This system runs quietly in the background on your local machine and:

- **Tracks your work activities** - monitors active applications and window titles
- **Captures Git activity** - analyzes commits, branches, and code changes
- **Generates intelligent summaries** - understands what you worked on and creates professional updates
- **Sends automated emails** - delivers clean, concise status reports to your manager daily

**No manual input required.** Just start it and let it work.

## ✨ Key Features

### 1. **Smart Activity Tracking**
- Monitors active applications (VS Code, Chrome, Terminal, etc.)
- Tracks window titles to understand context
- Respects work hours (configurable)
- Filters out non-work apps (Spotify, YouTube, etc.)
- **No keystroke logging** - only high-level app/window data

### 2. **Git Intelligence**
- Tracks commits across multiple repositories
- Monitors branches and files changed
- Extracts meaningful task descriptions from commit messages
- Identifies work in progress vs. completed

### 3. **Professional Summaries**
- Groups related activities intelligently
- Removes noise and duplicates
- Generates human-sounding updates (not robotic)
- Optional AI enhancement with OpenAI GPT-4
- Detects blockers and context switches

### 4. **Automated Email Delivery**
- Sends via Gmail or Outlook SMTP
- Scheduled for weekdays only
- Skips if no meaningful work detected
- Beautiful HTML email formatting
- Configurable send time

### 5. **Privacy-First Design**
- All processing happens locally
- No keystroke or screen content logging
- Screenshots (optional) are analyzed and deleted immediately
- No cloud dependencies
- Open source - audit the code yourself

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **macOS** or **Windows**
- A Gmail account (or Outlook) with App Password enabled

### Installation

```bash
# 1. Clone or download this repository
cd daily-status-bot

# 2. Install dependencies
npm install

# 3. Set up configuration
cp .env.example .env
nano .env  # Edit with your settings

# 4. Build the project
npm run build

# 5. Test email configuration
npm run test-email

# 6. Start the system
npm start
```

## ⚙️ Configuration

Edit the `.env` file to customize the system:

### Email Settings

```bash
EMAIL_SERVICE=gmail
EMAIL_USER=your.email@gmail.com
EMAIL_PASSWORD=your_app_password_here
MANAGER_EMAIL=manager@company.com
MANAGER_NAME=Manager Name
YOUR_NAME=Prem Prasad
```

**Important:** Use an [App Password](https://support.google.com/accounts/answer/185833), not your regular password.

### Schedule

```bash
SEND_TIME_HOUR=19        # 7 PM
SEND_TIME_MINUTE=30      # 7:30 PM
TIMEZONE=America/New_York
```

### Tracking

```bash
ACTIVITY_CHECK_INTERVAL_MS=60000     # Check every minute
WORK_START_HOUR=9                     # Start tracking at 9 AM
WORK_END_HOUR=18                      # Stop tracking at 6 PM

# Apps to ignore (comma-separated)
IGNORE_APPS=Spotify,WhatsApp,YouTube,Netflix,Music
```

### Git Repositories

```bash
# Comma-separated absolute paths
GIT_REPOS=/Users/yourname/projects/repo1,/Users/yourname/projects/repo2
```

### Optional: AI Summarization

```bash
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4
```

Leave empty to use rule-based summarization (works great without AI).

### Optional: Screenshots

```bash
ENABLE_SCREENSHOTS=false             # Set to true to enable
SCREENSHOT_INTERVAL_MINUTES=15       # Take every 15 minutes
```

**Note:** Screenshots are analyzed locally for context and deleted immediately. No images are stored.

## 📖 Usage

### Start the System

```bash
npm start
```

The system will:
- Start tracking your activities
- Schedule the daily email
- Run continuously until stopped (Ctrl+C)

### Test Email Configuration

```bash
npm run test-email
```

Sends a test email to verify your settings work correctly.

### Preview Today's Summary

```bash
npm run preview
```

Generates and displays today's summary without sending an email. Great for testing!

### Send Email Immediately

```bash
npm run send-now
```

Bypasses the schedule and sends the status email right now.

### Check System Status

```bash
npm run status
```

Displays current configuration and next scheduled run.

## 📧 Email Format

The generated emails look like this:

```
Subject: Daily Status Update – Jan 2, 2026 | Prem

Hi Manager Name,

Here's my update for today:

**Work Completed:**
• Optimized API response time for duplicate PAN report
• Fixed SQL edge cases in user query module
• Reviewed and merged PR #234 for authentication flow

**In Progress:**
• Working on payment gateway integration
• Branch: feature/stripe-integration

**Plan for Tomorrow:**
• Complete payment gateway testing
• Deploy to staging environment

_Tools: VS Code, Terminal, Chrome, Postman | Time: 6h 30m_

Regards,
Prem Prasad
```

Clean, professional, and manager-friendly.

## 🏗️ Project Structure

```
daily-status-bot/
├── src/
│   ├── collector/
│   │   ├── ActivityCollector.ts    # Window/app tracking
│   │   ├── GitCollector.ts         # Git activity analysis
│   │   └── ScreenshotCollector.ts  # Optional screenshot handling
│   ├── analyzer/
│   │   ├── WorkAnalyzer.ts         # Intelligent work analysis
│   │   └── SummaryGenerator.ts     # Summary generation
│   ├── mailer/
│   │   └── EmailService.ts         # Email delivery
│   ├── scheduler/
│   │   └── Scheduler.ts            # Task scheduling
│   ├── config/
│   │   └── config.ts               # Configuration management
│   ├── utils/
│   │   └── logger.ts               # Logging utility
│   ├── types/
│   │   └── activity.ts             # TypeScript types
│   ├── DailyStatusReporter.ts      # Main orchestrator
│   └── index.ts                    # Entry point
├── data/                            # Activity logs (created at runtime)
├── logs/                            # System logs (created at runtime)
├── .env                             # Your configuration
├── .env.example                     # Configuration template
├── package.json
├── tsconfig.json
└── README.md
```

## 🔒 Privacy & Security

### What Is Tracked

✅ **Tracked:**
- Application names (VS Code, Chrome, Terminal)
- Window titles (file names, tab titles, repo names)
- Git commits and branches
- Time spent in each application

❌ **NOT Tracked:**
- Keystrokes or typed content
- Screen content (unless screenshots enabled)
- File contents
- Passwords or credentials
- Microphone or webcam data

### Data Storage

- All data stored locally in `data/` folder
- Logs stored in `logs/` folder
- No cloud uploads
- No external tracking
- Screenshots (if enabled) are deleted immediately after analysis

### Permissions Required

#### macOS

On first run, macOS will prompt for:
- **Accessibility Access** - Required to track active windows
- **Screen Recording** - Only if screenshots are enabled

Grant these in: **System Preferences → Security & Privacy → Privacy**

#### Windows

- No special permissions required
- May need to allow Node.js through Windows Firewall

## 🛠️ Troubleshooting

### Email Not Sending

1. **Check email credentials**
   ```bash
   npm run test-email
   ```

2. **Verify App Password**
   - Gmail: [Create App Password](https://support.google.com/accounts/answer/185833)
   - Outlook: [App Passwords](https://support.microsoft.com/account-billing/using-app-passwords-with-apps-that-don-t-support-two-step-verification-5896ed9b-4263-e681-128a-a6f2979a7944)

3. **Check logs**
   ```bash
   tail -f logs/combined.log
   ```

### Activity Not Tracking

1. **Check permissions** (macOS)
   - System Preferences → Security & Privacy → Privacy → Accessibility
   - Ensure Terminal or your IDE has access

2. **Verify work hours**
   - Tracking only happens during configured work hours
   - Check `WORK_START_HOUR` and `WORK_END_HOUR` in `.env`

3. **Check ignored apps**
   - Review `IGNORE_APPS` in `.env`
   - Make sure you're not ignoring apps you work in

### Git Activity Not Captured

1. **Verify repository paths**
   ```bash
   # Check if paths exist
   ls /path/to/your/repo
   ```

2. **Ensure Git identity is set**
   ```bash
   cd /path/to/repo
   git config user.email
   ```

3. **Make some commits**
   - Git activity is only tracked when you make commits

### Email Skipped

The system may skip sending if:
- It's the weekend (Saturday/Sunday)
- Total work time < 30 minutes
- No activities were tracked
- No Git commits were made

Check logs to see why:
```bash
tail -f logs/combined.log
```

## 🔧 Advanced Configuration

### Custom Schedule

Want to send at 5:00 PM instead of 7:30 PM?

```bash
SEND_TIME_HOUR=17
SEND_TIME_MINUTE=0
```

### Multiple Git Repositories

```bash
GIT_REPOS=/Users/you/work/api,/Users/you/work/frontend,/Users/you/work/mobile
```

### Using Outlook Instead of Gmail

```bash
EMAIL_SERVICE=outlook
EMAIL_USER=your@outlook.com
EMAIL_PASSWORD=your_app_password
```

### AI-Enhanced Summaries

For more natural-sounding summaries:

1. Get an OpenAI API key from [platform.openai.com](https://platform.openai.com)
2. Add to `.env`:
   ```bash
   OPENAI_API_KEY=sk-...
   OPENAI_MODEL=gpt-4
   ```

**Note:** This is optional. The built-in summarizer works great without AI.

## 🚀 Running as a Background Service

### macOS (launchd)

Create `~/Library/LaunchAgents/com.dailystatus.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.dailystatus</string>
    <key>ProgramArguments</key>
    <array>
        <string>/usr/local/bin/node</string>
        <string>/Users/yourname/Desktop/daily-status-bot/dist/index.js</string>
        <string>start</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>StandardOutPath</key>
    <string>/Users/yourname/Desktop/daily-status-bot/logs/service.log</string>
    <key>StandardErrorPath</key>
    <string>/Users/yourname/Desktop/daily-status-bot/logs/service.error.log</string>
</dict>
</plist>
```

Load it:
```bash
launchctl load ~/Library/LaunchAgents/com.dailystatus.plist
```

### Windows (Task Scheduler)

1. Open Task Scheduler
2. Create Basic Task
3. Trigger: At startup
4. Action: Start a program
5. Program: `C:\Program Files\nodejs\node.exe`
6. Arguments: `C:\path\to\daily-status-bot\dist\index.js start`
7. Finish

## 📊 Data Retention

By default, logs are kept for 7 days. Adjust in `.env`:

```bash
LOG_RETENTION_DAYS=7
```

Activity data in `data/` folder is kept indefinitely. You can manually delete old files:

```bash
# Delete activity logs older than 30 days
find data/ -name "activities-*.json" -mtime +30 -delete
```

## 🤝 Contributing

This is a personal automation tool, but contributions are welcome!

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

Built with:
- [active-win](https://github.com/sindresorhus/active-win) - Window tracking
- [simple-git](https://github.com/steveukx/git-js) - Git operations
- [nodemailer](https://nodemailer.com/) - Email delivery
- [node-schedule](https://github.com/node-schedule/node-schedule) - Task scheduling

## ⚠️ Disclaimer

This tool is designed for personal productivity and should be used ethically:

- Use it on your own machine
- Don't track others without consent
- Follow your company's policies
- Be transparent with your manager about automation

The author is not responsible for misuse of this software.

## 📞 Support

Having issues? Check the logs first:

```bash
tail -f logs/combined.log
```

Common issues are usually:
- Email configuration errors
- Permission issues (macOS)
- Git repository paths incorrect
- .env file not configured

## 🎯 Tips for Best Results

1. **Run it for a full workday first** - Let it collect data for 6-8 hours before the first email
2. **Review the preview** - Run `npm run preview` to see what will be sent
3. **Adjust ignored apps** - Fine-tune `IGNORE_APPS` to match your workflow
4. **Keep Git commits descriptive** - Better commit messages = better summaries
5. **Start it automatically** - Set up as a background service so you never forget

## 🌟 Pro Tips

- Use meaningful Git commit messages (they become your status items)
- Keep focused work sessions (fewer context switches = clearer summaries)
- Review the first few emails manually to ensure quality
- Adjust `WORK_START_HOUR` and `WORK_END_HOUR` to match your schedule
- Enable AI summaries for more natural language

---

**Built with ❤️ for automation enthusiasts**

Start working, let the system handle the status updates.




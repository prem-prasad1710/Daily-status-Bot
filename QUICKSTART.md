# ⚡ Quick Start - Daily Work Status Reporter

Get up and running in 5 minutes!

## 1. Install Dependencies

```bash
cd "/Users/premprasad/Desktop/daily status bot"
npm install  # Already done!
npm run build  # Already done!
```

✅ **Status: Complete!**

## 2. Configure Email

Create a `.env` file in the project root:

```bash
cp .env.example .env
nano .env
```

**Minimum required configuration:**

```bash
EMAIL_SERVICE=gmail
EMAIL_USER=your.email@gmail.com
EMAIL_PASSWORD=your_app_password_here
MANAGER_EMAIL=manager@company.com
MANAGER_NAME=Manager Name
YOUR_NAME=Prem Prasad
```

### Get Gmail App Password

1. Go to https://myaccount.google.com/apppasswords
2. Generate a new App Password for "Mail"
3. Copy the 16-character password
4. Paste it as `EMAIL_PASSWORD` in `.env`

**Note:** Use the App Password, NOT your regular Gmail password!

## 3. Test It

```bash
npm run test-email
```

You should see:
```
✅ Test email sent successfully!
```

Check your manager's inbox to confirm.

## 4. Add Git Repositories (Optional)

Edit `.env` and add your project paths:

```bash
GIT_REPOS=/Users/premprasad/projects/repo1,/Users/premprasad/projects/repo2
```

**Tip:** Use absolute paths (full paths starting with `/Users/...`)

## 5. Start Tracking

```bash
npm start
```

You should see:

```
============================================================
📊 DAILY STATUS REPORTER - SYSTEM STATUS
============================================================
Status: ✅ RUNNING
Email: your.email@gmail.com → manager@company.com
Schedule: 19:30 (Weekdays)
Next Run: Fri Jan 03 2026 19:30:00 GMT-0500
Git Repos: 2 configured
Screenshots: DISABLED
============================================================
```

**The system is now running!** 🎉

Leave this terminal window open (or minimize it).

## 6. Preview Your Summary

After working for 30+ minutes, preview what will be sent:

```bash
npm run preview
```

This shows the email content without sending it.

## 7. Send Test Status

Want to send the email now instead of waiting?

```bash
npm run send-now
```

This immediately generates and sends today's status update.

## ⚙️ Common Configuration

### Change Send Time

Edit `.env`:

```bash
SEND_TIME_HOUR=17      # 5:00 PM
SEND_TIME_MINUTE=0
```

### Set Work Hours

Only track during work hours:

```bash
WORK_START_HOUR=9      # 9 AM
WORK_END_HOUR=18       # 6 PM
```

### Ignore Apps

Don't track personal apps:

```bash
IGNORE_APPS=Spotify,WhatsApp,YouTube,Netflix,Music,Slack
```

## 🎯 Daily Usage

### Start in the Morning

```bash
cd "/Users/premprasad/Desktop/daily status bot"
npm start
```

### Work Normally

The system tracks in the background. You don't need to do anything.

### Email Sends Automatically

At 7:30 PM (or your configured time), the email is sent automatically.

### Stop Before Shutdown

Press `Ctrl+C` in the terminal (or just close it).

## 📋 Useful Commands

```bash
npm start         # Start the system
npm run test-email   # Send a test email
npm run preview      # Preview today's summary
npm run send-now     # Send status email now
npm run status       # Show system info
npm run help         # Show all commands
```

## ✅ Verification Checklist

Before leaving it unattended, verify:

- [ ] Test email sent successfully
- [ ] `.env` file configured correctly
- [ ] Git repositories added (if using)
- [ ] Preview shows realistic summary
- [ ] System shows "RUNNING" status
- [ ] Schedule time is correct

## 🔧 Troubleshooting

### Email Not Sending

```bash
# 1. Test your configuration
npm run test-email

# 2. Check the logs
tail -f logs/combined.log

# 3. Verify .env settings
cat .env | grep EMAIL
```

### No Activity Tracked

**macOS users:** Grant Accessibility permission

1. System Preferences → Security & Privacy → Privacy
2. Click "Accessibility"
3. Add Terminal or your IDE
4. Restart the app

### Activities Not Showing in Preview

- Work for at least 30 minutes
- Ensure you're within work hours (9 AM - 6 PM by default)
- Check that your apps aren't in the ignore list

## 🚀 Run as Background Service (Optional)

### macOS - Start on Login

Add to `~/.zshrc` or `~/.bash_profile`:

```bash
# Daily Status Reporter
alias status-start='cd "/Users/premprasad/Desktop/daily status bot" && npm start'
```

Then start with:
```bash
status-start
```

## 📖 Next Steps

1. **Let it run for a full day** - Collect real work data
2. **Check the first email** - Make sure it looks good
3. **Adjust configuration** - Fine-tune ignored apps, schedule, etc.
4. **Read the full README** - Learn about all features

## 💡 Pro Tips

- **Keep good Git commit messages** - They become your status items
- **Work in focused sessions** - Reduces noise in summaries
- **Review logs occasionally** - Ensure everything is working
- **Set up auto-start** - Never forget to start it

## 📚 Documentation

- **README.md** - Complete documentation
- **SETUP_GUIDE.md** - Detailed setup instructions
- **PRIVACY.md** - Privacy and security information

## 🎉 You're All Set!

The system will now:
- ✅ Track your work activities
- ✅ Analyze Git commits
- ✅ Generate professional summaries
- ✅ Send emails automatically on weekdays
- ✅ Skip weekends and low-activity days

**Just start it in the morning and let it work!**

---

**Need help?** Check `logs/combined.log` or review README.md for detailed troubleshooting.




# 🚀 Setup Guide - Daily Work Status Reporter

This guide will walk you through setting up the Daily Status Reporter step-by-step.

## Prerequisites

Before you begin, ensure you have:

- ✅ **Node.js 18+** installed ([Download](https://nodejs.org/))
- ✅ **npm** (comes with Node.js)
- ✅ **macOS** or **Windows** operating system
- ✅ **Gmail** or **Outlook** email account
- ✅ **Git** installed (for Git tracking features)

## Step 1: Install Node.js

If you don't have Node.js installed:

### macOS
```bash
# Using Homebrew
brew install node

# Or download from nodejs.org
```

### Windows
Download the installer from [nodejs.org](https://nodejs.org/) and run it.

Verify installation:
```bash
node --version  # Should show v18 or higher
npm --version   # Should show 9 or higher
```

## Step 2: Download the Project

```bash
cd ~/Desktop
# If you have the code already, skip this step
```

## Step 3: Install Dependencies

```bash
cd "daily status bot"
npm install
```

This will download all required packages (~50MB).

## Step 4: Configure Email (Gmail)

### 4.1 Enable 2-Factor Authentication

1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Enable **2-Step Verification** if not already enabled

### 4.2 Create an App Password

1. Go to [App Passwords](https://myaccount.google.com/apppasswords)
2. Select **Mail** and your device
3. Click **Generate**
4. Copy the 16-character password (you'll use this in .env)

### 4.3 Create .env File

```bash
cp .env.example .env
nano .env  # Or use any text editor
```

Edit the file:

```bash
EMAIL_SERVICE=gmail
EMAIL_USER=your.email@gmail.com           # Your Gmail address
EMAIL_PASSWORD=xxxx xxxx xxxx xxxx        # The App Password from step 4.2
MANAGER_EMAIL=manager@company.com          # Your manager's email
MANAGER_NAME=John Smith                    # Your manager's name
YOUR_NAME=Prem Prasad                      # Your name

SEND_TIME_HOUR=19                          # 7 PM (24-hour format)
SEND_TIME_MINUTE=30                        # 30 minutes
TIMEZONE=America/New_York                  # Your timezone

# Add your Git repositories (absolute paths)
GIT_REPOS=/Users/premprasad/projects/repo1,/Users/premprasad/projects/repo2
```

**Important:** Use the **App Password**, not your regular Gmail password!

## Step 4 (Alternative): Configure Email (Outlook)

### 4.1 Create App Password

1. Go to [Microsoft Account Security](https://account.microsoft.com/security)
2. Navigate to **Security** → **Advanced security options**
3. Under **App passwords**, create a new one
4. Copy the password

### 4.2 Configure .env

```bash
EMAIL_SERVICE=outlook
EMAIL_USER=your.email@outlook.com
EMAIL_PASSWORD=your_app_password_here
MANAGER_EMAIL=manager@company.com
MANAGER_NAME=Manager Name
YOUR_NAME=Your Name
```

## Step 5: Configure Git Repositories

Find the absolute paths to your Git repositories:

```bash
cd ~/projects/your-repo
pwd  # This shows the absolute path
```

Add them to `.env`:

```bash
GIT_REPOS=/Users/yourname/projects/repo1,/Users/yourname/projects/repo2,/Users/yourname/work/repo3
```

**Note:** Use absolute paths, separated by commas, no spaces.

## Step 6: Build the Project

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist/` folder.

## Step 7: Test Email Configuration

```bash
npm run test-email
```

You should see:
```
✅ Test email sent successfully!
Check your manager's inbox to verify delivery.
```

**Important:** Check that your manager received the test email before proceeding!

If it fails:
- Double-check your email credentials in `.env`
- Ensure you're using an App Password, not your regular password
- Check `logs/combined.log` for error details

## Step 8: Grant Permissions (macOS Only)

On macOS, the system needs permission to track active windows.

When you first run the app, macOS will prompt:

**"Terminal would like to access data from other apps"**
- Click **OK** or **Allow**

If you missed the prompt:
1. Open **System Preferences**
2. Go to **Security & Privacy** → **Privacy**
3. Select **Accessibility**
4. Find **Terminal** (or your IDE) and check the box

### For Screenshot Feature (Optional)

If you enable screenshots:
1. **Security & Privacy** → **Privacy** → **Screen Recording**
2. Check **Terminal** (or your IDE)

## Step 9: Test Activity Tracking

Let's verify tracking works:

```bash
npm run dev
```

Wait 2-3 minutes while working normally (browsing, coding, etc.)

Then press **Ctrl+C** to stop.

Check the data was collected:
```bash
ls -la data/
cat data/activities-*.json
```

You should see JSON files with your recent activities.

## Step 10: Preview a Summary

Generate today's summary without sending:

```bash
npm run preview
```

You'll see something like:

```
📧 EMAIL PREVIEW
============================================================
Hi Manager Name,

Here's my update for today:

**Work Completed:**
• Working on Daily Status Reporter in Code

**In Progress:**
• Branch: feature/status-reporter

**Plan for Tomorrow:**
• Continue work on: Branch: feature/status-reporter

_Tools: VS Code, Terminal, Chrome | Time: 2h 15m_

Regards,
Prem Prasad
============================================================
```

**Note:** You need to work for at least 30 minutes for a summary to generate.

## Step 11: Start the System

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

**The system is now running!**

It will:
- Track your activities continuously
- Collect Git data hourly
- Send an email at 7:30 PM (or your configured time)
- Only send on weekdays
- Skip if no meaningful work detected

## Step 12: Let It Run

Keep the terminal window open (or minimize it).

The system will run until you:
- Press **Ctrl+C** to stop
- Close the terminal
- Shut down your computer

## Optional: Run as Background Service

To start automatically on boot, see the "Running as a Background Service" section in README.md.

## Testing the Full Flow

If you want to test the email now instead of waiting:

```bash
npm run send-now
```

This sends the status email immediately, bypassing the schedule.

## Troubleshooting

### "Email service initialization failed"

- Verify `EMAIL_USER` and `EMAIL_PASSWORD` in `.env`
- Ensure you're using an **App Password**, not your regular password
- Try the test email: `npm run test-email`

### "No meaningful work detected"

- The system needs at least 30 minutes of tracked activity
- Work for a while, then run: `npm run preview`
- Check `data/activities-*.json` to see if activities are being tracked

### "Permission denied" (macOS)

- Grant Accessibility access:
  - System Preferences → Security & Privacy → Privacy → Accessibility
  - Enable for Terminal or your IDE

### Activities not tracking

1. Check work hours in `.env`:
   ```bash
   WORK_START_HOUR=9
   WORK_END_HOUR=18
   ```

2. Verify you're working during those hours

3. Check if apps are being ignored:
   ```bash
   IGNORE_APPS=Spotify,WhatsApp,YouTube,Netflix,Music
   ```

### Git activity not showing

1. Ensure Git repos are configured:
   ```bash
   echo $GIT_REPOS
   ```

2. Verify paths exist:
   ```bash
   ls /path/from/env
   ```

3. Make some commits and run:
   ```bash
   npm run preview
   ```

## Daily Usage

Once set up, just leave it running:

1. **Morning:** Start the app
   ```bash
   cd ~/Desktop/daily\ status\ bot
   npm start
   ```

2. **Work normally** throughout the day

3. **Evening:** The email sends automatically at your configured time

4. **Before shutdown:** Press Ctrl+C to stop (or just close the terminal)

## Verification Checklist

Before leaving it to run on its own, verify:

- ✅ Test email sent successfully
- ✅ Preview shows realistic summary
- ✅ Activities are being tracked (check `data/` folder)
- ✅ Git repos are configured (if applicable)
- ✅ Schedule time is correct
- ✅ Manager's email is correct
- ✅ System shows "RUNNING" status

## Next Steps

1. **Run it for a full workday** - Let it collect real data
2. **Check the first email** - Review what gets sent
3. **Adjust configuration** - Fine-tune ignored apps, schedule, etc.
4. **Set up auto-start** - Configure as a background service (optional)

## Getting Help

If you encounter issues:

1. Check the logs:
   ```bash
   tail -f logs/combined.log
   ```

2. Review error messages carefully

3. Verify configuration in `.env`

4. Re-read the relevant section in README.md

## Configuration Tips

### Timezone List

Common timezones:
- `America/New_York` - Eastern
- `America/Chicago` - Central
- `America/Denver` - Mountain
- `America/Los_Angeles` - Pacific
- `America/Toronto` - Canada Eastern
- `Europe/London` - UK
- `Asia/Kolkata` - India

### Work Hours

Adjust based on your schedule:

```bash
WORK_START_HOUR=9   # 9 AM
WORK_END_HOUR=18    # 6 PM
```

Activities outside these hours won't be tracked.

### Ignored Apps

Customize based on your workflow:

```bash
# Add apps you don't want tracked
IGNORE_APPS=Spotify,WhatsApp,YouTube,Netflix,Music,Slack,Discord
```

### Send Time

```bash
# 5:00 PM
SEND_TIME_HOUR=17
SEND_TIME_MINUTE=0

# 8:30 PM
SEND_TIME_HOUR=20
SEND_TIME_MINUTE=30
```

## Success Indicators

You'll know it's working when:

1. **Test email arrives** ✅
2. **Preview shows activities** ✅
3. **Data files created** in `data/` folder ✅
4. **Logs show no errors** ✅
5. **First real email arrives** on schedule ✅

## Optional Features

### AI-Enhanced Summaries

For more natural language:

1. Get an OpenAI API key from [platform.openai.com](https://platform.openai.com)
2. Add to `.env`:
   ```bash
   OPENAI_API_KEY=sk-proj-...
   OPENAI_MODEL=gpt-4
   ```

### Screenshot Analysis

```bash
ENABLE_SCREENSHOTS=true
SCREENSHOT_INTERVAL_MINUTES=15
```

**Note:** Screenshots are analyzed and deleted immediately. Nothing is stored.

---

**You're all set! 🎉**

The system will now automatically track your work and send status updates daily.

**Questions?** Review the main README.md for detailed information.




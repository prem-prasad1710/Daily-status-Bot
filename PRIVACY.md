# 🔒 Privacy Policy - Daily Work Status Reporter

## Overview

The Daily Work Status Reporter is designed with **privacy-first** principles. This document explains exactly what data is collected, how it's used, and what safeguards are in place.

## What We Collect

### 1. Application Names
**What:** Names of applications you use (e.g., "Visual Studio Code", "Google Chrome", "Terminal")

**Why:** To understand which tools you're working with

**How:** Using system APIs to detect the active window

**Stored:** Yes, in local JSON files

### 2. Window Titles
**What:** Titles of active windows (e.g., "index.ts - VS Code", "GitHub - Chrome")

**Why:** To infer what you're working on without reading content

**How:** Using system APIs to read window titles

**Stored:** Yes, in local JSON files

**Note:** This may include file names, repository names, and tab titles, but NOT the content within those windows.

### 3. Activity Duration
**What:** How long each window/app was active

**Why:** To estimate time spent on tasks

**How:** Tracking timestamp changes

**Stored:** Yes, in local JSON files

### 4. Git Activity
**What:** 
- Commit messages
- Branch names
- File names (not content)
- Commit timestamps
- Author information

**Why:** To understand completed work and in-progress tasks

**How:** Reading Git history using git commands

**Stored:** Yes, in local JSON files

### 5. Screenshots (Optional, Disabled by Default)
**What:** Screenshots of your screen at configurable intervals

**Why:** To extract additional context about work activity

**How:** Using screenshot APIs

**Stored:** **NO - Analyzed and deleted immediately**

**Note:** Screenshots are never stored permanently. They are captured, analyzed for context (e.g., "IDE open"), and then immediately deleted.

## What We DO NOT Collect

❌ **Keystroke data** - No keylogging whatsoever

❌ **File contents** - We never read the content of your code, documents, or files

❌ **Passwords or credentials** - No sensitive data is captured

❌ **Clipboard contents** - We don't access what you copy/paste

❌ **Microphone or webcam** - No audio or video recording

❌ **Network traffic** - We don't monitor your internet activity

❌ **Email contents** - Only email metadata (for sending status reports)

❌ **Personal communications** - Slack/Teams messages are ignored

## Data Storage

### Location
All data is stored **locally** on your machine:
- **Activity logs:** `data/activities-YYYY-MM-DD.json`
- **Git data:** `data/git-YYYY-MM-DD.json`
- **System logs:** `logs/combined.log`

### Format
Data is stored in human-readable JSON format. You can view it anytime:

```bash
cat data/activities-2026-01-02.json
```

### Retention
- **Default:** Data is kept indefinitely on your local machine
- **You control it:** Delete any files in `data/` folder anytime
- **Logs:** Auto-rotated after 7 days (configurable)

### Access
- **Only you** have access to the data
- Data never leaves your machine (except in email summaries)
- No cloud uploads
- No external API calls (except OpenAI if configured)

## Data Usage

### How Data Is Used

1. **Analysis:** Raw activity logs are analyzed locally to generate work summaries

2. **Email Generation:** Summaries are formatted into professional status update emails

3. **Debugging:** Logs help troubleshoot issues if something goes wrong

### Who Has Access

- **You:** Full access to all data on your machine
- **Your manager:** Only receives the summarized email (not raw data)
- **No one else:** No third parties, no cloud services, no analytics

### Optional AI Processing

If you enable OpenAI integration:
- Summarized work data (NOT raw logs) is sent to OpenAI
- Used only for generating natural language summaries
- OpenAI's privacy policy applies to that data
- **Raw activity logs are NEVER sent to OpenAI**

## Security Measures

### 1. Local-Only Processing
All data processing happens on your machine. No remote servers involved.

### 2. Email Security
- Uses encrypted SMTP connections (TLS)
- Passwords stored in `.env` file (not committed to version control)
- App Passwords recommended (not your main account password)

### 3. File Permissions
Data files have standard user permissions. Only you (and system admins) can access them.

### 4. No Telemetry
The software doesn't phone home, send analytics, or track usage.

### 5. Open Source
All code is visible in this repository. Audit it yourself!

## System Permissions

### macOS
- **Accessibility:** Required to read active window information
- **Screen Recording:** Only if screenshots enabled (disabled by default)

### Windows
- **No special permissions required**
- Standard Node.js application access

## Privacy Best Practices

### Recommended Configuration

1. **Disable screenshots:**
   ```bash
   ENABLE_SCREENSHOTS=false
   ```

2. **Ignore personal apps:**
   ```bash
   IGNORE_APPS=Spotify,WhatsApp,YouTube,Netflix,Music,Slack,Discord
   ```

3. **Set work hours:**
   ```bash
   WORK_START_HOUR=9
   WORK_END_HOUR=18
   ```
   Nothing tracked outside these hours.

4. **Limit Git repos:**
   Only configure work-related repositories.

### What You Can Do

1. **Review data anytime:**
   ```bash
   cat data/activities-2026-01-02.json
   ```

2. **Delete data:**
   ```bash
   rm -rf data/
   ```

3. **Clear logs:**
   ```bash
   rm -rf logs/
   ```

4. **Stop tracking:**
   Press Ctrl+C or close the app

5. **Disable features:**
   Modify `.env` to disable unwanted tracking

## Transparency

### What Gets Sent in Emails

Only the summarized status update, like:

```
**Work Completed:**
• Optimized API response time for duplicate PAN report
• Fixed SQL edge cases in user query module

**In Progress:**
• Working on payment gateway integration

**Tools:** VS Code, Terminal, Chrome | **Time:** 6h 30m
```

**NOT sent:**
- Raw activity logs
- Exact window titles
- Timestamps
- File paths
- Screenshot data

### Example Data

Here's what's actually stored:

```json
{
  "timestamp": "2026-01-02T14:30:00.000Z",
  "app": "Visual Studio Code",
  "title": "DailyStatusReporter.ts - daily-status-bot",
  "duration": 120,
  "type": "app"
}
```

Nothing more, nothing less.

## Compliance

### GDPR (Europe)
- **Data minimization:** We collect only what's necessary
- **Right to access:** You have full access to all data
- **Right to deletion:** Delete data files anytime
- **No data transfer:** Data stays on your machine

### CCPA (California)
- **Transparency:** This document explains all collection
- **Opt-out:** Simply don't use the software
- **No selling:** No data is sold or shared with third parties

### Workplace Privacy
- **Employer policies:** Ensure this complies with your company's policies
- **Consent:** Your manager should be aware of the automated emails
- **Boundaries:** Configure work hours to respect personal time

## Ethical Use

### Recommended
✅ Using on your own machine

✅ Tracking your own work activities

✅ Sending to your direct manager

✅ Being transparent about automation

### Not Recommended
❌ Installing on someone else's machine without consent

❌ Using to monitor other people

❌ Circumventing company policies

❌ Misrepresenting manual work as automated

## Data Breaches

### Risk Assessment
**Low risk** - All data is local. No cloud storage means no cloud breaches.

### If Your Machine Is Compromised
If someone gains access to your computer, they could:
- Read activity logs in `data/` folder
- View system logs in `logs/` folder

### Mitigation
1. Use full-disk encryption (FileVault on macOS, BitLocker on Windows)
2. Lock your computer when away
3. Use strong passwords
4. Keep `.env` file secure (contains email password)

## Third-Party Services

### Required Services
- **Email provider (Gmail/Outlook):** For sending status emails
  - Privacy policy: [Google](https://policies.google.com/privacy) | [Microsoft](https://privacy.microsoft.com/)

### Optional Services
- **OpenAI (if enabled):** For AI-enhanced summaries
  - Privacy policy: [OpenAI](https://openai.com/privacy/)
  - Only receives summarized data, not raw logs

### No Other Dependencies
- No analytics services
- No crash reporting services
- No cloud storage services
- No tracking pixels

## Children's Privacy

This software is intended for professional use by adults in work environments. It should not be used to monitor children.

## Changes to This Policy

If the software's data collection changes:
1. This document will be updated
2. Changes will be noted in release notes
3. Users should review before updating

## Questions or Concerns

This is open-source software. If you have privacy concerns:

1. **Audit the code:** Review the source code yourself
2. **Ask questions:** File an issue on GitHub
3. **Don't use it:** If you're uncomfortable, don't install it

## Your Rights

You have the right to:
- ✅ Know what data is collected (this document)
- ✅ Access all your data (it's in `data/` folder)
- ✅ Delete your data (delete the files)
- ✅ Stop collection (stop the app)
- ✅ Modify the software (it's open source)

## Summary

**In plain English:**

The Daily Work Status Reporter tracks which apps you use and what windows are open to figure out what you worked on. It looks at your Git commits too. All this stays on your computer. Once a day, it writes a nice summary email and sends it to your manager. That's it.

No sneaky stuff. No cloud uploads. No keylogging. Your data stays yours.

---

**Last Updated:** January 2, 2026

**Version:** 1.0.0

For questions about privacy, please review the code or contact the maintainer.




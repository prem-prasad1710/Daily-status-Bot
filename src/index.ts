#!/usr/bin/env node

import { DailyStatusReporter } from './DailyStatusReporter';
import logger from './utils/logger';
import fs from 'fs';
import path from 'path';

const reporter = new DailyStatusReporter();

/**
 * Handle process signals for graceful shutdown
 */
function setupSignalHandlers(): void {
  const shutdown = async (signal: string) => {
    logger.info(`\nReceived ${signal}, shutting down gracefully...`);
    await reporter.stop();
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

/**
 * Display help information
 */
function displayHelp(): void {
  console.log(`
📊 Daily Status Reporter - Automated Work Status Email System

USAGE:
  npm start                  Start the reporter (runs continuously)
  npm run dev                Start in development mode
  npm run test-email         Send a test email
  npm run preview            Preview today's summary without sending
  npm run status             Show system status
  npm run help               Show this help message

COMMANDS:
  start         Start tracking and schedule daily emails
  test-email    Send a test email to verify configuration
  preview       Generate and display today's summary (doesn't send)
  status        Show current system status
  help          Show this help message

SETUP:
  1. Copy .env.example to .env
  2. Configure your email settings in .env
  3. Run: npm install
  4. Run: npm run build
  5. Run: npm start

For more information, see README.md
  `);
}

/**
 * Check if .env file exists
 */
function checkEnvFile(): boolean {
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) {
    console.error(`
❌ ERROR: .env file not found!

Please create a .env file with your configuration:
  1. Copy .env.example to .env
  2. Edit .env and add your email credentials
  3. Run the application again

Example:
  cp .env.example .env
  nano .env
    `);
    return false;
  }
  return true;
}

/**
 * Main entry point
 */
async function main(): Promise<void> {
  const command = process.argv[2] || 'start';

  // Handle help command without checking .env
  if (command === 'help' || command === '--help' || command === '-h') {
    displayHelp();
    return;
  }

  // Check for .env file
  if (!checkEnvFile()) {
    process.exit(1);
  }

  try {
    switch (command) {
      case 'start':
        console.log('🚀 Starting Daily Status Reporter...\n');
        setupSignalHandlers();
        await reporter.start();
        // Keep process running
        break;

      case 'test-email':
        console.log('📧 Sending test email...\n');
        await reporter.start();
        const testResult = await reporter.sendTestEmail();
        await reporter.stop();
        
        if (testResult) {
          console.log('\n✅ Test email sent successfully!');
          console.log('Check your manager\'s inbox to verify delivery.\n');
        } else {
          console.log('\n❌ Failed to send test email.');
          console.log('Check the logs for more details.\n');
        }
        process.exit(testResult ? 0 : 1);
        break;

      case 'preview':
        console.log('👀 Generating preview of today\'s summary...\n');
        await reporter.start();
        const preview = await reporter.previewSummary();
        await reporter.stop();
        
        console.log('\n' + '='.repeat(60));
        console.log('📧 EMAIL PREVIEW');
        console.log('='.repeat(60));
        console.log(preview);
        console.log('='.repeat(60) + '\n');
        process.exit(0);
        break;

      case 'status':
        console.log('📊 System Status:\n');
        const status = reporter.getStatus();
        console.log(JSON.stringify(status, null, 2));
        console.log('');
        process.exit(0);
        break;

      case 'send-now':
        console.log('📤 Sending daily status email now...\n');
        setupSignalHandlers();
        await reporter.start();
        await reporter.sendDailyStatusEmail();
        await reporter.stop();
        console.log('\n✅ Done!\n');
        process.exit(0);
        break;

      default:
        console.error(`Unknown command: ${command}\n`);
        displayHelp();
        process.exit(1);
    }
  } catch (error: any) {
    logger.error(`Fatal error: ${error.message}`);
    console.error(`\n❌ ERROR: ${error.message}\n`);
    process.exit(1);
  }
}

// Run the application
main().catch((error) => {
  console.error('Unhandled error:', error);
  process.exit(1);
});




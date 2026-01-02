import { ActivityCollector } from './collector/ActivityCollector';
import { GitCollector } from './collector/GitCollector';
import { ScreenshotCollector } from './collector/ScreenshotCollector';
import { WorkAnalyzer } from './analyzer/WorkAnalyzer';
import { SummaryGenerator } from './analyzer/SummaryGenerator';
import { EmailService } from './mailer/EmailService';
import { Scheduler } from './scheduler/Scheduler';
import config from './config/config';
import logger from './utils/logger';

export class DailyStatusReporter {
  private activityCollector: ActivityCollector;
  private gitCollector: GitCollector;
  private screenshotCollector: ScreenshotCollector;
  private workAnalyzer: WorkAnalyzer;
  private summaryGenerator: SummaryGenerator;
  private emailService: EmailService;
  private scheduler: Scheduler;

  private isRunning: boolean = false;

  constructor() {
    this.activityCollector = new ActivityCollector();
    this.gitCollector = new GitCollector();
    this.screenshotCollector = new ScreenshotCollector();
    this.workAnalyzer = new WorkAnalyzer();
    this.summaryGenerator = new SummaryGenerator();
    this.emailService = new EmailService();
    this.scheduler = new Scheduler();
  }

  /**
   * Initialize and start the system
   */
  public async start(): Promise<void> {
    if (this.isRunning) {
      logger.warn('System is already running');
      return;
    }

    try {
      logger.info('=== Starting Daily Status Reporter ===');

      // Validate configuration
      this.validateConfiguration();

      // Initialize email service
      await this.emailService.initialize();

      // Start collectors
      this.activityCollector.start();
      this.screenshotCollector.start();

      // Schedule tasks
      this.scheduleAllTasks();

      this.isRunning = true;
      logger.info('=== Daily Status Reporter is running ===');
      this.printStatus();
    } catch (error: any) {
      logger.error(`Failed to start: ${error.message}`);
      throw error;
    }
  }

  /**
   * Stop the system
   */
  public async stop(): Promise<void> {
    if (!this.isRunning) {
      logger.warn('System is not running');
      return;
    }

    logger.info('=== Stopping Daily Status Reporter ===');

    // Stop collectors
    this.activityCollector.stop();
    this.screenshotCollector.stop();

    // Save any pending data
    await this.activityCollector.saveActivities();

    // Cancel scheduled tasks
    this.scheduler.cancelAll();

    this.isRunning = false;
    logger.info('=== Daily Status Reporter stopped ===');
  }

  /**
   * Validate configuration
   */
  private validateConfiguration(): void {
    const emailValidation = EmailService.validateConfig();
    
    if (!emailValidation.valid) {
      throw new Error(
        `Configuration errors:\n${emailValidation.errors.map(e => `  - ${e}`).join('\n')}\n\n` +
        'Please check your .env file and ensure all required fields are set.'
      );
    }

    if (config.gitRepos.length === 0) {
      logger.warn('No Git repositories configured. Git activity tracking will be disabled.');
    }
  }

  /**
   * Schedule all tasks
   */
  private scheduleAllTasks(): void {
    // Schedule daily status email
    this.scheduler.scheduleDailyEmail(async () => {
      await this.sendDailyStatusEmail();
    });

    // Schedule periodic activity saves
    this.scheduler.scheduleActivitySave(async () => {
      await this.activityCollector.saveActivities();
    }, 10);

    // Schedule Git collection
    this.scheduler.scheduleGitCollection(async () => {
      await this.collectGitActivity();
    }, 1);
  }

  /**
   * Send daily status email (main task)
   */
  public async sendDailyStatusEmail(): Promise<void> {
    try {
      logger.info('--- Starting daily status email generation ---');

      // Check if it's a weekday
      if (!Scheduler.isWeekday()) {
        logger.info('Skipping email - not a weekday');
        return;
      }

      // Save current activities before processing
      await this.activityCollector.saveActivities();

      // Collect Git activities
      const gitActivities = await this.gitCollector.collectGitActivity();
      await this.gitCollector.saveGitActivities(gitActivities);

      // Get today's data
      const today = new Date().toISOString().split('T')[0];
      const activities = this.activityCollector.getActivitiesForDate(today);
      const git = this.gitCollector.getGitActivitiesForDate(today);

      // Check if we have meaningful work data
      if (activities.length === 0 && git.length === 0) {
        logger.info('No meaningful work detected today. Skipping email.');
        return;
      }

      // Analyze work session
      const workSession = this.workAnalyzer.analyzeWorkSession(activities, git);
      
      // Check minimum work time threshold (e.g., at least 30 minutes)
      if (workSession.totalWorkTime < 30) {
        logger.info('Work time below threshold. Skipping email.');
        return;
      }

      // Generate summary
      const workSummary = this.workAnalyzer.generateSummary(workSession);
      const summaryText = await this.summaryGenerator.generateProfessionalSummary(workSummary);
      
      // Generate email
      const subject = this.summaryGenerator.generateSubject();
      const body = this.summaryGenerator.generateEmailBody(summaryText);

      // Log the summary for debugging
      logger.info('Generated summary:');
      logger.info(summaryText);

      // Send email
      const sent = await this.emailService.sendStatusEmail(subject, body);

      if (sent) {
        logger.info('✅ Daily status email sent successfully');
      } else {
        logger.error('❌ Failed to send daily status email');
      }
    } catch (error: any) {
      logger.error(`Error in sendDailyStatusEmail: ${error.message}`);
      throw error;
    }
  }

  /**
   * Collect Git activity
   */
  private async collectGitActivity(): Promise<void> {
    try {
      const activities = await this.gitCollector.collectGitActivity();
      await this.gitCollector.saveGitActivities(activities);
      logger.debug(`Collected Git activity from ${activities.length} repositories`);
    } catch (error: any) {
      logger.error(`Error collecting Git activity: ${error.message}`);
    }
  }

  /**
   * Send test email
   */
  public async sendTestEmail(): Promise<boolean> {
    logger.info('Sending test email...');
    return await this.emailService.sendTestEmail();
  }

  /**
   * Generate and display summary without sending
   */
  public async previewSummary(): Promise<string> {
    await this.activityCollector.saveActivities();

    const today = new Date().toISOString().split('T')[0];
    const activities = this.activityCollector.getActivitiesForDate(today);
    const git = await this.gitCollector.collectGitActivity();

    const workSession = this.workAnalyzer.analyzeWorkSession(activities, git);
    const workSummary = this.workAnalyzer.generateSummary(workSession);
    const summaryText = await this.summaryGenerator.generateProfessionalSummary(workSummary);

    return this.summaryGenerator.generateEmailBody(summaryText);
  }

  /**
   * Print system status
   */
  private printStatus(): void {
    const nextRun = this.scheduler.getNextScheduledRun();
    
    console.log('\n' + '='.repeat(60));
    console.log('📊 DAILY STATUS REPORTER - SYSTEM STATUS');
    console.log('='.repeat(60));
    console.log(`Status: ${this.isRunning ? '✅ RUNNING' : '❌ STOPPED'}`);
    console.log(`Email: ${config.email.user} → ${config.email.managerEmail}`);
    console.log(`Schedule: ${config.schedule.sendTimeHour}:${config.schedule.sendTimeMinute.toString().padStart(2, '0')} (Weekdays)`);
    console.log(`Next Run: ${nextRun ? nextRun.toLocaleString() : 'N/A'}`);
    console.log(`Git Repos: ${config.gitRepos.length} configured`);
    console.log(`Screenshots: ${config.tracking.enableScreenshots ? 'ENABLED' : 'DISABLED'}`);
    console.log('='.repeat(60) + '\n');
  }

  /**
   * Get system status
   */
  public getStatus(): any {
    return {
      running: this.isRunning,
      nextScheduledRun: this.scheduler.getNextScheduledRun(),
      config: {
        email: {
          from: config.email.user,
          to: config.email.managerEmail,
        },
        schedule: `${config.schedule.sendTimeHour}:${config.schedule.sendTimeMinute}`,
        gitRepos: config.gitRepos.length,
        screenshotsEnabled: config.tracking.enableScreenshots,
      },
    };
  }
}




import schedule from 'node-schedule';
import config from '../config/config';
import logger from '../utils/logger';

export type ScheduledTask = () => Promise<void>;

export class Scheduler {
  private jobs: schedule.Job[] = [];

  /**
   * Schedule daily status email
   */
  public scheduleDailyEmail(task: ScheduledTask): void {
    const hour = config.schedule.sendTimeHour;
    const minute = config.schedule.sendTimeMinute;

    // Schedule for weekdays only (Monday-Friday)
    const rule = new schedule.RecurrenceRule();
    rule.dayOfWeek = [1, 2, 3, 4, 5]; // Monday = 1, Friday = 5
    rule.hour = hour;
    rule.minute = minute;
    rule.tz = config.schedule.timezone;

    const job = schedule.scheduleJob(rule, async () => {
      logger.info('Triggered scheduled daily status email');
      try {
        await task();
      } catch (error: any) {
        logger.error(`Error executing scheduled task: ${error.message}`);
      }
    });

    this.jobs.push(job);

    logger.info(
      `Scheduled daily email for weekdays at ${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')} (${config.schedule.timezone})`
    );
  }

  /**
   * Schedule periodic Git collection
   */
  public scheduleGitCollection(task: ScheduledTask, intervalHours: number = 1): void {
    const rule = new schedule.RecurrenceRule();
    rule.minute = 0; // Run at the top of each hour

    const job = schedule.scheduleJob(rule, async () => {
      try {
        await task();
      } catch (error: any) {
        logger.error(`Error in Git collection: ${error.message}`);
      }
    });

    this.jobs.push(job);
    logger.info(`Scheduled Git collection every ${intervalHours} hour(s)`);
  }

  /**
   * Schedule activity save
   */
  public scheduleActivitySave(task: ScheduledTask, intervalMinutes: number = 10): void {
    const rule = new schedule.RecurrenceRule();
    rule.minute = new schedule.Range(0, 59, intervalMinutes);

    const job = schedule.scheduleJob(rule, async () => {
      try {
        await task();
      } catch (error: any) {
        logger.error(`Error saving activities: ${error.message}`);
      }
    });

    this.jobs.push(job);
    logger.info(`Scheduled activity save every ${intervalMinutes} minute(s)`);
  }

  /**
   * Run a task once at a specific time
   */
  public scheduleOnce(date: Date, task: ScheduledTask): void {
    const job = schedule.scheduleJob(date, async () => {
      logger.info(`Triggered one-time task at ${date.toISOString()}`);
      try {
        await task();
      } catch (error: any) {
        logger.error(`Error executing one-time task: ${error.message}`);
      }
    });

    this.jobs.push(job);
    logger.info(`Scheduled one-time task for ${date.toISOString()}`);
  }

  /**
   * Cancel all scheduled jobs
   */
  public cancelAll(): void {
    for (const job of this.jobs) {
      job.cancel();
    }
    this.jobs = [];
    logger.info('Cancelled all scheduled jobs');
  }

  /**
   * Get next scheduled run time
   */
  public getNextScheduledRun(): Date | null {
    if (this.jobs.length === 0) {
      return null;
    }

    let nextRun: Date | null = null;

    for (const job of this.jobs) {
      const nextInvocation = job.nextInvocation();
      if (nextInvocation) {
        // nextInvocation is already a Date object
        const invocationDate = nextInvocation instanceof Date ? nextInvocation : new Date(nextInvocation);
        if (!nextRun || invocationDate < nextRun) {
          nextRun = invocationDate;
        }
      }
    }

    return nextRun;
  }

  /**
   * Check if it's a weekday
   */
  public static isWeekday(date: Date = new Date()): boolean {
    const day = date.getDay();
    return day >= 1 && day <= 5; // Monday = 1, Friday = 5
  }

  /**
   * Check if we're within work hours
   */
  public static isWorkHours(date: Date = new Date()): boolean {
    const hour = date.getHours();
    return hour >= config.tracking.workStartHour && hour < config.tracking.workEndHour;
  }
}


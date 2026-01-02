import activeWin from 'active-win';
import fs from 'fs';
import path from 'path';
import config from '../config/config';
import logger from '../utils/logger';
import { ActivityLog } from '../types/activity';

export class ActivityCollector {
  private activities: ActivityLog[] = [];
  private lastActivity: { app: string; title: string; timestamp: Date } | null = null;
  private intervalId: NodeJS.Timeout | null = null;

  constructor() {
    this.ensureDataDirectory();
  }

  private ensureDataDirectory(): void {
    if (!fs.existsSync(config.paths.data)) {
      fs.mkdirSync(config.paths.data, { recursive: true });
    }
  }

  /**
   * Start collecting activity data
   */
  public start(): void {
    logger.info('Starting activity collector');
    this.collectActivity();
    this.intervalId = setInterval(() => {
      this.collectActivity();
    }, config.tracking.activityCheckIntervalMs);
  }

  /**
   * Stop collecting activity data
   */
  public stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      logger.info('Stopped activity collector');
    }
  }

  /**
   * Collect current window activity
   */
  private async collectActivity(): Promise<void> {
    try {
      // Check if we're within work hours
      const now = new Date();
      const currentHour = now.getHours();
      
      if (currentHour < config.tracking.workStartHour || currentHour >= config.tracking.workEndHour) {
        return; // Skip tracking outside work hours
      }

      const window = await activeWin();
      
      if (!window) {
        return;
      }

      const appName = this.getAppName(window.owner.name);
      const title = window.title;

      // Skip ignored apps
      if (this.shouldIgnoreApp(appName)) {
        return;
      }

      // Calculate duration if same activity continues
      if (this.lastActivity && 
          this.lastActivity.app === appName && 
          this.lastActivity.title === title) {
        const duration = Math.floor((now.getTime() - this.lastActivity.timestamp.getTime()) / 1000);
        
        // Update the last activity's duration
        if (this.activities.length > 0) {
          const lastLog = this.activities[this.activities.length - 1];
          if (lastLog.app === appName && lastLog.title === title) {
            lastLog.duration = duration;
          }
        }
      } else {
        // New activity detected
        const activity: ActivityLog = {
          timestamp: now,
          app: appName,
          title: title,
          duration: config.tracking.activityCheckIntervalMs / 1000,
          type: 'app',
          metadata: {
            platform: process.platform,
          },
        };

        this.activities.push(activity);
        this.lastActivity = { app: appName, title, timestamp: now };
        
        logger.debug(`Activity logged: ${appName} - ${title}`);
      }

      // Save activities periodically (every 10 minutes)
      if (this.activities.length % 10 === 0) {
        await this.saveActivities();
      }
    } catch (error: any) {
      logger.error(`Error collecting activity: ${error.message}`);
    }
  }

  /**
   * Extract clean app name
   */
  private getAppName(ownerName: string): string {
    // Clean up the app name
    const cleaned = ownerName.replace(/\.app$/, '').replace(/\.exe$/, '');
    return cleaned;
  }

  /**
   * Check if app should be ignored
   */
  private shouldIgnoreApp(appName: string): boolean {
    const lowerAppName = appName.toLowerCase();
    return config.ignoreApps.some(ignoredApp => 
      lowerAppName.includes(ignoredApp.toLowerCase())
    );
  }

  /**
   * Save activities to disk
   */
  public async saveActivities(): Promise<void> {
    if (this.activities.length === 0) {
      return;
    }

    try {
      const today = new Date().toISOString().split('T')[0];
      const filename = path.join(config.paths.data, `activities-${today}.json`);
      
      let existingData: ActivityLog[] = [];
      if (fs.existsSync(filename)) {
        const content = fs.readFileSync(filename, 'utf-8');
        existingData = JSON.parse(content);
      }

      const allActivities = [...existingData, ...this.activities];
      fs.writeFileSync(filename, JSON.stringify(allActivities, null, 2));
      
      logger.info(`Saved ${this.activities.length} activities to ${filename}`);
      this.activities = []; // Clear the buffer
    } catch (error: any) {
      logger.error(`Error saving activities: ${error.message}`);
    }
  }

  /**
   * Get activities for a specific date
   */
  public getActivitiesForDate(date: string): ActivityLog[] {
    try {
      const filename = path.join(config.paths.data, `activities-${date}.json`);
      if (!fs.existsSync(filename)) {
        return [];
      }

      const content = fs.readFileSync(filename, 'utf-8');
      return JSON.parse(content);
    } catch (error: any) {
      logger.error(`Error reading activities: ${error.message}`);
      return [];
    }
  }

  /**
   * Get today's activities
   */
  public getTodaysActivities(): ActivityLog[] {
    const today = new Date().toISOString().split('T')[0];
    return this.getActivitiesForDate(today);
  }
}




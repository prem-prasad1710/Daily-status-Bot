import screenshot from 'screenshot-desktop';
import fs from 'fs';
import path from 'path';
import config from '../config/config';
import logger from '../utils/logger';

export class ScreenshotCollector {
  private intervalId: NodeJS.Timeout | null = null;

  constructor() {
    this.ensureScreenshotDirectory();
  }

  private ensureScreenshotDirectory(): void {
    if (!fs.existsSync(config.paths.screenshots)) {
      fs.mkdirSync(config.paths.screenshots, { recursive: true });
    }
  }

  /**
   * Start taking periodic screenshots
   */
  public start(): void {
    if (!config.tracking.enableScreenshots) {
      logger.info('Screenshots disabled in configuration');
      return;
    }

    logger.info('Starting screenshot collector');
    this.takeScreenshot();
    
    const intervalMs = config.tracking.screenshotIntervalMinutes * 60 * 1000;
    this.intervalId = setInterval(() => {
      this.takeScreenshot();
    }, intervalMs);
  }

  /**
   * Stop taking screenshots
   */
  public stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      logger.info('Stopped screenshot collector');
    }
  }

  /**
   * Take a screenshot
   */
  private async takeScreenshot(): Promise<void> {
    try {
      const now = new Date();
      const currentHour = now.getHours();

      // Check work hours
      if (currentHour < config.tracking.workStartHour || currentHour >= config.tracking.workEndHour) {
        return;
      }

      const timestamp = now.toISOString().replace(/[:.]/g, '-');
      const filename = path.join(config.paths.screenshots, `screenshot-${timestamp}.png`);

      const img = await screenshot({ format: 'png' });
      fs.writeFileSync(filename, img);

      logger.debug(`Screenshot saved: ${filename}`);

      // Analyze and delete immediately to preserve privacy
      await this.analyzeAndDelete(filename);
    } catch (error: any) {
      logger.error(`Error taking screenshot: ${error.message}`);
    }
  }

  /**
   * Analyze screenshot and delete it immediately
   * This extracts context without storing the image
   */
  private async analyzeAndDelete(filepath: string): Promise<void> {
    try {
      // Basic analysis: check file size to determine if screen was active
      const stats = fs.statSync(filepath);
      const context = {
        timestamp: new Date().toISOString(),
        fileSize: stats.size,
        wasActive: stats.size > 50000, // Assuming small files = blank/inactive screen
      };

      // Save context to activity log
      const today = new Date().toISOString().split('T')[0];
      const contextFile = path.join(config.paths.data, `screenshot-context-${today}.json`);

      let contexts: any[] = [];
      if (fs.existsSync(contextFile)) {
        contexts = JSON.parse(fs.readFileSync(contextFile, 'utf-8'));
      }

      contexts.push(context);
      fs.writeFileSync(contextFile, JSON.stringify(contexts, null, 2));

      // Delete the screenshot immediately
      fs.unlinkSync(filepath);
      logger.debug('Screenshot analyzed and deleted');

      // Clean up screenshot directory
      this.cleanupOldScreenshots();
    } catch (error: any) {
      logger.error(`Error analyzing screenshot: ${error.message}`);
      // Ensure deletion even on error
      try {
        if (fs.existsSync(filepath)) {
          fs.unlinkSync(filepath);
        }
      } catch {}
    }
  }

  /**
   * Clean up any old screenshots that weren't deleted
   */
  private cleanupOldScreenshots(): void {
    try {
      if (!fs.existsSync(config.paths.screenshots)) {
        return;
      }

      const files = fs.readdirSync(config.paths.screenshots);
      for (const file of files) {
        const filePath = path.join(config.paths.screenshots, file);
        fs.unlinkSync(filePath);
      }
    } catch (error: any) {
      logger.error(`Error cleaning up screenshots: ${error.message}`);
    }
  }
}




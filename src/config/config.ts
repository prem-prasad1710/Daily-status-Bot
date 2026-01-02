import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export interface Config {
  email: {
    service: string;
    user: string;
    password: string;
    managerEmail: string;
    managerName: string;
    yourName: string;
  };
  schedule: {
    sendTimeHour: number;
    sendTimeMinute: number;
    timezone: string;
  };
  tracking: {
    activityCheckIntervalMs: number;
    screenshotIntervalMinutes: number;
    enableScreenshots: boolean;
    workStartHour: number;
    workEndHour: number;
  };
  ignoreApps: string[];
  gitRepos: string[];
  ai: {
    openaiApiKey?: string;
    openaiModel: string;
  };
  logging: {
    level: string;
    retentionDays: number;
  };
  paths: {
    logs: string;
    data: string;
    screenshots: string;
  };
}

const config: Config = {
  email: {
    service: process.env.EMAIL_SERVICE || 'gmail',
    user: process.env.EMAIL_USER || '',
    password: process.env.EMAIL_PASSWORD || '',
    managerEmail: process.env.MANAGER_EMAIL || '',
    managerName: process.env.MANAGER_NAME || 'Manager',
    yourName: process.env.YOUR_NAME || 'Team Member',
  },
  schedule: {
    sendTimeHour: parseInt(process.env.SEND_TIME_HOUR || '19', 10),
    sendTimeMinute: parseInt(process.env.SEND_TIME_MINUTE || '30', 10),
    timezone: process.env.TIMEZONE || 'America/New_York',
  },
  tracking: {
    activityCheckIntervalMs: parseInt(process.env.ACTIVITY_CHECK_INTERVAL_MS || '60000', 10),
    screenshotIntervalMinutes: parseInt(process.env.SCREENSHOT_INTERVAL_MINUTES || '15', 10),
    enableScreenshots: process.env.ENABLE_SCREENSHOTS === 'true',
    workStartHour: parseInt(process.env.WORK_START_HOUR || '9', 10),
    workEndHour: parseInt(process.env.WORK_END_HOUR || '18', 10),
  },
  ignoreApps: (process.env.IGNORE_APPS || 'Spotify,WhatsApp,YouTube,Netflix,Music').split(',').map(app => app.trim()),
  gitRepos: (process.env.GIT_REPOS || '').split(',').map(repo => repo.trim()).filter(Boolean),
  ai: {
    openaiApiKey: process.env.OPENAI_API_KEY,
    openaiModel: process.env.OPENAI_MODEL || 'gpt-4',
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    retentionDays: parseInt(process.env.LOG_RETENTION_DAYS || '7', 10),
  },
  paths: {
    logs: path.join(process.cwd(), 'logs'),
    data: path.join(process.cwd(), 'data'),
    screenshots: path.join(process.cwd(), 'data', 'screenshots'),
  },
};

export default config;




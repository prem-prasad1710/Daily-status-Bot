import simpleGit, { SimpleGit, LogResult } from 'simple-git';
import fs from 'fs';
import path from 'path';
import config from '../config/config';
import logger from '../utils/logger';
import { GitActivity, GitCommit } from '../types/activity';

export class GitCollector {
  private gitActivities: GitActivity[] = [];

  /**
   * Collect Git activity from configured repositories
   */
  public async collectGitActivity(): Promise<GitActivity[]> {
    const activities: GitActivity[] = [];

    for (const repoPath of config.gitRepos) {
      if (!fs.existsSync(repoPath)) {
        logger.warn(`Git repository not found: ${repoPath}`);
        continue;
      }

      try {
        const activity = await this.analyzeRepository(repoPath);
        if (activity) {
          activities.push(activity);
        }
      } catch (error: any) {
        logger.error(`Error analyzing git repo ${repoPath}: ${error.message}`);
      }
    }

    return activities;
  }

  /**
   * Analyze a single Git repository
   */
  private async analyzeRepository(repoPath: string): Promise<GitActivity | null> {
    try {
      const git: SimpleGit = simpleGit(repoPath);

      // Check if it's a valid git repository
      const isRepo = await git.checkIsRepo();
      if (!isRepo) {
        logger.warn(`Not a git repository: ${repoPath}`);
        return null;
      }

      // Get today's date range
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Get commits from today
      const log: LogResult = await git.log({
        '--since': today.toISOString(),
        '--until': tomorrow.toISOString(),
        '--author': await this.getGitUserEmail(git),
      });

      if (!log.all || log.all.length === 0) {
        return null;
      }

      // Get current branch
      const currentBranch = await git.branchLocal();
      const branches = [currentBranch.current];

      // Get all branches worked on today (from commits)
      const branchesFromCommits = await this.getBranchesFromCommits(git, log);
      branches.push(...branchesFromCommits);

      // Parse commits
      const commits: GitCommit[] = log.all.map(commit => ({
        hash: commit.hash,
        message: commit.message,
        author: commit.author_name,
        date: new Date(commit.date),
        filesChanged: this.parseFilesChanged(commit.diff?.files || []),
      }));

      // Get all files changed today
      const filesChanged = await this.getFilesChangedToday(git);

      const activity: GitActivity = {
        timestamp: new Date(),
        repo: path.basename(repoPath),
        commits,
        branches: [...new Set(branches)], // Remove duplicates
        filesChanged,
      };

      return activity;
    } catch (error: any) {
      logger.error(`Error in analyzeRepository: ${error.message}`);
      return null;
    }
  }

  /**
   * Get git user email
   */
  private async getGitUserEmail(git: SimpleGit): Promise<string> {
    try {
      const email = await git.getConfig('user.email');
      return email.value || '';
    } catch {
      return '';
    }
  }

  /**
   * Get branches from commits
   */
  private async getBranchesFromCommits(git: SimpleGit, log: LogResult): Promise<string[]> {
    const branches: string[] = [];
    
    try {
      for (const commit of log.all) {
        const branchResult = await git.raw(['branch', '--contains', commit.hash]);
        const branchNames = branchResult
          .split('\n')
          .map(b => b.trim().replace(/^\*\s*/, ''))
          .filter(Boolean);
        branches.push(...branchNames);
      }
    } catch (error) {
      logger.debug('Could not get branches from commits');
    }

    return branches;
  }

  /**
   * Get files changed today
   */
  private async getFilesChangedToday(git: SimpleGit): Promise<string[]> {
    try {
      const status = await git.status();
      const modifiedFiles = [
        ...status.modified,
        ...status.created,
        ...status.renamed.map(r => r.to),
      ];

      return modifiedFiles;
    } catch {
      return [];
    }
  }

  /**
   * Parse files changed from diff
   */
  private parseFilesChanged(files: any[]): number {
    return files.length;
  }

  /**
   * Save Git activities
   */
  public async saveGitActivities(activities: GitActivity[]): Promise<void> {
    if (activities.length === 0) {
      return;
    }

    try {
      const today = new Date().toISOString().split('T')[0];
      const filename = path.join(config.paths.data, `git-${today}.json`);

      fs.writeFileSync(filename, JSON.stringify(activities, null, 2));
      logger.info(`Saved Git activities to ${filename}`);
    } catch (error: any) {
      logger.error(`Error saving Git activities: ${error.message}`);
    }
  }

  /**
   * Get Git activities for a specific date
   */
  public getGitActivitiesForDate(date: string): GitActivity[] {
    try {
      const filename = path.join(config.paths.data, `git-${date}.json`);
      if (!fs.existsSync(filename)) {
        return [];
      }

      const content = fs.readFileSync(filename, 'utf-8');
      return JSON.parse(content);
    } catch (error: any) {
      logger.error(`Error reading Git activities: ${error.message}`);
      return [];
    }
  }
}




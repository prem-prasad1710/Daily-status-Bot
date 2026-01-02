import { ActivityLog, GitActivity, WorkSession, WorkSummary } from '../types/activity';
import config from '../config/config';
import logger from '../utils/logger';

export class WorkAnalyzer {
  /**
   * Analyze work session and generate intelligent insights
   */
  public analyzeWorkSession(activities: ActivityLog[], gitActivities: GitActivity[]): WorkSession {
    const date = new Date().toISOString().split('T')[0];
    
    // Filter out noise and group related activities
    const meaningfulActivities = this.filterMeaningfulActivities(activities);
    const totalWorkTime = this.calculateWorkTime(meaningfulActivities);

    return {
      date,
      activities: meaningfulActivities,
      gitActivities,
      totalWorkTime,
    };
  }

  /**
   * Generate work summary from session data
   */
  public generateSummary(session: WorkSession): WorkSummary {
    const completed = this.extractCompletedWork(session);
    const inProgress = this.extractInProgressWork(session);
    const blockers = this.detectBlockers(session);
    const toolsUsed = this.extractToolsUsed(session);
    const planForTomorrow = this.generatePlanForTomorrow(inProgress);

    return {
      date: session.date,
      completed,
      inProgress,
      blockers,
      toolsUsed,
      planForTomorrow,
      totalWorkTime: session.totalWorkTime,
    };
  }

  /**
   * Filter out noise and keep only meaningful activities
   */
  private filterMeaningfulActivities(activities: ActivityLog[]): ActivityLog[] {
    return activities.filter(activity => {
      // Filter out very short activities (< 30 seconds)
      if (activity.duration < 30) {
        return false;
      }

      // Filter out ignored apps
      const appLower = activity.app.toLowerCase();
      const isIgnored = config.ignoreApps.some(ignored => 
        appLower.includes(ignored.toLowerCase())
      );

      return !isIgnored;
    });
  }

  /**
   * Calculate total work time in minutes
   */
  private calculateWorkTime(activities: ActivityLog[]): number {
    const totalSeconds = activities.reduce((sum, activity) => sum + activity.duration, 0);
    return Math.round(totalSeconds / 60);
  }

  /**
   * Extract completed work from activities
   */
  private extractCompletedWork(session: WorkSession): string[] {
    const completed: Set<string> = new Set();

    // Analyze Git commits
    for (const gitActivity of session.gitActivities) {
      for (const commit of gitActivity.commits) {
        const task = this.inferTaskFromCommit(commit.message);
        if (task) {
          completed.add(task);
        }
      }
    }

    // Analyze activities for completion patterns
    const activityGroups = this.groupActivitiesByContext(session.activities);
    for (const [context, activities] of Object.entries(activityGroups)) {
      const totalTime = activities.reduce((sum, a) => sum + a.duration, 0);
      
      // If spent significant time (> 30 minutes), likely completed something
      if (totalTime > 1800) {
        const task = this.inferTaskFromContext(context, activities);
        if (task) {
          completed.add(task);
        }
      }
    }

    return Array.from(completed);
  }

  /**
   * Extract in-progress work
   */
  private extractInProgressWork(session: WorkSession): string[] {
    const inProgress: Set<string> = new Set();

    // Recent activities that aren't completed
    const activityGroups = this.groupActivitiesByContext(session.activities);
    for (const [context, activities] of Object.entries(activityGroups)) {
      const totalTime = activities.reduce((sum, a) => sum + a.duration, 0);
      
      // If spent moderate time (10-30 minutes), likely in progress
      if (totalTime > 600 && totalTime <= 1800) {
        const task = this.inferTaskFromContext(context, activities);
        if (task) {
          inProgress.add(task);
        }
      }
    }

    // Git branches without merged commits
    for (const gitActivity of session.gitActivities) {
      for (const branch of gitActivity.branches) {
        if (branch !== 'main' && branch !== 'master' && branch !== 'develop') {
          const task = this.inferTaskFromBranch(branch);
          if (task) {
            inProgress.add(task);
          }
        }
      }
    }

    return Array.from(inProgress);
  }

  /**
   * Detect potential blockers
   */
  private detectBlockers(session: WorkSession): string[] {
    const blockers: Set<string> = new Set();

    // Look for repeated context switches (possible blocker)
    const activityGroups = this.groupActivitiesByContext(session.activities);
    for (const [context, activities] of Object.entries(activityGroups)) {
      // If same context appears multiple times with breaks, might be a blocker
      const switches = this.countContextSwitches(context, session.activities);
      if (switches > 3) {
        const blocker = `Repeated context switches on: ${this.cleanContext(context)}`;
        blockers.add(blocker);
      }
    }

    // Look for documentation/search patterns (might indicate blocked)
    const searchActivities = session.activities.filter(a => 
      a.app.toLowerCase().includes('chrome') || 
      a.app.toLowerCase().includes('safari') ||
      a.app.toLowerCase().includes('firefox')
    );

    const searchTitles = searchActivities.map(a => a.title.toLowerCase());
    const errorSearches = searchTitles.filter(t => 
      t.includes('error') || 
      t.includes('bug') || 
      t.includes('issue') ||
      t.includes('stack overflow')
    );

    if (errorSearches.length > 5) {
      blockers.add('Debugging/troubleshooting session detected');
    }

    return Array.from(blockers);
  }

  /**
   * Extract tools used
   */
  private extractToolsUsed(session: WorkSession): string[] {
    const tools: Set<string> = new Set();

    // Common development tools
    const toolMap: Record<string, string> = {
      'code': 'VS Code',
      'visual studio code': 'VS Code',
      'terminal': 'Terminal',
      'iterm': 'Terminal',
      'chrome': 'Chrome',
      'postman': 'Postman',
      'docker': 'Docker',
      'figma': 'Figma',
      'slack': 'Slack',
      'notion': 'Notion',
      'jira': 'Jira',
      'github': 'GitHub',
      'gitlab': 'GitLab',
    };

    for (const activity of session.activities) {
      const appLower = activity.app.toLowerCase();
      for (const [key, value] of Object.entries(toolMap)) {
        if (appLower.includes(key)) {
          tools.add(value);
        }
      }

      // Check title for additional tools
      const titleLower = activity.title.toLowerCase();
      for (const [key, value] of Object.entries(toolMap)) {
        if (titleLower.includes(key)) {
          tools.add(value);
        }
      }
    }

    return Array.from(tools);
  }

  /**
   * Generate plan for tomorrow based on in-progress work
   */
  private generatePlanForTomorrow(inProgress: string[]): string[] {
    const plan: string[] = [];

    if (inProgress.length > 0) {
      plan.push(`Continue work on: ${inProgress[0]}`);
    }

    // Default plans
    if (plan.length === 0) {
      plan.push('Review priorities and plan tasks');
    }

    return plan;
  }

  /**
   * Group activities by context (app + general topic)
   */
  private groupActivitiesByContext(activities: ActivityLog[]): Record<string, ActivityLog[]> {
    const groups: Record<string, ActivityLog[]> = {};

    for (const activity of activities) {
      const context = `${activity.app}:${this.extractGeneralTopic(activity.title)}`;
      if (!groups[context]) {
        groups[context] = [];
      }
      groups[context].push(activity);
    }

    return groups;
  }

  /**
   * Extract general topic from title
   */
  private extractGeneralTopic(title: string): string {
    // Extract file name, repo name, or main subject
    const parts = title.split(/[\/\-\|]/);
    if (parts.length > 0) {
      return parts[0].trim();
    }
    return title.substring(0, 50);
  }

  /**
   * Infer task from commit message
   */
  private inferTaskFromCommit(message: string): string | null {
    // Clean up commit message
    const cleaned = message
      .replace(/^(feat|fix|chore|docs|style|refactor|test):/i, '')
      .trim();

    if (cleaned.length < 10) {
      return null;
    }

    // Capitalize first letter
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  /**
   * Infer task from activity context
   */
  private inferTaskFromContext(context: string, activities: ActivityLog[]): string | null {
    const [app, topic] = context.split(':');
    
    // Get most common title in this context
    const titles = activities.map(a => a.title);
    const mostCommon = this.getMostCommonString(titles);

    if (!mostCommon) {
      return null;
    }

    // Extract meaningful parts
    const cleaned = this.cleanContext(mostCommon);
    
    if (cleaned.length < 10) {
      return null;
    }

    return `Working on ${cleaned} in ${app}`;
  }

  /**
   * Infer task from branch name
   */
  private inferTaskFromBranch(branch: string): string | null {
    // Convert branch name to readable format
    const cleaned = branch
      .replace(/[_-]/g, ' ')
      .replace(/^(feature|feat|fix|bugfix|hotfix)\//i, '')
      .trim();

    if (cleaned.length < 5) {
      return null;
    }

    return `Branch: ${cleaned}`;
  }

  /**
   * Count context switches
   */
  private countContextSwitches(context: string, activities: ActivityLog[]): number {
    let switches = 0;
    let lastWasContext = false;

    for (const activity of activities) {
      const activityContext = `${activity.app}:${this.extractGeneralTopic(activity.title)}`;
      const isContext = activityContext === context;

      if (isContext && !lastWasContext) {
        switches++;
      }

      lastWasContext = isContext;
    }

    return switches;
  }

  /**
   * Get most common string from array
   */
  private getMostCommonString(strings: string[]): string | null {
    if (strings.length === 0) {
      return null;
    }

    const counts: Record<string, number> = {};
    for (const str of strings) {
      counts[str] = (counts[str] || 0) + 1;
    }

    let maxCount = 0;
    let mostCommon = strings[0];

    for (const [str, count] of Object.entries(counts)) {
      if (count > maxCount) {
        maxCount = count;
        mostCommon = str;
      }
    }

    return mostCommon;
  }

  /**
   * Clean context string for display
   */
  private cleanContext(context: string): string {
    return context
      .replace(/[^\w\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 60);
  }
}




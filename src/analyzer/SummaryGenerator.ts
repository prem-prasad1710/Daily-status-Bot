import { WorkSummary } from '../types/activity';
import config from '../config/config';
import logger from '../utils/logger';
import axios from 'axios';

export class SummaryGenerator {
  /**
   * Generate professional summary text from work summary
   */
  public async generateProfessionalSummary(summary: WorkSummary): Promise<string> {
    // Use AI if configured, otherwise use template-based
    if (config.ai.openaiApiKey) {
      return await this.generateAISummary(summary);
    }

    return this.generateTemplateSummary(summary);
  }

  /**
   * Generate summary using AI (OpenAI)
   */
  private async generateAISummary(summary: WorkSummary): Promise<string> {
    try {
      const prompt = this.buildPrompt(summary);

      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: config.ai.openaiModel,
          messages: [
            {
              role: 'system',
              content: 'You are a senior software engineer writing a daily status update. Be concise, professional, and natural. Avoid robotic language.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 500,
        },
        {
          headers: {
            'Authorization': `Bearer ${config.ai.openaiApiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const generatedText = response.data.choices[0].message.content.trim();
      logger.info('Generated AI summary');
      return generatedText;
    } catch (error: any) {
      logger.error(`Error generating AI summary: ${error.message}`);
      // Fallback to template
      return this.generateTemplateSummary(summary);
    }
  }

  /**
   * Build prompt for AI
   */
  private buildPrompt(summary: WorkSummary): string {
    return `Generate a professional daily status update based on this data:

Work Completed:
${summary.completed.map(item => `- ${item}`).join('\n') || '- (No completed items detected)'}

In Progress:
${summary.inProgress.map(item => `- ${item}`).join('\n') || '- (Nothing currently in progress)'}

Blockers:
${summary.blockers.length > 0 ? summary.blockers.map(item => `- ${item}`).join('\n') : '- None'}

Tools Used: ${summary.toolsUsed.join(', ')}
Total Work Time: ${this.formatWorkTime(summary.totalWorkTime)}

Generate a natural, human-sounding summary that:
1. Sounds like a senior engineer wrote it
2. Is concise and to the point
3. Groups related tasks logically
4. Avoids buzzwords and corporate jargon
5. Includes a brief plan for tomorrow

Format as bullet points under clear sections.`;
  }

  /**
   * Generate template-based summary
   */
  private generateTemplateSummary(summary: WorkSummary): string {
    let output = '';

    // Work Completed
    output += '**Work Completed:**\n';
    if (summary.completed.length > 0) {
      const grouped = this.groupAndDeduplicate(summary.completed);
      for (const item of grouped) {
        output += `• ${item}\n`;
      }
    } else {
      output += '• Continued ongoing development work\n';
    }

    output += '\n';

    // In Progress
    output += '**In Progress:**\n';
    if (summary.inProgress.length > 0) {
      const grouped = this.groupAndDeduplicate(summary.inProgress);
      for (const item of grouped) {
        output += `• ${item}\n`;
      }
    } else {
      output += '• Will update priorities for tomorrow\n';
    }

    output += '\n';

    // Blockers
    if (summary.blockers.length > 0) {
      output += '**Blockers:**\n';
      for (const blocker of summary.blockers) {
        output += `• ${blocker}\n`;
      }
      output += '\n';
    }

    // Plan for Tomorrow
    output += '**Plan for Tomorrow:**\n';
    if (summary.planForTomorrow.length > 0) {
      for (const plan of summary.planForTomorrow) {
        output += `• ${plan}\n`;
      }
    } else if (summary.inProgress.length > 0) {
      output += `• Continue: ${summary.inProgress[0]}\n`;
    } else {
      output += '• Review priorities and plan next tasks\n';
    }

    output += '\n';

    // Footer with metadata
    output += `_Tools: ${summary.toolsUsed.join(', ') || 'Various'} | `;
    output += `Time: ${this.formatWorkTime(summary.totalWorkTime)}_`;

    return output;
  }

  /**
   * Group and deduplicate similar items
   */
  private groupAndDeduplicate(items: string[]): string[] {
    const unique = new Set<string>();
    const normalized = new Map<string, string>();

    for (const item of items) {
      const cleaned = item.toLowerCase().trim();
      if (!normalized.has(cleaned)) {
        normalized.set(cleaned, item);
        unique.add(item);
      }
    }

    return Array.from(unique).slice(0, 8); // Limit to 8 items
  }

  /**
   * Format work time
   */
  private formatWorkTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours === 0) {
      return `${mins}m`;
    } else if (mins === 0) {
      return `${hours}h`;
    } else {
      return `${hours}h ${mins}m`;
    }
  }

  /**
   * Generate email subject
   */
  public generateSubject(): string {
    const date = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    return `Daily Status Update – ${date} | ${config.email.yourName}`;
  }

  /**
   * Generate email body
   */
  public generateEmailBody(summary: string): string {
    return `Hi ${config.email.managerName},

Here's my update for today:

${summary}

Regards,
${config.email.yourName}`;
  }
}




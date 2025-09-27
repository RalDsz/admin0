import * as cron from 'node-cron';
import { forumAnalysisService } from './ai-analysis';

class SchedulerService {
  private isRunning = false;
  private task: cron.ScheduledTask | null = null;

  start(): void {
    if (this.isRunning) {
      console.log('Scheduler is already running');
      return;
    }

    console.log('Starting forum analysis scheduler...');
    
    // Run every hour at minute 0
    this.task = cron.schedule('0 * * * *', async () => {
      console.log('Running scheduled forum analysis...');
      try {
        await forumAnalysisService.analyzeForumContent();
        console.log('Scheduled forum analysis completed');
      } catch (error) {
        console.error('Scheduled forum analysis failed:', error);
      }
    });

    // Start the task
    this.task.start();
    this.isRunning = true;
    
    // Run immediately on startup
    this.runAnalysisNow();
    
    console.log('Forum analysis scheduler started - will run every hour');
  }

  stop(): void {
    if (this.task) {
      this.task.stop();
      this.task = null;
    }
    this.isRunning = false;
    console.log('Forum analysis scheduler stopped');
  }

  async runAnalysisNow(): Promise<void> {
    console.log('Running immediate forum analysis...');
    try {
      await forumAnalysisService.analyzeForumContent();
      console.log('Immediate forum analysis completed');
    } catch (error) {
      console.error('Immediate forum analysis failed:', error);
    }
  }

  getStatus(): { isRunning: boolean; nextRun?: string } {
    return {
      isRunning: this.isRunning,
      nextRun: this.isRunning ? 'Every hour at minute 0' : undefined
    };
  }
}

// Export singleton instance
export const schedulerService = new SchedulerService();

// Auto-start in production
if (process.env.NODE_ENV === 'production') {
  schedulerService.start();
}

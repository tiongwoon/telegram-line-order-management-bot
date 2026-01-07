import { dealService } from './dealService';
import { notificationService } from './notificationService';
import { lineBotService } from '../bots/line/handlers/dealRelayHandler';
import { logger } from '../utils/logger';
import { DealStatus } from '../config/constants';

export class SchedulerService {
  private reminderInterval: NodeJS.Timeout | null = null;
  private expiryInterval: NodeJS.Timeout | null = null;

  start(): void {
    // Check for reminders every 30 minutes
    this.reminderInterval = setInterval(() => {
      this.checkAndSendReminders();
    }, 30 * 60 * 1000);

    // Check for expired deals every hour
    this.expiryInterval = setInterval(() => {
      this.checkAndExpireDeals();
    }, 60 * 60 * 1000);

    // Run immediately on start
    this.checkAndSendReminders();
    this.checkAndExpireDeals();

    logger.info('Scheduler service started');
  }

  stop(): void {
    if (this.reminderInterval) {
      clearInterval(this.reminderInterval);
    }
    if (this.expiryInterval) {
      clearInterval(this.expiryInterval);
    }

    logger.info('Scheduler service stopped');
  }

  private async checkAndSendReminders(): Promise<void> {
    try {
      const dealsNeedingReminder = await dealService.getDealsNeedingReminder();

      logger.info(`Found ${dealsNeedingReminder.length} deals needing reminder`);

      for (const deal of dealsNeedingReminder) {
        try {
          await lineBotService.sendReminderToSuppliers(deal);
          logger.info(`Sent reminder for deal ${deal._id}`);
        } catch (error) {
          logger.error(`Failed to send reminder for deal ${deal._id}:`, error);
        }
      }
    } catch (error) {
      logger.error('Error in checkAndSendReminders:', error);
    }
  }

  private async checkAndExpireDeals(): Promise<void> {
    try {
      const expiredDeals = await dealService.getExpiredDeals();

      logger.info(`Found ${expiredDeals.length} expired deals`);

      for (const deal of expiredDeals) {
        try {
          // Mark as expired
          await dealService.expireDeal(deal._id.toString());

          // Notify customer
          await notificationService.sendTelegramMessage(
            deal.customerTelegramId,
            `Your order #${deal._id.toString().substring(0, 8)} has expired as suppliers did not respond in time. Please create a new order if you still need these items.`
          );

          logger.info(`Expired deal ${deal._id}`);
        } catch (error) {
          logger.error(`Failed to expire deal ${deal._id}:`, error);
        }
      }
    } catch (error) {
      logger.error('Error in checkAndExpireDeals:', error);
    }
  }
}

export const schedulerService = new SchedulerService();

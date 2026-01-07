import { Client as LineClient } from '@line/bot-sdk';
import { config } from '../../../config';
import { IDeal } from '../../../database/models/Deal';
import { dealService } from '../../../services/dealService';
import { notificationService } from '../../../services/notificationService';
import { createDealFlexMessage, createReminderFlexMessage } from '../templates';
import { logger } from '../../../utils/logger';

export class LineBotService {
  private client: LineClient;

  constructor() {
    this.client = new LineClient({
      channelAccessToken: config.line.channelAccessToken,
    });

    // Set client for notification service
    notificationService.setLineClient(this.client);
  }

  async relayDealToSuppliers(deal: IDeal): Promise<void> {
    try {
      const flexMessage = createDealFlexMessage(deal);

      const result = await this.client.pushMessage(config.line.supplierGroupId, flexMessage);

      if (result.messageId) {
        // Update deal with Line message ID
        await dealService.markAsSentToSuppliers(deal._id.toString(), result.messageId);
        logger.info(`Relayed deal ${deal._id} to suppliers`);
      }
    } catch (error) {
      logger.error('Error relaying deal to suppliers:', error);
      throw error;
    }
  }

  async sendReminderToSuppliers(deal: IDeal): Promise<void> {
    try {
      const flexMessage = createReminderFlexMessage(deal);

      await this.client.pushMessage(config.line.supplierGroupId, flexMessage);

      // Mark reminder as sent
      await dealService.markReminderSent(deal._id.toString());

      logger.info(`Sent reminder for deal ${deal._id} to suppliers`);
    } catch (error) {
      logger.error('Error sending reminder to suppliers:', error);
      throw error;
    }
  }

  getClient(): LineClient {
    return this.client;
  }
}

export const lineBotService = new LineBotService();

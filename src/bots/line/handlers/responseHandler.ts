import { WebhookEvent, PostbackEvent, MessageEvent, Client as LineClient } from '@line/bot-sdk';
import { dealService } from '../../../services/dealService';
import { notificationService } from '../../../services/notificationService';
import { Messages } from '../../../config/constants';
import { logger } from '../../../utils/logger';

export class LineResponseHandler {
  constructor(private client: LineClient) {}

  async handleWebhookEvent(event: WebhookEvent): Promise<void> {
    try {
      if (event.type === 'postback') {
        await this.handlePostback(event);
      } else if (event.type === 'message' && event.message.type === 'text') {
        await this.handleMessage(event);
      }
    } catch (error) {
      logger.error('Error handling Line webhook event:', error);
    }
  }

  private async handlePostback(event: PostbackEvent): Promise<void> {
    const data = event.postback.data;
    const [action, dealId] = data.split(':');

    // Get supplier info
    const supplierProfile = await this.client.getProfile(event.source.userId!);
    const supplierName = supplierProfile.displayName;

    if (action === 'accept_deal') {
      await this.acceptDeal(dealId, supplierName);
    } else if (action === 'reject_deal') {
      await this.rejectDeal(dealId, supplierName);
    }
  }

  private async handleMessage(event: MessageEvent): Promise<void> {
    // Handle text messages as potential responses
    // This is a fallback if suppliers respond with text instead of buttons
    const text = (event.message as any).text;
    const textLower = text.toLowerCase();

    // Try to extract deal ID and action from text
    const acceptMatch = textLower.match(/accept.*#?(\w+)/);
    const rejectMatch = textLower.match(/reject.*#?(\w+)/);

    if (acceptMatch) {
      const dealId = acceptMatch[1];
      const supplierProfile = await this.client.getProfile(event.source.userId!);
      await this.acceptDeal(dealId, supplierProfile.displayName, text);
    } else if (rejectMatch) {
      const dealId = rejectMatch[1];
      const supplierProfile = await this.client.getProfile(event.source.userId!);
      await this.rejectDeal(dealId, supplierProfile.displayName, text);
    }
  }

  private async acceptDeal(dealId: string, supplierName: string, response?: string): Promise<void> {
    try {
      const deal = await dealService.acceptDeal(dealId, supplierName, response);

      if (!deal) {
        logger.warn(`Deal ${dealId} not found for acceptance`);
        return;
      }

      // Notify Line group
      await this.client.pushMessage(deal.lineMessageId || '', {
        type: 'text',
        text: `✅ Order #${dealId} ACCEPTED by ${supplierName}`,
      });

      // Notify customer on Telegram
      const message = Messages.DEAL_ACCEPTED.replace('{dealId}', dealId.substring(0, 8)).replace(
        '{supplier}',
        supplierName
      );

      if (response) {
        await notificationService.sendTelegramMessage(
          deal.customerTelegramId,
          `${message}\n\nSupplier note: ${response}`
        );
      } else {
        await notificationService.sendTelegramMessage(deal.customerTelegramId, message);
      }

      logger.info(`Deal ${dealId} accepted by ${supplierName}`);
    } catch (error) {
      logger.error('Error in acceptDeal:', error);
    }
  }

  private async rejectDeal(dealId: string, supplierName: string, response?: string): Promise<void> {
    try {
      const deal = await dealService.rejectDeal(dealId, supplierName, response);

      if (!deal) {
        logger.warn(`Deal ${dealId} not found for rejection`);
        return;
      }

      // Notify Line group
      await this.client.pushMessage(deal.lineMessageId || '', {
        type: 'text',
        text: `❌ Order #${dealId} REJECTED by ${supplierName}`,
      });

      // Notify customer on Telegram
      const message = Messages.DEAL_REJECTED.replace('{dealId}', dealId.substring(0, 8)).replace(
        '{reason}',
        response || 'Not available'
      );

      await notificationService.sendTelegramMessage(deal.customerTelegramId, message);

      logger.info(`Deal ${dealId} rejected by ${supplierName}`);
    } catch (error) {
      logger.error('Error in rejectDeal:', error);
    }
  }
}

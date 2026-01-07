import TelegramBot from 'node-telegram-bot-api';
import { Client as LineClient } from '@line/bot-sdk';
import { config } from '../config';
import { logger } from '../utils/logger';

export class NotificationService {
  private telegramBot: TelegramBot | null = null;
  private lineClient: LineClient | null = null;

  setTelegramBot(bot: TelegramBot): void {
    this.telegramBot = bot;
  }

  setLineClient(client: LineClient): void {
    this.lineClient = client;
  }

  async sendTelegramMessage(
    chatId: string | number,
    message: string,
    options?: TelegramBot.SendMessageOptions
  ): Promise<TelegramBot.Message | null> {
    try {
      if (!this.telegramBot) {
        throw new Error('Telegram bot not initialized');
      }

      return await this.telegramBot.sendMessage(chatId, message, options);
    } catch (error) {
      logger.error('Error sending Telegram message:', error);
      return null;
    }
  }

  async sendLineMessage(message: string): Promise<string | null> {
    try {
      if (!this.lineClient) {
        throw new Error('Line client not initialized');
      }

      const result = await this.lineClient.pushMessage(config.line.supplierGroupId, {
        type: 'text',
        text: message,
      });

      logger.info('Sent message to Line group');
      return result.messageId || null;
    } catch (error) {
      logger.error('Error sending Line message:', error);
      return null;
    }
  }

  async sendLineFlexMessage(altText: string, contents: any): Promise<string | null> {
    try {
      if (!this.lineClient) {
        throw new Error('Line client not initialized');
      }

      const result = await this.lineClient.pushMessage(config.line.supplierGroupId, {
        type: 'flex',
        altText,
        contents,
      });

      logger.info('Sent flex message to Line group');
      return result.messageId || null;
    } catch (error) {
      logger.error('Error sending Line flex message:', error);
      return null;
    }
  }

  async editTelegramMessage(
    chatId: string | number,
    messageId: number,
    newText: string,
    options?: TelegramBot.EditMessageTextOptions
  ): Promise<boolean> {
    try {
      if (!this.telegramBot) {
        throw new Error('Telegram bot not initialized');
      }

      await this.telegramBot.editMessageText(newText, {
        chat_id: chatId,
        message_id: messageId,
        ...options,
      });

      return true;
    } catch (error) {
      logger.error('Error editing Telegram message:', error);
      return false;
    }
  }

  async deleteTelegramMessage(chatId: string | number, messageId: number): Promise<boolean> {
    try {
      if (!this.telegramBot) {
        throw new Error('Telegram bot not initialized');
      }

      await this.telegramBot.deleteMessage(chatId, messageId.toString());
      return true;
    } catch (error) {
      logger.error('Error deleting Telegram message:', error);
      return false;
    }
  }
}

export const notificationService = new NotificationService();

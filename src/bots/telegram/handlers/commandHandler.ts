import TelegramBot from 'node-telegram-bot-api';
import { Commands, Messages } from '../../../config/constants';
import { catalogService } from '../../../services/catalogService';
import { dealService } from '../../../services/dealService';
import { conversationService } from '../../../services/conversationService';
import { createCatalogKeyboard, createMainMenuKeyboard } from '../keyboards';
import { formatDealForCustomer } from '../../../utils/formatters';
import { logger } from '../../../utils/logger';

export class CommandHandler {
  constructor(private bot: TelegramBot) {}

  async handleStart(msg: TelegramBot.Message): Promise<void> {
    const chatId = msg.chat.id;

    try {
      await conversationService.clearContext(chatId.toString());

      await this.bot.sendMessage(chatId, Messages.WELCOME, {
        reply_markup: createMainMenuKeyboard(),
      });
    } catch (error) {
      logger.error('Error in handleStart:', error);
      await this.bot.sendMessage(chatId, 'An error occurred. Please try again.');
    }
  }

  async handleHelp(msg: TelegramBot.Message): Promise<void> {
    const chatId = msg.chat.id;

    try {
      await this.bot.sendMessage(chatId, Messages.HELP, {
        reply_markup: createMainMenuKeyboard(),
      });
    } catch (error) {
      logger.error('Error in handleHelp:', error);
    }
  }

  async handleCatalog(msg: TelegramBot.Message): Promise<void> {
    const chatId = msg.chat.id;

    try {
      const items = await catalogService.getAllActiveItems();

      if (items.length === 0) {
        await this.bot.sendMessage(chatId, Messages.CATALOG_EMPTY);
        return;
      }

      const keyboard = createCatalogKeyboard(items);

      await this.bot.sendMessage(chatId, 'Select an item to add to your order:', {
        reply_markup: keyboard,
      });
    } catch (error) {
      logger.error('Error in handleCatalog:', error);
      await this.bot.sendMessage(chatId, 'An error occurred while fetching the catalog.');
    }
  }

  async handleNewDeal(msg: TelegramBot.Message): Promise<void> {
    const chatId = msg.chat.id;

    try {
      await conversationService.clearContext(chatId.toString());
      await conversationService.setState(chatId.toString(), 'building_deal');

      await this.bot.sendMessage(
        chatId,
        'Great! Tell me what you need, or use /catalog to browse available items.'
      );
    } catch (error) {
      logger.error('Error in handleNewDeal:', error);
      await this.bot.sendMessage(chatId, 'An error occurred. Please try again.');
    }
  }

  async handleMyDeals(msg: TelegramBot.Message): Promise<void> {
    const chatId = msg.chat.id;

    try {
      const deals = await dealService.getCustomerDeals(chatId.toString(), 5);

      if (deals.length === 0) {
        await this.bot.sendMessage(chatId, Messages.NO_DEALS);
        return;
      }

      await this.bot.sendMessage(chatId, 'Your recent orders:\n');

      for (const deal of deals) {
        const formattedDeal = formatDealForCustomer(deal);
        await this.bot.sendMessage(chatId, formattedDeal);
      }
    } catch (error) {
      logger.error('Error in handleMyDeals:', error);
      await this.bot.sendMessage(chatId, 'An error occurred while fetching your orders.');
    }
  }

  async handleCancel(msg: TelegramBot.Message): Promise<void> {
    const chatId = msg.chat.id;

    try {
      await conversationService.clearContext(chatId.toString());

      await this.bot.sendMessage(chatId, Messages.OPERATION_CANCELLED, {
        reply_markup: createMainMenuKeyboard(),
      });
    } catch (error) {
      logger.error('Error in handleCancel:', error);
    }
  }

  registerCommands(): void {
    this.bot.onText(/\/start/, (msg) => this.handleStart(msg));
    this.bot.onText(/\/help/, (msg) => this.handleHelp(msg));
    this.bot.onText(/\/catalog/, (msg) => this.handleCatalog(msg));
    this.bot.onText(/\/newdeal/, (msg) => this.handleNewDeal(msg));
    this.bot.onText(/\/mydeals/, (msg) => this.handleMyDeals(msg));
    this.bot.onText(/\/cancel/, (msg) => this.handleCancel(msg));
  }
}

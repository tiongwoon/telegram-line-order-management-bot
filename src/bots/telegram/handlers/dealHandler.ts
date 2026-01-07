import TelegramBot from 'node-telegram-bot-api';
import { dealService } from '../../../services/dealService';
import { customerService } from '../../../services/customerService';
import { conversationService } from '../../../services/conversationService';
import { createDealConfirmationKeyboard } from '../keyboards';
import { formatDealForCustomer } from '../../../utils/formatters';
import { CallbackActions, Messages } from '../../../config/constants';
import { logger } from '../../../utils/logger';
import { IDealItem } from '../../../database/models/Deal';

export class DealHandler {
  constructor(private bot: TelegramBot) {}

  async createAndConfirmDeal(chatId: number, msg: TelegramBot.Message): Promise<void> {
    try {
      const context = await conversationService.getContext(chatId.toString());

      if (!context.selectedItems || context.selectedItems.length === 0) {
        await this.bot.sendMessage(chatId, 'Your order is empty. Please add items first.');
        return;
      }

      // Get or create customer
      const customer = await customerService.findOrCreateCustomer(
        chatId.toString(),
        msg.from?.username,
        msg.from?.first_name
      );

      // Create deal
      const dealItems: IDealItem[] = context.selectedItems.map((item: any) => ({
        catalogItemId: item.catalogItemId,
        name: item.name,
        quantity: item.quantity,
        agreedPrice: item.price,
      }));

      const deal = await dealService.createDeal({
        customerId: customer._id.toString(),
        customerName: customer.name || customer.telegramUsername,
        customerTelegramId: chatId.toString(),
        items: dealItems,
        notes: context.notes,
        deliveryDate: context.deliveryDate,
        deliveryLocation: context.deliveryLocation,
      });

      // Store deal ID in context
      await conversationService.updateContext(chatId.toString(), {
        currentDealId: deal._id.toString(),
      });

      // Show deal summary with confirmation
      const summary = formatDealForCustomer(deal);
      const keyboard = createDealConfirmationKeyboard(deal._id.toString());

      await this.bot.sendMessage(chatId, `${summary}\n\nPlease confirm your order:`, {
        reply_markup: keyboard,
      });
    } catch (error) {
      logger.error('Error in createAndConfirmDeal:', error);
      await this.bot.sendMessage(chatId, 'An error occurred while creating your order.');
    }
  }

  async handleCallbackQuery(query: TelegramBot.CallbackQuery): Promise<void> {
    const chatId = query.message?.chat.id;
    const data = query.data;

    if (!chatId || !data) return;

    try {
      const [action, dealId] = data.split(':');

      if (action === CallbackActions.CONFIRM_DEAL) {
        await this.confirmDeal(chatId, dealId, query);
      } else if (action === CallbackActions.CANCEL_DEAL) {
        await this.cancelDeal(chatId, dealId, query);
      } else if (action === CallbackActions.ADD_ITEM) {
        await this.handleAddItem(chatId, dealId, query);
      } else if (data.startsWith('qty:')) {
        await this.handleQuantitySelection(chatId, data, query);
      } else if (data.startsWith('category:')) {
        await this.handleCategorySelection(chatId, data, query);
      }
    } catch (error) {
      logger.error('Error in handleCallbackQuery:', error);
      await this.bot.answerCallbackQuery(query.id, {
        text: 'An error occurred. Please try again.',
      });
    }
  }

  private async confirmDeal(
    chatId: number,
    dealId: string,
    query: TelegramBot.CallbackQuery
  ): Promise<void> {
    try {
      // Confirm the deal
      const deal = await dealService.confirmDeal(dealId);

      if (!deal) {
        await this.bot.answerCallbackQuery(query.id, { text: 'Deal not found.' });
        return;
      }

      // Send to suppliers (will be handled by Line bot)
      const { lineBotService } = await import('../../line/handlers/dealRelayHandler');
      await lineBotService.relayDealToSuppliers(deal);

      // Clear conversation context
      await conversationService.clearContext(chatId.toString());

      // Notify customer
      await this.bot.answerCallbackQuery(query.id, { text: 'Order confirmed!' });
      await this.bot.editMessageReplyMarkup(
        { inline_keyboard: [] },
        {
          chat_id: chatId,
          message_id: query.message?.message_id,
        }
      );

      await this.bot.sendMessage(chatId, Messages.DEAL_CONFIRMED);
    } catch (error) {
      logger.error('Error in confirmDeal:', error);
      await this.bot.answerCallbackQuery(query.id, {
        text: 'Failed to confirm order.',
      });
    }
  }

  private async cancelDeal(
    chatId: number,
    dealId: string,
    query: TelegramBot.CallbackQuery
  ): Promise<void> {
    try {
      await conversationService.clearContext(chatId.toString());

      await this.bot.answerCallbackQuery(query.id, { text: 'Order cancelled.' });
      await this.bot.editMessageReplyMarkup(
        { inline_keyboard: [] },
        {
          chat_id: chatId,
          message_id: query.message?.message_id,
        }
      );

      await this.bot.sendMessage(chatId, Messages.OPERATION_CANCELLED);
    } catch (error) {
      logger.error('Error in cancelDeal:', error);
    }
  }

  private async handleAddItem(
    chatId: number,
    itemId: string,
    query: TelegramBot.CallbackQuery
  ): Promise<void> {
    try {
      const { catalogService } = await import('../../../services/catalogService');
      const item = await catalogService.getItemById(itemId);

      if (!item) {
        await this.bot.answerCallbackQuery(query.id, { text: 'Item not found.' });
        return;
      }

      await this.bot.answerCallbackQuery(query.id);
      await this.bot.sendMessage(chatId, `How many ${item.name} do you want?`, {
        reply_markup: (await import('../keyboards')).createItemQuantityKeyboard(itemId),
      });
    } catch (error) {
      logger.error('Error in handleAddItem:', error);
    }
  }

  private async handleQuantitySelection(
    chatId: number,
    data: string,
    query: TelegramBot.CallbackQuery
  ): Promise<void> {
    try {
      const [_, itemId, qtyStr] = data.split(':');

      if (qtyStr === 'custom') {
        await this.bot.answerCallbackQuery(query.id);
        await this.bot.sendMessage(chatId, 'Please type the quantity you want:');
        // Store state waiting for custom quantity
        await conversationService.updateContext(chatId.toString(), {
          waitingForQuantity: itemId,
        });
        return;
      }

      const quantity = parseInt(qtyStr, 10);
      const { catalogService } = await import('../../../services/catalogService');
      const item = await catalogService.getItemById(itemId);

      if (!item) {
        await this.bot.answerCallbackQuery(query.id, { text: 'Item not found.' });
        return;
      }

      // Add to context
      const context = await conversationService.getContext(chatId.toString());
      const selectedItems = context.selectedItems || [];

      selectedItems.push({
        catalogItemId: item._id.toString(),
        name: item.name,
        quantity,
        price: item.price,
      });

      await conversationService.updateContext(chatId.toString(), {
        selectedItems,
      });

      await this.bot.answerCallbackQuery(query.id, { text: `Added ${quantity}x ${item.name}` });
      await this.bot.sendMessage(
        chatId,
        `Added ${quantity}x ${item.name} to your order!\n\nWhen do you need this delivered?`
      );

      await conversationService.setState(chatId.toString(), 'providing_timeline');
    } catch (error) {
      logger.error('Error in handleQuantitySelection:', error);
    }
  }

  private async handleCategorySelection(
    chatId: number,
    data: string,
    query: TelegramBot.CallbackQuery
  ): Promise<void> {
    try {
      const category = data.replace('category:', '');
      const { catalogService } = await import('../../../services/catalogService');
      const items = await catalogService.getItemsByCategory(category);

      if (items.length === 0) {
        await this.bot.answerCallbackQuery(query.id, {
          text: 'No items in this category.',
        });
        return;
      }

      await this.bot.answerCallbackQuery(query.id);
      const keyboard = (await import('../keyboards')).createCatalogKeyboard(items);
      await this.bot.sendMessage(chatId, `Items in ${category}:`, {
        reply_markup: keyboard,
      });
    } catch (error) {
      logger.error('Error in handleCategorySelection:', error);
    }
  }

  register(): void {
    this.bot.on('callback_query', (query) => this.handleCallbackQuery(query));
  }
}

export default DealHandler;

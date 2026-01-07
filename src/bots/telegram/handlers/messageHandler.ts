import TelegramBot from 'node-telegram-bot-api';
import { nlpService } from '../../../services/nlpService';
import { conversationService } from '../../../services/conversationService';
import { catalogService } from '../../../services/catalogService';
import { ConversationState } from '../../../config/constants';
import { createCatalogKeyboard, createItemQuantityKeyboard } from '../keyboards';
import { logger } from '../../../utils/logger';

export class MessageHandler {
  constructor(private bot: TelegramBot) {}

  async handleMessage(msg: TelegramBot.Message): Promise<void> {
    const chatId = msg.chat.id;
    const text = msg.text || '';

    // Ignore commands
    if (text.startsWith('/')) {
      return;
    }

    try {
      const currentState = await conversationService.getCurrentState(chatId.toString());
      const context = await conversationService.getContext(chatId.toString());

      // Handle different states
      if (currentState === ConversationState.PROVIDING_DELIVERY_INFO) {
        await this.handleDeliveryLocation(chatId, text);
        return;
      }

      if (currentState === ConversationState.PROVIDING_TIMELINE) {
        await this.handleDeliveryDate(chatId, text);
        return;
      }

      if (currentState === ConversationState.PROVIDING_NOTES) {
        await this.handleNotes(chatId, text);
        return;
      }

      // Parse customer message with NLP
      const parsed = await nlpService.parseCustomerMessage(text);

      switch (parsed.intent) {
        case 'browse_catalog':
          await this.handleBrowseCatalog(chatId);
          break;

        case 'create_order':
          await this.handleCreateOrder(chatId, msg, parsed);
          break;

        case 'check_status':
          await this.handleCheckStatus(chatId);
          break;

        default:
          await this.handleUnknownIntent(chatId, text);
          break;
      }
    } catch (error) {
      logger.error('Error in handleMessage:', error);
      await this.bot.sendMessage(
        chatId,
        "I'm having trouble understanding that. Could you try again or use /help?"
      );
    }
  }

  private async handleBrowseCatalog(chatId: number): Promise<void> {
    const items = await catalogService.getAllActiveItems();

    if (items.length === 0) {
      await this.bot.sendMessage(chatId, 'No items available right now.');
      return;
    }

    const keyboard = createCatalogKeyboard(items);
    await this.bot.sendMessage(chatId, 'Here are the available items:', {
      reply_markup: keyboard,
    });
  }

  private async handleCreateOrder(
    chatId: number,
    msg: TelegramBot.Message,
    parsed: any
  ): Promise<void> {
    if (!parsed.items || parsed.items.length === 0) {
      await this.bot.sendMessage(
        chatId,
        "I couldn't find those items in our catalog. Would you like to browse /catalog?"
      );
      return;
    }

    // Store items in context
    const selectedItems = parsed.items.map((item: any) => ({
      catalogItemId: item.catalogItem._id.toString(),
      name: item.catalogItem.name,
      quantity: item.quantity,
      price: item.catalogItem.price,
    }));

    await conversationService.updateContext(chatId.toString(), {
      selectedItems,
      deliveryDate: parsed.deliveryDate,
      deliveryLocation: parsed.deliveryLocation,
      notes: parsed.notes,
    });

    // Build order summary
    let summary = 'Great! I found these items:\n\n';
    let total = 0;

    selectedItems.forEach((item: any) => {
      const itemTotal = item.quantity * item.price;
      total += itemTotal;
      summary += `• ${item.quantity}x ${item.name} - $${item.price} each ($${itemTotal})\n`;
    });

    summary += `\nTotal: $${total}\n\n`;

    // Check what information we still need
    const needDeliveryDate = !parsed.deliveryDate;
    const needDeliveryLocation = !parsed.deliveryLocation;
    const needNotes = !parsed.notes;

    if (needDeliveryDate) {
      await this.bot.sendMessage(chatId, summary + 'When do you need this delivered?');
      await conversationService.setState(chatId.toString(), ConversationState.PROVIDING_TIMELINE);
    } else if (needDeliveryLocation) {
      await this.bot.sendMessage(chatId, summary + 'Where should this be delivered?');
      await conversationService.setState(
        chatId.toString(),
        ConversationState.PROVIDING_DELIVERY_INFO
      );
    } else if (needNotes) {
      await this.bot.sendMessage(
        chatId,
        summary + 'Any special requests or notes? (or type "none")'
      );
      await conversationService.setState(chatId.toString(), ConversationState.PROVIDING_NOTES);
    } else {
      // We have all info, proceed to deal handler
      await conversationService.setState(chatId.toString(), ConversationState.CONFIRMING_DEAL);
      const { default: DealHandler } = await import('./dealHandler');
      const dealHandler = new DealHandler(this.bot);
      await dealHandler.createAndConfirmDeal(chatId, msg);
    }
  }

  private async handleDeliveryDate(chatId: number, text: string): Promise<void> {
    await conversationService.updateContext(chatId.toString(), {
      deliveryDate: text,
    });

    const context = await conversationService.getContext(chatId.toString());

    if (!context.deliveryLocation) {
      await this.bot.sendMessage(chatId, 'Got it! Where should this be delivered?');
      await conversationService.setState(
        chatId.toString(),
        ConversationState.PROVIDING_DELIVERY_INFO
      );
    } else {
      await this.bot.sendMessage(chatId, 'Any special requests or notes? (or type "none")');
      await conversationService.setState(chatId.toString(), ConversationState.PROVIDING_NOTES);
    }
  }

  private async handleDeliveryLocation(chatId: number, text: string): Promise<void> {
    await conversationService.updateContext(chatId.toString(), {
      deliveryLocation: text,
    });

    await this.bot.sendMessage(chatId, 'Any special requests or notes? (or type "none")');
    await conversationService.setState(chatId.toString(), ConversationState.PROVIDING_NOTES);
  }

  private async handleNotes(chatId: number, text: string): Promise<void> {
    const notes = text.toLowerCase() === 'none' ? undefined : text;

    await conversationService.updateContext(chatId.toString(), {
      notes,
    });

    await conversationService.setState(chatId.toString(), ConversationState.CONFIRMING_DEAL);

    // Now create the deal
    const { default: DealHandler } = await import('./dealHandler');
    const dealHandler = new DealHandler(this.bot);
    await dealHandler.createAndConfirmDeal(chatId, { chat: { id: chatId } } as TelegramBot.Message);
  }

  private async handleCheckStatus(chatId: number): Promise<void> {
    // Redirect to /mydeals command
    this.bot.emit('text', { chat: { id: chatId }, text: '/mydeals' } as any);
  }

  private async handleUnknownIntent(chatId: number, text: string): Promise<void> {
    await this.bot.sendMessage(
      chatId,
      "I'm not sure what you're looking for. You can:\n" +
        '• Tell me what items you need\n' +
        '• Use /catalog to browse\n' +
        '• Use /help for more options'
    );
  }

  register(): void {
    this.bot.on('message', (msg) => {
      if (msg.text && !msg.text.startsWith('/')) {
        this.handleMessage(msg);
      }
    });
  }
}

export default MessageHandler;

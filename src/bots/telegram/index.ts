import TelegramBot from 'node-telegram-bot-api';
import { config } from '../../config';
import { CommandHandler } from './handlers/commandHandler';
import MessageHandler from './handlers/messageHandler';
import DealHandler from './handlers/dealHandler';
import { notificationService } from '../../services/notificationService';
import { logger } from '../../utils/logger';

export class TelegramBotService {
  private bot: TelegramBot;
  private commandHandler: CommandHandler;
  private messageHandler: MessageHandler;
  private dealHandler: DealHandler;

  constructor() {
    this.bot = new TelegramBot(config.telegram.botToken, {
      polling: true,
    });

    // Set bot for notification service
    notificationService.setTelegramBot(this.bot);

    // Initialize handlers
    this.commandHandler = new CommandHandler(this.bot);
    this.messageHandler = new MessageHandler(this.bot);
    this.dealHandler = new DealHandler(this.bot);

    this.setupErrorHandling();
  }

  private setupErrorHandling(): void {
    this.bot.on('polling_error', (error) => {
      logger.error('Telegram polling error:', error);
    });

    this.bot.on('error', (error) => {
      logger.error('Telegram bot error:', error);
    });
  }

  start(): void {
    // Register all handlers
    this.commandHandler.registerCommands();
    this.messageHandler.register();
    this.dealHandler.register();

    logger.info('Telegram bot started successfully');
  }

  stop(): void {
    this.bot.stopPolling();
    logger.info('Telegram bot stopped');
  }

  getBot(): TelegramBot {
    return this.bot;
  }
}

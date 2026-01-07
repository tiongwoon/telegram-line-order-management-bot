import { config, validateConfig } from './config';
import { connectDatabase, disconnectDatabase } from './database/connection';
import { TelegramBotService } from './bots/telegram';
import { LineWebhookServer } from './bots/line';
import { schedulerService } from './services/schedulerService';
import { logger } from './utils/logger';

class Application {
  private telegramBot: TelegramBotService | null = null;
  private lineWebhookServer: LineWebhookServer | null = null;

  async start(): Promise<void> {
    try {
      logger.info('Starting Telegram-Line Order Management Bot...');

      // Validate configuration
      validateConfig();
      logger.info('Configuration validated');

      // Connect to database
      await connectDatabase();

      // Start Telegram bot
      this.telegramBot = new TelegramBotService();
      this.telegramBot.start();

      // Start Line webhook server
      this.lineWebhookServer = new LineWebhookServer();
      this.lineWebhookServer.start();

      // Start scheduler for reminders and expirations
      schedulerService.start();

      logger.info('All services started successfully');
      logger.info('Bot is ready to receive messages!');

      // Setup graceful shutdown
      this.setupGracefulShutdown();
    } catch (error) {
      logger.error('Failed to start application:', error);
      process.exit(1);
    }
  }

  private setupGracefulShutdown(): void {
    const shutdown = async (signal: string) => {
      logger.info(`Received ${signal}, starting graceful shutdown...`);

      try {
        // Stop scheduler
        schedulerService.stop();

        // Stop Telegram bot
        if (this.telegramBot) {
          this.telegramBot.stop();
        }

        // Disconnect database
        await disconnectDatabase();

        logger.info('Graceful shutdown completed');
        process.exit(0);
      } catch (error) {
        logger.error('Error during shutdown:', error);
        process.exit(1);
      }
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  }
}

// Start the application
const app = new Application();
app.start();

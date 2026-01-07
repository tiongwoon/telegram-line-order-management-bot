import express, { Request, Response } from 'express';
import { middleware, WebhookEvent, Client as LineClient } from '@line/bot-sdk';
import { config } from '../../config';
import { LineResponseHandler } from './handlers/responseHandler';
import { logger } from '../../utils/logger';

export class LineWebhookServer {
  private app: express.Application;
  private client: LineClient;
  private responseHandler: LineResponseHandler;

  constructor() {
    this.app = express();

    this.client = new LineClient({
      channelAccessToken: config.line.channelAccessToken,
    });

    this.responseHandler = new LineResponseHandler(this.client);

    this.setupRoutes();
  }

  private setupRoutes(): void {
    // Health check endpoint
    this.app.get('/health', (req: Request, res: Response) => {
      res.json({ status: 'ok' });
    });

    // Line webhook endpoint
    this.app.post(
      '/webhook/line',
      middleware({
        channelSecret: config.line.channelSecret,
      }),
      async (req: Request, res: Response) => {
        try {
          const events: WebhookEvent[] = req.body.events;

          await Promise.all(
            events.map((event) => this.responseHandler.handleWebhookEvent(event))
          );

          res.json({ success: true });
        } catch (error) {
          logger.error('Error handling Line webhook:', error);
          res.status(500).json({ error: 'Internal server error' });
        }
      }
    );
  }

  start(port: number = config.app.port): void {
    this.app.listen(port, () => {
      logger.info(`Line webhook server listening on port ${port}`);
      logger.info(`Webhook URL: http://localhost:${port}/webhook/line`);
    });
  }

  getClient(): LineClient {
    return this.client;
  }
}

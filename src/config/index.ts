import dotenv from 'dotenv';

dotenv.config();

export const config = {
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || '',
  },
  line: {
    channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN || '',
    channelSecret: process.env.LINE_CHANNEL_SECRET || '',
    supplierGroupId: process.env.LINE_SUPPLIER_GROUP_ID || '',
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  },
  database: {
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/booking-service',
  },
  app: {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),
    supplierResponseTimeoutHours: parseInt(process.env.SUPPLIER_RESPONSE_TIMEOUT_HOURS || '24', 10),
    supplierReminderHours: parseInt(process.env.SUPPLIER_REMINDER_HOURS || '12', 10),
  },
};

export function validateConfig(): void {
  const required = [
    'TELEGRAM_BOT_TOKEN',
    'LINE_CHANNEL_ACCESS_TOKEN',
    'LINE_CHANNEL_SECRET',
    'LINE_SUPPLIER_GROUP_ID',
    'OPENAI_API_KEY',
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
        'Please copy .env.example to .env and fill in the values.'
    );
  }
}

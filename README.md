# Telegram-Line Order Management Bot

An automated booking service that connects customers on Telegram with suppliers on Line, replacing manual order relaying with intelligent automation.

## What This Does (Business Overview)

**The Problem:**
Currently, you're the middleman between your customers and suppliers. When a customer contacts you on Telegram wanting to place an order, you have to manually:
- Understand what they want
- Check your product catalog
- Relay the order details to your suppliers on Line
- Wait for supplier confirmation
- Go back to the customer with the response
- Track multiple conversations happening at once

This is time-consuming, prone to errors, and doesn't scale. You can only handle orders when you're available, and managing multiple customers simultaneously becomes overwhelming.

**The Solution:**
This system completely automates your role as the middleman. Here's what happens now:

1. **Customer Places Order (Telegram):**
   - Your customer simply tells the bot what they need in plain language: "I need 5 apples and 3 bananas delivered to Main Street by Friday"
   - The bot understands what they're asking for, even if they don't use exact product names
   - It asks follow-up questions to get all necessary details (delivery date, location, special requests)
   - Shows them a complete order summary with total price

2. **Automatic Order Relay:**
   - Once the customer confirms, the order is instantly sent to your supplier group on Line
   - Suppliers see a professional order card with all details clearly laid out
   - They can accept or reject with a single button click

3. **Instant Customer Updates:**
   - When a supplier responds, your customer is immediately notified on Telegram
   - No need for you to check Line and then message the customer back

4. **Smart Follow-ups:**
   - If suppliers don't respond within a set time (e.g., 12 hours), the system automatically sends them a reminder
   - If there's still no response after 24 hours, the order is automatically marked as expired and the customer is notified

**Business Benefits:**
- **24/7 Operation:** Orders can be placed and processed any time, even while you sleep
- **Instant Response:** Customers get immediate interaction instead of waiting for you to be available
- **Handle More Volume:** Process dozens of orders simultaneously without getting overwhelmed
- **Reduce Errors:** No more copying details between chats and risking mistakes
- **Better Customer Experience:** Customers get instant confirmations and status updates
- **Focus on Growth:** Free up your time from order management to focus on business development
- **Complete Records:** Every order is automatically tracked and stored for reference

**In Simple Terms:**
Think of this as hiring a tireless assistant who works 24/7, never makes mistakes, handles unlimited customers at once, perfectly coordinates between your customers and suppliers, and costs nothing to run after initial setup.

## Features

- **Natural Language Processing**: Customers can describe what they need in plain text
- **Hybrid NLP**: Uses keyword matching with AI fallback for flexible order understanding
- **Automated Order Flow**: Orders automatically relay from Telegram to Line suppliers
- **Structured Supplier Responses**: Suppliers use buttons to accept/reject orders
- **Real-time Notifications**: Customers receive instant updates when suppliers respond
- **Automatic Reminders**: Sends reminders to suppliers if they haven't responded
- **Order Tracking**: Customers can check their order status anytime
- **Deal Expiration**: Automatically expires orders after configured timeout

## Architecture

```
Customer (Telegram) → Bot (NLP) → Deal Processing → Suppliers (Line Group)
                                      ↓
                                  MongoDB
                                      ↓
                              Notifications & Reminders
```

## Prerequisites

- Node.js 20+
- MongoDB 7+
- Docker & Docker Compose (optional)
- Telegram Bot Token ([Get it from @BotFather](https://t.me/botfather))
- Line Bot Credentials ([Line Developers Console](https://developers.line.biz/))
- OpenAI API Key ([OpenAI Platform](https://platform.openai.com/))

## Quick Start

### 1. Clone and Install

```bash
cd telegram-line-order-management-bot
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# Telegram Bot
TELEGRAM_BOT_TOKEN=your_telegram_bot_token

# Line Bot
LINE_CHANNEL_ACCESS_TOKEN=your_line_channel_access_token
LINE_CHANNEL_SECRET=your_line_channel_secret
LINE_SUPPLIER_GROUP_ID=your_line_group_id

# OpenAI (for NLP)
OPENAI_API_KEY=your_openai_api_key

# Database
MONGODB_URI=mongodb://localhost:27017/booking-service

# Settings
SUPPLIER_RESPONSE_TIMEOUT_HOURS=24
SUPPLIER_REMINDER_HOURS=12
```

### 3. Seed the Catalog

```bash
npm run seed
```

This creates sample catalog items. You can modify `src/database/migrations/seed.ts` to add your own products.

### 4. Start the Bot

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm run build
npm start
```

**With Docker:**
```bash
docker-compose up -d
```

## Configuration

### Getting Telegram Bot Token

1. Message [@BotFather](https://t.me/botfather) on Telegram
2. Send `/newbot` and follow instructions
3. Copy the bot token

### Getting Line Bot Credentials

1. Go to [Line Developers Console](https://developers.line.biz/)
2. Create a new provider or select existing
3. Create a Messaging API channel
4. Get the Channel Access Token and Channel Secret
5. Add the bot to your supplier group
6. Get the group ID using the Line Bot SDK

### Setting Up Webhooks for Line

Your Line webhook URL should be:
```
https://your-domain.com/webhook/line
```

Configure this in the Line Developers Console under your channel settings.

## Usage

### Customer Commands (Telegram)

- `/start` - Start the bot
- `/catalog` - Browse available items
- `/newdeal` - Start a new order
- `/mydeals` - View your orders
- `/help` - Get help
- `/cancel` - Cancel current operation

### Natural Language Orders

Customers can simply describe what they need:

```
"I need 5 apples and 3 bananas"
"Can I get 2kg of rice delivered to 123 Main St by Friday?"
"I want fresh milk and eggs"
```

The bot will:
1. Identify items from the catalog
2. Ask for delivery date
3. Ask for delivery location
4. Ask for special requests
5. Show order summary
6. Send to suppliers on confirmation

### Supplier Responses (Line)

Suppliers receive orders as rich cards with:
- Order details
- Customer information
- Delivery requirements
- Accept/Reject buttons

They can:
- Click "Accept Order" to accept
- Click "Reject Order" to reject
- Add optional notes when responding

## Project Structure

```
src/
├── config/              # Configuration and constants
├── database/
│   ├── models/          # MongoDB models
│   ├── migrations/      # Database migrations and seeds
│   └── connection.ts    # Database connection
├── services/            # Business logic
│   ├── catalogService.ts
│   ├── dealService.ts
│   ├── customerService.ts
│   ├── nlpService.ts
│   ├── conversationService.ts
│   ├── notificationService.ts
│   └── schedulerService.ts
├── bots/
│   ├── telegram/        # Telegram bot handlers
│   │   ├── handlers/
│   │   ├── keyboards.ts
│   │   └── index.ts
│   └── line/            # Line bot handlers
│       ├── handlers/
│       ├── templates.ts
│       └── index.ts
├── utils/               # Utilities
└── index.ts             # Application entry point
```

## Data Models

### Deal
- Customer information
- Items (from catalog)
- Delivery date and location
- Special requests
- Status (draft, confirmed, sent, accepted, rejected, expired)
- Supplier response

### CatalogItem
- Name and description
- Category
- Price
- Keywords (for NLP matching)
- Active status

### Customer
- Telegram ID and username
- Name
- Creation date

## Customization

### Adding Catalog Items

Edit `src/database/migrations/seed.ts` or use the catalog service:

```typescript
import { catalogService } from './services/catalogService';

await catalogService.createItem({
  name: 'Product Name',
  description: 'Product description',
  category: 'Category',
  price: 9.99,
  keywords: ['keyword1', 'keyword2'],
  isActive: true,
});
```

### Adjusting NLP Behavior

Edit `src/services/nlpService.ts` to customize:
- Keyword matching logic
- AI prompts
- Item recognition patterns

### Customizing Messages

Edit `src/config/constants.ts` to change bot messages and responses.

### Modifying Timeouts

Adjust in `.env`:
```env
SUPPLIER_RESPONSE_TIMEOUT_HOURS=24  # Time before deal expires
SUPPLIER_REMINDER_HOURS=12           # Time before sending reminder
```

## Monitoring

Logs are written to:
- `logs/combined.log` - All logs
- `logs/error.log` - Error logs only
- Console output (in development)

## Troubleshooting

### Bot not responding
- Check Telegram bot token is correct
- Verify bot is not blocked by user
- Check logs for errors

### Orders not reaching Line
- Verify Line credentials
- Check webhook is configured correctly
- Ensure bot is in the supplier group
- Check Line group ID is correct

### NLP not understanding orders
- Check OpenAI API key is valid
- Verify catalog items have good keywords
- Check network connectivity to OpenAI
- Review logs for NLP errors

### Database connection issues
- Ensure MongoDB is running
- Check MONGODB_URI is correct
- Verify network connectivity

## License

MIT

## Support

For issues and feature requests, please create an issue in the repository.

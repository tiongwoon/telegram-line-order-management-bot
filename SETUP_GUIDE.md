# Quick Setup Guide

## Step-by-Step Setup

### 1. Get Your API Credentials

#### Telegram Bot Token
1. Open Telegram and search for `@BotFather`
2. Send `/newbot`
3. Follow the prompts to name your bot
4. Copy the token (looks like: `123456789:ABCdefGHIjklMNOpqrsTUVwxyz`)

#### Line Bot Credentials
1. Visit https://developers.line.biz/console/
2. Create a provider (if you don't have one)
3. Create a new "Messaging API" channel
4. Go to "Messaging API" tab:
   - Copy "Channel access token" (long-lived)
   - Copy "Channel secret"
5. Add your bot to your supplier group:
   - Scan the QR code or add by ID
   - Make sure bot can read messages

#### Line Group ID
To get your Line group ID:
1. Add your bot to the supplier group
2. Send a test message in the group
3. Check webhook events or use Line API to get group ID
4. Format: Usually starts with `C` (e.g., `C1234567890abcdef1234567890abcdef`)

#### OpenAI API Key
1. Visit https://platform.openai.com/
2. Sign up or log in
3. Go to API Keys section
4. Create a new secret key
5. Copy the key (starts with `sk-`)

### 2. Install and Configure

```bash
# Navigate to project
cd telegram-line-order-management-bot

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env file with your credentials
nano .env  # or use your preferred editor
```

### 3. Set Up Database

**Option A: Local MongoDB**
```bash
# Install MongoDB
# macOS: brew install mongodb-community
# Ubuntu: sudo apt install mongodb

# Start MongoDB
# macOS: brew services start mongodb-community
# Ubuntu: sudo systemctl start mongodb

# Update .env
MONGODB_URI=mongodb://localhost:27017/booking-service
```

**Option B: Docker MongoDB**
```bash
# Just use docker-compose (includes MongoDB)
docker-compose up -d mongodb
```

**Option C: MongoDB Atlas (Cloud)**
1. Visit https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Get connection string
4. Update .env with connection string

### 4. Seed the Catalog

```bash
npm run seed
```

This creates sample products. Edit `src/database/migrations/seed.ts` to customize.

### 5. Configure Line Webhook

Your webhook URL needs to be publicly accessible:

**For Development (using ngrok):**
```bash
# Install ngrok: https://ngrok.com/
ngrok http 3000

# Copy the HTTPS URL (e.g., https://abc123.ngrok.io)
# In Line Developer Console:
# - Go to your channel
# - Messaging API tab
# - Webhook URL: https://abc123.ngrok.io/webhook/line
# - Enable "Use webhook"
```

**For Production:**
Set up your server and use your domain:
```
https://yourdomain.com/webhook/line
```

### 6. Start the Bot

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm run build
npm start
```

**Docker (Recommended for Production):**
```bash
docker-compose up -d
```

### 7. Test the Bot

#### Test Telegram (Customer Side)
1. Open Telegram
2. Search for your bot by username
3. Send `/start`
4. Try commands:
   - `/catalog` - See products
   - "I need 5 apples" - Natural language order
   - `/mydeals` - Check orders

#### Test Line (Supplier Side)
1. Send a test order from Telegram
2. Check your Line group for the order card
3. Click "Accept Order" or "Reject Order"
4. Verify customer gets notification

## Troubleshooting

### Bot doesn't respond on Telegram
- Verify token in .env is correct
- Check bot is started (no errors in console)
- Try `/start` command

### Orders not appearing in Line
- Check Line credentials in .env
- Verify webhook URL is set in Line Console
- Ensure webhook is enabled
- Check bot is in the supplier group
- Verify group ID is correct
- Check logs: `tail -f logs/combined.log`

### NLP not working
- Verify OpenAI API key
- Check you have API credits
- Review catalog items have keywords
- Check logs for errors

### Database errors
- Ensure MongoDB is running
- Verify connection string
- Check network connectivity

## Next Steps

1. **Customize Catalog**: Edit `src/database/migrations/seed.ts`
2. **Adjust Timeouts**: Edit timeouts in `.env`
3. **Customize Messages**: Edit `src/config/constants.ts`
4. **Add Categories**: Organize products by category
5. **Monitor Logs**: Check `logs/` directory regularly

## Production Checklist

- [ ] Set up proper domain with HTTPS
- [ ] Configure Line webhook with production URL
- [ ] Use environment-specific .env files
- [ ] Set up MongoDB backup
- [ ] Configure log rotation
- [ ] Set up monitoring/alerts
- [ ] Test error scenarios
- [ ] Document custom catalog items
- [ ] Train suppliers on using Line bot
- [ ] Train customers on using Telegram bot

## Support

Check README.md for detailed documentation.

For issues, check logs first:
```bash
tail -f logs/combined.log
```

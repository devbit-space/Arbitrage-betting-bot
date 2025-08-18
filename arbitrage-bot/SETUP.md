# 🚀 Complete Setup Guide for Arbitrage Bot

## 📋 Prerequisites

- Node.js 18+ installed
- Discord account
- Discord server where you have admin permissions

## 🔧 Step 1: Install Dependencies

```bash
cd arbitrage-bot
npm install
```

## 🔑 Step 2: Set Up Discord Bot

### 2.1 Create Discord Application
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application"
3. Name it "Arbitrage Bot"
4. Click "Create"

### 2.2 Create Bot
1. Go to "Bot" section in left sidebar
2. Click "Add Bot"
3. Click "Yes, do it!"
4. Enable these intents:
   - ✅ Message Content Intent
   - ✅ Server Members Intent
5. Click "Save Changes"

### 2.3 Get Bot Token
1. In Bot section, click "Reset Token"
2. Copy the token (keep it secret!)

### 2.4 Generate Invite Link
1. Go to "OAuth2" → "URL Generator"
2. Select scopes:
   - ✅ bot
   - ✅ applications.commands
3. Select bot permissions:
   - ✅ Send Messages
   - ✅ Embed Links
   - ✅ Read Message History
   - ✅ Use Slash Commands
   - ✅ Attach Files
   - ✅ View Channels
4. Copy the generated URL

### 2.5 Invite Bot to Server
1. Open the invite URL in browser
2. Select your server
3. Click "Authorize"
4. Complete CAPTCHA if needed

### 2.6 Get Channel ID
1. In Discord, go to User Settings → Advanced
2. Enable "Developer Mode"
3. Right-click on the channel where you want bot messages
4. Click "Copy ID"

### 2.7 Get Client ID
1. In Discord Developer Portal, go to "General Information"
2. Copy the "Application ID"

## 📝 Step 3: Create .env File

Create a `.env` file in the arbitrage-bot folder:

```env
# Discord Configuration
DISCORD_TOKEN=your_bot_token_here
DISCORD_CHANNEL_ID=your_channel_id_here
DISCORD_CLIENT_ID=your_client_id_here

# Logging Configuration
LOG_LEVEL=info

# Optional Settings
# ARBITRAGE_MIN_PROFIT=1.0
# ARBITRAGE_MAX_PROFIT=15.0
# CRON_SCHEDULE=*/5 * * * *
```

**Replace the placeholder values with your actual credentials.**

## 🧪 Step 4: Test Bot Connection

```bash
npm run test-bot
```

This will:
- Connect to Discord
- Find your channel
- Send a test message
- Show you if everything is working

**Expected output:**
```
🔄 Attempting to connect to Discord...
✅ Bot logged in as YourBot#1234
✅ Found channel: general (1234567890123456789)
✅ Test message sent successfully!

🎉 Bot is working correctly!

📋 Next steps:
1. The bot can connect to Discord
2. The bot can find your channel
3. The bot can send messages

You can now run the full arbitrage bot with: npm start
```

## 🚀 Step 5: Start the Full Bot

```bash
npm start
```

The bot will:
1. Connect to Discord
2. Initialize scrapers
3. Run initial arbitrage check
4. Start scheduled monitoring (every 5 minutes)
5. Post opportunities to your Discord channel

## 🔍 Troubleshooting

### Bot Not Connecting
- Check if DISCORD_TOKEN is correct
- Make sure bot is invited to server
- Verify bot has proper permissions

### Channel Not Found
- Check if DISCORD_CHANNEL_ID is correct
- Make sure it's a channel ID, not server ID
- Ensure bot can see the channel

### Permission Errors
- Regenerate invite link with correct permissions
- Check bot role hierarchy in server
- Verify channel permissions

### Scraping Errors
- Bookmaker websites may have changed
- Check logs for specific error messages
- The bot will continue running even if some scrapers fail

## 📊 Expected Behavior

When working correctly, you should see:

1. **Bot appears online** in your Discord server
2. **Status messages** posted to your channel every 5 minutes
3. **Arbitrage opportunities** posted when found
4. **Error messages** if something goes wrong

## 🛠️ Commands Reference

```bash
# Install dependencies
npm install

# Test bot connection
npm run test-bot

# Run full arbitrage bot
npm start

# Run in development mode (auto-restart)
npm run dev

# Run unit tests
npm test
```

## 📁 File Structure

```
arbitrage-bot/
├── src/
│   ├── scrapers/          # Web scrapers
│   ├── arbitrage/         # Arbitrage calculations
│   ├── discord/           # Discord bot
│   ├── utils/             # Utilities
│   └── index.js           # Main entry point
├── config/
│   └── config.js          # Configuration
├── test/
│   └── test.js            # Unit tests
├── test-simple-bot.js     # Simple connection test
├── .env                   # Environment variables
├── package.json           # Dependencies
└── README.md              # Documentation
```

## ⚠️ Important Notes

- **Keep your bot token secret**
- **Don't commit .env file to version control**
- **The bot requires internet connection**
- **Bookmaker websites may change, requiring updates**
- **This is for educational purposes only**

## 🆘 Getting Help

If you encounter issues:

1. Check the console output for error messages
2. Verify your .env file is correct
3. Test bot connection with `npm run test-bot`
4. Check Discord bot permissions
5. Review the troubleshooting section above

The bot is now ready to detect arbitrage opportunities and post them to your Discord channel! 🎉

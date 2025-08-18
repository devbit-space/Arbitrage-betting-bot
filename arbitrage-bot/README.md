# Discord Arbitrage Betting Bot

A Node.js bot that automatically detects arbitrage opportunities across Australian bookmakers (Ladbrokes, PointsBet, Sportsbet, etc) and posts them to Discord.

## Features

- **Multi-Bookmaker Scraping**: Scrapes odds from Ladbrokes, PointsBet, and Sportsbet
- **Sports Coverage**: AFL, NRL, Basketball, Soccer, Baseball, Tennis
- **Arbitrage Detection**: Automatically calculates profitable arbitrage opportunities
- **Discord Integration**: Posts opportunities directly to your Discord channel
- **Scheduled Monitoring**: Runs every 5 minutes to catch new opportunities
- **Error Handling**: Robust error handling with retry logic
- **Logging**: Comprehensive logging system

## Requirements

- Node.js 18+ 
- npm or yarn
- Discord Bot Token
- Discord Channel ID

## Installation

1. **Clone or download the bot files**
   ```bash
   # If you have the files in a folder, navigate to it
   cd arbitrage-bot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   # Copy the example environment file
   cp env.example .env
   
   # Edit .env with your Discord credentials
   nano .env
   ```

4. **Configure Discord Bot**

   a. Go to [Discord Developer Portal](https://discord.com/developers/applications)
   b. Create a new application
   c. Go to "Bot" section and create a bot
   d. Copy the bot token to your `.env` file
   e. Enable required intents:
      - Message Content Intent
      - Server Members Intent
   f. Generate invite link with permissions:
      - Send Messages
      - Embed Links
      - Read Message History
   g. Invite bot to your server
   h. Get your channel ID (right-click channel → Copy ID)
   i. Add channel ID to `.env` file

## Configuration

### Environment Variables (.env)

```env
# Discord Configuration
DISCORD_TOKEN=your_discord_bot_token_here
DISCORD_CHANNEL_ID=your_discord_channel_id_here
DISCORD_CLIENT_ID=your_discord_client_id_here

# Logging Configuration
LOG_LEVEL=info
```

### Arbitrage Settings (config/config.js)

You can modify these settings in `config/config.js`:

- `minProfitPercentage`: Minimum profit percentage (default: 1.0%)
- `maxProfitPercentage`: Maximum profit percentage (default: 15.0%)
- `schedule`: Cron schedule (default: every 5 minutes)

## Usage

### Start the Bot

```bash
# Start the bot
npm start

# Or run in development mode with auto-restart
npm run dev
```

### Bot Operation

1. **Initialization**: Bot connects to Discord and initializes scrapers
2. **First Check**: Runs initial arbitrage check
3. **Scheduled Monitoring**: Runs every 5 minutes
4. **Opportunity Detection**: Scrapes all bookmakers and calculates arbitrage
5. **Discord Posting**: Posts profitable opportunities to your channel

### Discord Messages

The bot posts two types of messages:

1. **Arbitrage Opportunities**: Rich embeds with detailed betting information
2. **Status Updates**: Bot status and error messages

Example arbitrage message:
```
💰 4.28% Arbitrage Opportunity
🎯 Essendon vs Collingwood
📊 Market: Head-to-Head
🏟 Sport: AFL
⏰ Start time: 7:25pm
➡️ Essendon @ $2.40 (PointsBet)
➡️ Collingwood @ $1.70 (Ladbrokes)
```

## Project Structure

```
arbitrage-bot/
├── src/
│   ├── scrapers/           # Web scrapers for each bookmaker
│   │   ├── base-scraper.js
│   │   ├── ladbrokes.js
│   │   ├── pointsbet.js
│   │   └── sportsbet.js
│   ├── arbitrage/          # Arbitrage calculation logic
│   │   └── calculator.js
│   ├── discord/            # Discord bot integration
│   │   └── bot.js
│   ├── utils/              # Utility functions
│   │   ├── logger.js
│   │   └── helpers.js
│   └── index.js            # Main entry point
├── config/
│   └── config.js           # Configuration settings
├── logs/                   # Log files (created automatically)
├── package.json
├── env.example
└── README.md
```

## Troubleshooting

### Common Issues

1. **Discord Bot Not Connecting**
   - Check your bot token is correct
   - Ensure bot has proper permissions
   - Verify channel ID is correct

2. **No Opportunities Found**
   - Check if bookmaker websites are accessible
   - Verify CSS selectors in scrapers
   - Check logs for scraping errors

3. **Scraping Errors**
   - Bookmakers may have changed their website structure
   - Update CSS selectors in scraper files
   - Check for rate limiting

4. **High CPU/Memory Usage**
   - Reduce scraping frequency in config
   - Limit number of matches scraped
   - Check for memory leaks

### Logs

Logs are stored in the `logs/` directory:
- `arbitrage-bot.log`: General application logs
- `error.log`: Error logs only

### Debug Mode

To run in debug mode with more verbose logging:

```bash
LOG_LEVEL=debug npm start
```

## Customization

### Adding New Bookmakers

1. Create new scraper class extending `BaseScraper`
2. Implement required methods
3. Add to scrapers object in `index.js`
4. Update configuration

### Modifying Sports

Edit the sports array in `src/index.js`:

```javascript
const sports = ['afl', 'nrl', 'basketball', 'soccer', 'baseball', 'tennis'];
```

### Changing Schedule

Modify the cron pattern in `config/config.js`:

```javascript
schedule: '*/5 * * * *'  // Every 5 minutes
schedule: '*/10 * * * *' // Every 10 minutes
schedule: '0 */1 * * *'  // Every hour
```

## Legal Disclaimer

This bot is for educational purposes only. Please ensure you comply with:
- Local gambling laws and regulations
- Bookmaker terms of service
- Discord terms of service

The authors are not responsible for any financial losses or legal issues.

## Support

For issues and questions:
1. Check the logs for error messages
2. Verify your configuration
3. Test individual components
4. Check bookmaker website changes

## License

MIT License - see LICENSE file for details.

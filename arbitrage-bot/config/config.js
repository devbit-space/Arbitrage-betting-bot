import dotenv from 'dotenv';
dotenv.config();

export const config = {
  // Discord Configuration
  discord: {
    token: process.env.DISCORD_TOKEN || '',
    channelId: process.env.DISCORD_CHANNEL_ID || '',
    clientId: process.env.DISCORD_CLIENT_ID || ''
  },

  // Scraping Configuration
  scraping: {
    headless: true,
    timeout: 30000,
    retryAttempts: 3,
    retryDelay: 5000,
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  },

  // Bookmaker URLs - Updated with actual URLs
  bookmakers: {
    ladbrokes: {
      name: 'Ladbrokes',
      baseUrl: 'https://www.ladbrokes.com.au',
      sports: {
        afl: '/sports/australian-rules/afl',
        nrl: '/sports/rugby-league/nrl',
        basketball: '/sports/basketball',
        soccer: '/sports/football',
        baseball: '/sports/baseball',
        tennis: '/sports/tennis'
      }
    },
    pointsbet: {
      name: 'PointsBet',
      baseUrl: 'https://pointsbet.com.au',
      sports: {
        afl: '/sports/australian-rules/afl',
        nrl: '/sports/rugby-league/nrl',
        basketball: '/sports/basketball',
        soccer: '/sports/football',
        baseball: '/sports/baseball',
        tennis: '/sports/tennis'
      }
    },
    sportsbet: {
      name: 'Sportsbet',
      baseUrl: 'https://www.sportsbet.com.au',
      sports: {
        afl: '/sports/australian-rules/afl',
        nrl: '/sports/rugby-league/nrl',
        basketball: '/sports/basketball',
        soccer: '/sports/football',
        baseball: '/sports/baseball',
        tennis: '/sports/tennis'
      }
    }
  },

  // Arbitrage Configuration
  arbitrage: {
    minProfitPercentage: parseFloat(process.env.ARBITRAGE_MIN_PROFIT) || 1.0,
    maxProfitPercentage: parseFloat(process.env.ARBITRAGE_MAX_PROFIT) || 15.0,
    minStake: 10,
    maxStake: 1000
  },

  // Cron Schedule (every 5 minutes)
  schedule: process.env.CRON_SCHEDULE || '*/5 * * * *',

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: 'logs/arbitrage-bot.log'
  }
};

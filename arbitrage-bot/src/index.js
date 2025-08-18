import cron from 'node-cron';
import { config } from '../config/config.js';
import { LadbrokesScraper } from './scrapers/ladbrokes.js';
import { PointsBetScraper } from './scrapers/pointsbet.js';
import { SportsbetScraper } from './scrapers/sportsbet.js';
import { ArbitrageCalculator } from './arbitrage/calculator.js';
import { DiscordBot } from './discord/bot.js';
import logger from './utils/logger.js';

class ArbitrageBettingBot {
  constructor() {
    // Validate configuration
    this.validateConfig();
    
    this.scrapers = {
      ladbrokes: new LadbrokesScraper(),
      pointsbet: new PointsBetScraper(),
      sportsbet: new SportsbetScraper()
    };
    
    this.calculator = new ArbitrageCalculator();
    this.discordBot = new DiscordBot(config);
    this.isRunning = false;
    this.processedOpportunities = new Set(); // Track processed opportunities
  }

  validateConfig() {
    if (!config.discord.token) {
      throw new Error('DISCORD_TOKEN is missing from .env file');
    }
    if (!config.discord.channelId) {
      throw new Error('DISCORD_CHANNEL_ID is missing from .env file');
    }
    if (!config.discord.clientId) {
      logger.warn('DISCORD_CLIENT_ID is missing from .env file (optional)');
    }
    
    logger.info('Configuration validated successfully');
  }

  async initialize() {
    try {
      logger.info('Initializing Arbitrage Betting Bot...');
      
      // Initialize Discord bot
      await this.discordBot.connect();
      
      // Initialize scrapers
      for (const [name, scraper] of Object.entries(this.scrapers)) {
        await scraper.initialize();
        logger.info(`Initialized ${name} scraper`);
      }
      
      logger.info('Arbitrage Betting Bot initialized successfully');
      
    } catch (error) {
      logger.error(`Failed to initialize bot: ${error.message}`);
      throw error;
    }
  }

  async cleanup() {
    try {
      logger.info('Cleaning up Arbitrage Betting Bot...');
      
      // Close scrapers
      for (const [name, scraper] of Object.entries(this.scrapers)) {
        await scraper.close();
        logger.info(`Closed ${name} scraper`);
      }
      
      // Disconnect Discord bot
      await this.discordBot.disconnect();
      
      logger.info('Arbitrage Betting Bot cleanup completed');
      
    } catch (error) {
      logger.error(`Error during cleanup: ${error.message}`);
    }
  }

  async scrapeAllBookmakers() {
    const allMatchData = [];
    const sports = ['afl', 'nrl', 'basketball', 'soccer', 'baseball', 'tennis'];
    
    for (const sport of sports) {
      logger.info(`Scraping ${sport} matches...`);
      
      for (const [bookmakerName, scraper] of Object.entries(this.scrapers)) {
        try {
          logger.info(`Scraping ${sport} from ${bookmakerName}...`);
          
          // Try scraping sport page first (more efficient)
          let matches = await scraper.scrapeSportPage(sport);
          
          // If no matches found, try individual match scraping
          if (matches.length === 0) {
            logger.info(`No matches found on ${bookmakerName} sport page, trying individual matches...`);
            const matchList = await scraper.scrapeMatches(sport);
            
            // Scrape odds for each match
            for (const match of matchList.slice(0, 10)) { // Limit to first 10 matches
              const matchData = await scraper.scrapeMatchOdds(match.url);
              if (matchData) {
                matches.push(matchData);
              }
              // Add delay between requests
              await new Promise(resolve => setTimeout(resolve, 1000));
            }
          }
          
          allMatchData.push(...matches);
          logger.info(`Found ${matches.length} matches for ${sport} on ${bookmakerName}`);
          
        } catch (error) {
          logger.error(`Error scraping ${sport} from ${bookmakerName}: ${error.message}`);
        }
      }
    }
    
    return allMatchData;
  }

  async findArbitrageOpportunities() {
    try {
      logger.info('Starting arbitrage opportunity detection...');
      
      // Scrape all bookmakers
      const matchData = await this.scrapeAllBookmakers();
      logger.info(`Total matches scraped: ${matchData.length}`);
      
      if (matchData.length === 0) {
        logger.warn('No match data found from any bookmaker');
        return [];
      }
      
      // Calculate arbitrage opportunities
      const opportunities = this.calculator.calculateArbitrage(matchData);
      logger.info(`Found ${opportunities.length} arbitrage opportunities`);
      
      // Filter out already processed opportunities
      const newOpportunities = opportunities.filter(opportunity => {
        const opportunityId = this.generateOpportunityId(opportunity);
        if (this.processedOpportunities.has(opportunityId)) {
          return false;
        }
        this.processedOpportunities.add(opportunityId);
        return true;
      });
      
      logger.info(`Found ${newOpportunities.length} new arbitrage opportunities`);
      return newOpportunities;
      
    } catch (error) {
      logger.error(`Error finding arbitrage opportunities: ${error.message}`);
      return [];
    }
  }

  generateOpportunityId(opportunity) {
    const matchName = opportunity.matchName.replace(/\s+/g, '-');
    const bookmakers = opportunity.bets.map(bet => bet.bookmaker).sort().join('-');
    return `${matchName}-${bookmakers}`;
  }

  async postOpportunitiesToDiscord(opportunities) {
    try {
      if (opportunities.length === 0) {
        logger.info('No new arbitrage opportunities to post');
        return;
      }
      
      logger.info(`Posting ${opportunities.length} arbitrage opportunities to Discord...`);
      
      // Post each opportunity
      for (const opportunity of opportunities) {
        const success = await this.discordBot.postArbitrageOpportunity(opportunity);
        if (success) {
          logger.info(`Posted opportunity: ${opportunity.matchName} - ${opportunity.arbitragePercentage.toFixed(2)}%`);
        } else {
          logger.error(`Failed to post opportunity: ${opportunity.matchName}`);
        }
        
        // Add delay between posts
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      
    } catch (error) {
      logger.error(`Error posting opportunities to Discord: ${error.message}`);
    }
  }

  async runArbitrageCheck() {
    if (this.isRunning) {
      logger.warn('Arbitrage check already running, skipping...');
      return;
    }
    
    this.isRunning = true;
    
    try {
      logger.info('Starting arbitrage check...');
      
      // Find arbitrage opportunities
      const opportunities = await this.findArbitrageOpportunities();
      
      // Post to Discord
      await this.postOpportunitiesToDiscord(opportunities);
      
      // Post status message
      const statusMessage = `✅ Arbitrage check completed\n📊 Found ${opportunities.length} new opportunities\n⏰ Next check in 5 minutes`;
      await this.discordBot.postStatusMessage(statusMessage);
      
      logger.info('Arbitrage check completed successfully');
      
    } catch (error) {
      logger.error(`Error during arbitrage check: ${error.message}`);
      
      // Post error to Discord
      await this.discordBot.postErrorMessage(error);
      
    } finally {
      this.isRunning = false;
    }
  }

  startScheduler() {
    logger.info(`Starting scheduler with cron pattern: ${config.schedule}`);
    
    cron.schedule(config.schedule, async () => {
      await this.runArbitrageCheck();
    }, {
      scheduled: true,
      timezone: "Australia/Sydney"
    });
    
    logger.info('Scheduler started successfully');
  }

  async start() {
    try {
      await this.initialize();
      
      // Run initial check
      await this.runArbitrageCheck();
      
      // Start scheduled checks
      this.startScheduler();
      
      logger.info('Arbitrage Betting Bot started successfully');
      
      // Handle graceful shutdown
      process.on('SIGINT', async () => {
        logger.info('Received SIGINT, shutting down gracefully...');
        await this.cleanup();
        process.exit(0);
      });
      
      process.on('SIGTERM', async () => {
        logger.info('Received SIGTERM, shutting down gracefully...');
        await this.cleanup();
        process.exit(0);
      });
      
    } catch (error) {
      logger.error(`Failed to start bot: ${error.message}`);
      await this.cleanup();
      process.exit(1);
    }
  }
}

// Start the bot
const bot = new ArbitrageBettingBot();
bot.start().catch(error => {
  logger.error(`Fatal error: ${error.message}`);
  process.exit(1);
});

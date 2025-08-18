import { Client, GatewayIntentBits, EmbedBuilder } from 'discord.js';
import logger from '../utils/logger.js';

export class DiscordBot {
  constructor(config) {
    this.config = config;
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
      ]
    });

    this.channelId = config.discord.channelId;
    this.channel = null;
    this.isReady = false;

    this.setupEventHandlers();
  }

  setupEventHandlers() {
    this.client.on('ready', () => {
      logger.info(`Discord bot logged in as ${this.client.user.tag}`);
      this.isReady = true;
      
      // Get the channel
      this.channel = this.client.channels.cache.get(this.channelId);
      if (!this.channel) {
        logger.error(`Could not find Discord channel with ID: ${this.channelId}`);
        logger.error('Available channels:', this.client.channels.cache.map(c => `${c.name}: ${c.id}`).join(', '));
      } else {
        logger.info(`Connected to Discord channel: ${this.channel.name}`);
      }
    });

    this.client.on('error', (error) => {
      logger.error(`Discord bot error: ${error.message}`);
    });

    this.client.on('disconnect', () => {
      logger.warn('Discord bot disconnected');
      this.isReady = false;
    });
  }

  async connect() {
    try {
      if (!this.config.discord.token) {
        throw new Error('Discord token is missing. Please check your .env file.');
      }
      
      await this.client.login(this.config.discord.token);
      logger.info('Discord bot connection initiated');
    } catch (error) {
      logger.error(`Failed to connect Discord bot: ${error.message}`);
      throw error;
    }
  }

  async disconnect() {
    try {
      await this.client.destroy();
      logger.info('Discord bot disconnected');
    } catch (error) {
      logger.error(`Error disconnecting Discord bot: ${error.message}`);
    }
  }

  async postArbitrageOpportunity(opportunity) {
    try {
      if (!this.isReady || !this.channel) {
        logger.error('Discord bot not ready or channel not found');
        return false;
      }

      const embed = this.createArbitrageEmbed(opportunity);
      await this.channel.send({ embeds: [embed] });
      
      logger.info(`Posted arbitrage opportunity to Discord: ${opportunity.matchName}`);
      return true;
      
    } catch (error) {
      logger.error(`Failed to post arbitrage opportunity to Discord: ${error.message}`);
      return false;
    }
  }

  createArbitrageEmbed(opportunity) {
    const embed = new EmbedBuilder()
      .setColor(this.getColorForPercentage(opportunity.arbitragePercentage))
      .setTitle(`💰 ${opportunity.arbitragePercentage.toFixed(2)}% Arbitrage Opportunity`)
      .setDescription(`🎯 ${opportunity.matchName}`)
      .addFields(
        { 
          name: '📊 Market', 
          value: opportunity.market, 
          inline: true 
        },
        { 
          name: '🏟 Sport', 
          value: opportunity.sport, 
          inline: true 
        },
        { 
          name: '⏰ Start Time', 
          value: opportunity.time || 'TBD', 
          inline: true 
        },
        { 
          name: '💵 Total Stake', 
          value: `$${opportunity.totalStake}`, 
          inline: true 
        },
        { 
          name: '💸 Profit', 
          value: `$${opportunity.profit}`, 
          inline: true 
        },
        { 
          name: '📈 ROI', 
          value: `${opportunity.arbitragePercentage.toFixed(2)}%`, 
          inline: true 
        }
      )
      .setTimestamp()
      .setFooter({ 
        text: 'Arbitrage Betting Bot', 
        iconURL: this.client.user?.displayAvatarURL() 
      });

    // Add bet details
    let betDescription = '';
    opportunity.bets.forEach((bet, index) => {
      betDescription += `**${index + 1}.** ${bet.team || bet.outcome} @ $${bet.odds} (${bet.bookmaker})\n`;
      betDescription += `   Stake: $${bet.stake}\n\n`;
    });

    embed.addFields({
      name: '🎲 Betting Details',
      value: betDescription || 'No bet details available',
      inline: false
    });

    return embed;
  }

  getColorForPercentage(percentage) {
    if (percentage >= 5) {
      return 0x00FF00; // Green for high profit
    } else if (percentage >= 2) {
      return 0xFFFF00; // Yellow for medium profit
    } else {
      return 0xFFA500; // Orange for low profit
    }
  }

  async postSimpleMessage(opportunity) {
    try {
      if (!this.isReady || !this.channel) {
        logger.error('Discord bot not ready or channel not found');
        return false;
      }

      const message = this.formatSimpleMessage(opportunity);
      await this.channel.send(message);
      
      logger.info(`Posted simple arbitrage message to Discord: ${opportunity.matchName}`);
      return true;
      
    } catch (error) {
      logger.error(`Failed to post simple message to Discord: ${error.message}`);
      return false;
    }
  }

  formatSimpleMessage(opportunity) {
    let message = `💰 ${opportunity.arbitragePercentage.toFixed(2)}% Arbitrage Opportunity\n`;
    message += `🎯 ${opportunity.matchName}\n`;
    message += `📊 Market: ${opportunity.market}\n`;
    message += `🏟 Sport: ${opportunity.sport}\n`;
    message += `⏰ Start time: ${opportunity.time || 'TBD'}\n`;
    
    opportunity.bets.forEach((bet, index) => {
      const teamName = bet.team || bet.outcome || `Option ${index + 1}`;
      message += `➡️ ${teamName} @ $${bet.odds} (${bet.bookmaker})\n`;
    });

    return message;
  }

  async postMultipleOpportunities(opportunities) {
    try {
      if (!this.isReady || !this.channel) {
        logger.error('Discord bot not ready or channel not found');
        return false;
      }

      if (opportunities.length === 0) {
        logger.info('No arbitrage opportunities to post');
        return true;
      }

      // Post each opportunity
      for (const opportunity of opportunities) {
        await this.postArbitrageOpportunity(opportunity);
        // Add delay between posts to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      logger.info(`Posted ${opportunities.length} arbitrage opportunities to Discord`);
      return true;
      
    } catch (error) {
      logger.error(`Failed to post multiple opportunities to Discord: ${error.message}`);
      return false;
    }
  }

  async postStatusMessage(message) {
    try {
      if (!this.isReady || !this.channel) {
        logger.error('Discord bot not ready or channel not found');
        return false;
      }

      const embed = new EmbedBuilder()
        .setColor(0x0099FF)
        .setTitle('🤖 Bot Status')
        .setDescription(message)
        .setTimestamp()
        .setFooter({ 
          text: 'Arbitrage Betting Bot', 
          iconURL: this.client.user?.displayAvatarURL() 
        });

      await this.channel.send({ embeds: [embed] });
      logger.info(`Posted status message to Discord: ${message}`);
      return true;
      
    } catch (error) {
      logger.error(`Failed to post status message to Discord: ${error.message}`);
      return false;
    }
  }

  async postErrorMessage(error) {
    try {
      if (!this.isReady || !this.channel) {
        logger.error('Discord bot not ready or channel not found');
        return false;
      }

      const embed = new EmbedBuilder()
        .setColor(0xFF0000)
        .setTitle('❌ Bot Error')
        .setDescription(`An error occurred: ${error.message}`)
        .setTimestamp()
        .setFooter({ 
          text: 'Arbitrage Betting Bot', 
          iconURL: this.client.user?.displayAvatarURL() 
        });

      await this.channel.send({ embeds: [embed] });
      logger.info(`Posted error message to Discord: ${error.message}`);
      return true;
      
    } catch (discordError) {
      logger.error(`Failed to post error message to Discord: ${discordError.message}`);
      return false;
    }
  }
}

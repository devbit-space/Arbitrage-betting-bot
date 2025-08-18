import { BaseScraper } from './base-scraper.js';
import { config } from '../../config/config.js';
import { parseMatchName, extractSport, formatTime } from '../utils/helpers.js';
import logger from '../utils/logger.js';

export class PointsBetScraper extends BaseScraper {
  constructor() {
    super('PointsBet');
    this.baseUrl = config.bookmakers.pointsbet.baseUrl;
  }

  async scrapeMatches(sport) {
    try {
      const sportUrl = this.baseUrl + config.bookmakers.pointsbet.sports[sport];
      await this.navigateToPage(sportUrl);
      
      // Wait for matches to load
      await this.waitForSelector('.event-list, .match-list, .sports-event-list');
      
      // Extract match data
      const matches = await this.page.evaluate(() => {
        const matchElements = document.querySelectorAll('.event-item, .match-item, .sports-event-item');
        const matches = [];
        
        matchElements.forEach(element => {
          try {
            // Extract match name
            const nameElement = element.querySelector('.event-name, .match-name, .participant-names');
            const matchName = nameElement ? nameElement.textContent.trim() : '';
            
            // Extract time
            const timeElement = element.querySelector('.event-time, .match-time, .start-time');
            const matchTime = timeElement ? timeElement.textContent.trim() : '';
            
            // Extract match URL
            const linkElement = element.querySelector('a');
            const matchUrl = linkElement ? linkElement.href : '';
            
            if (matchName && matchUrl) {
              matches.push({
                name: matchName,
                time: matchTime,
                url: matchUrl
              });
            }
          } catch (error) {
            console.warn('Error parsing match element:', error);
          }
        });
        
        return matches;
      });
      
      logger.info(`Found ${matches.length} matches for ${sport} on PointsBet`);
      return matches;
      
    } catch (error) {
      logger.error(`Failed to scrape matches for ${sport} on PointsBet: ${error.message}`);
      return [];
    }
  }

  async scrapeMatchOdds(matchUrl) {
    try {
      await this.navigateToPage(matchUrl);
      
      // Wait for odds to load
      await this.waitForSelector('.odds-container, .betting-odds, .price-container');
      
      // Extract match details and odds
      const matchData = await this.page.evaluate(() => {
        // Extract match name
        const nameElement = document.querySelector('.event-title, .match-title, .participant-names');
        const matchName = nameElement ? nameElement.textContent.trim() : '';
        
        // Extract time
        const timeElement = document.querySelector('.event-time, .match-time, .start-time');
        const matchTime = timeElement ? timeElement.textContent.trim() : '';
        
        // Extract head-to-head odds
        const oddsElements = document.querySelectorAll('.odds-value, .price-value, .bet-price');
        const odds = [];
        
        oddsElements.forEach(element => {
          const oddsText = element.textContent.trim();
          const match = oddsText.match(/[\d.]+/);
          if (match) {
            odds.push(parseFloat(match[0]));
          }
        });
        
        // Extract team names
        const teamElements = document.querySelectorAll('.team-name, .participant-name');
        const teams = [];
        
        teamElements.forEach(element => {
          const teamName = element.textContent.trim();
          if (teamName) {
            teams.push(teamName);
          }
        });
        
        return {
          name: matchName,
          time: matchTime,
          odds: odds,
          teams: teams
        };
      });
      
      // Clean and validate data
      if (matchData.name && matchData.odds.length >= 2) {
        const cleanName = parseMatchName(matchData.name);
        const sport = extractSport(matchUrl, matchData.name);
        const time = formatTime(matchData.time);
        
        return {
          bookmaker: 'PointsBet',
          matchName: cleanName,
          sport: sport,
          time: time,
          odds: matchData.odds.slice(0, 2), // Take first two odds for head-to-head
          teams: matchData.teams.slice(0, 2),
          url: matchUrl
        };
      }
      
      return null;
      
    } catch (error) {
      logger.error(`Failed to scrape match odds from PointsBet: ${error.message}`);
      return null;
    }
  }

  // Alternative method for specific sport pages
  async scrapeSportPage(sport) {
    try {
      const sportUrl = this.baseUrl + config.bookmakers.pointsbet.sports[sport];
      await this.navigateToPage(sportUrl);
      
      // Wait for content to load
      await this.waitForSelector('.sport-content, .events-container, .sports-content');
      
      // Scroll to load more content
      await this.scrollToBottom();
      
      // Extract all matches with odds
      const matches = await this.page.evaluate(() => {
        const matchContainers = document.querySelectorAll('.event-container, .match-container, .sports-event-container');
        const matches = [];
        
        matchContainers.forEach(container => {
          try {
            // Extract match name
            const nameElement = container.querySelector('.event-name, .match-name, .participant-names');
            const matchName = nameElement ? nameElement.textContent.trim() : '';
            
            // Extract odds
            const oddsElements = container.querySelectorAll('.odds, .price, .bet-price');
            const odds = [];
            
            oddsElements.forEach(element => {
              const oddsText = element.textContent.trim();
              const match = oddsText.match(/[\d.]+/);
              if (match) {
                odds.push(parseFloat(match[0]));
              }
            });
            
            // Extract time
            const timeElement = container.querySelector('.time, .start-time, .event-time');
            const matchTime = timeElement ? timeElement.textContent.trim() : '';
            
            if (matchName && odds.length >= 2) {
              matches.push({
                name: matchName,
                odds: odds.slice(0, 2),
                time: matchTime
              });
            }
          } catch (error) {
            console.warn('Error parsing match container:', error);
          }
        });
        
        return matches;
      });
      
      logger.info(`Found ${matches.length} matches with odds for ${sport} on PointsBet`);
      return matches.map(match => ({
        bookmaker: 'PointsBet',
        matchName: parseMatchName(match.name),
        sport: extractSport(sportUrl, match.name),
        time: formatTime(match.time),
        odds: match.odds,
        url: sportUrl
      }));
      
    } catch (error) {
      logger.error(`Failed to scrape sport page for ${sport} on PointsBet: ${error.message}`);
      return [];
    }
  }
}

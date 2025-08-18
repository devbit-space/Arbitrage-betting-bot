import puppeteer from 'puppeteer';
import { config } from '../../config/config.js';
import { sleep, retry } from '../utils/helpers.js';
import logger from '../utils/logger.js';

export class BaseScraper {
  constructor(bookmakerName) {
    this.bookmakerName = bookmakerName;
    this.browser = null;
    this.page = null;
  }

  async initialize() {
    try {
      this.browser = await puppeteer.launch({
        headless: config.scraping.headless,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu'
        ]
      });

      this.page = await this.browser.newPage();
      
      // Set user agent
      await this.page.setUserAgent(config.scraping.userAgent);
      
      // Set viewport
      await this.page.setViewport({ width: 1920, height: 1080 });
      
      // Set timeout
      this.page.setDefaultTimeout(config.scraping.timeout);
      
      logger.info(`Initialized ${this.bookmakerName} scraper`);
    } catch (error) {
      logger.error(`Failed to initialize ${this.bookmakerName} scraper: ${error.message}`);
      throw error;
    }
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      logger.info(`Closed ${this.bookmakerName} scraper`);
    }
  }

  async navigateToPage(url) {
    return await retry(async () => {
      logger.info(`Navigating to ${url} for ${this.bookmakerName}`);
      
      await this.page.goto(url, { 
        waitUntil: 'networkidle2',
        timeout: config.scraping.timeout 
      });
      
      // Wait for content to load
      await sleep(2000);
      
      return true;
    }, config.scraping.retryAttempts, config.scraping.retryDelay);
  }

  async waitForSelector(selector, timeout = 10000) {
    try {
      await this.page.waitForSelector(selector, { timeout });
      return true;
    } catch (error) {
      logger.warn(`Selector ${selector} not found for ${this.bookmakerName}: ${error.message}`);
      return false;
    }
  }

  async extractText(selector) {
    try {
      const element = await this.page.$(selector);
      if (!element) return null;
      
      const text = await this.page.evaluate(el => el.textContent.trim(), element);
      return text;
    } catch (error) {
      logger.warn(`Failed to extract text from ${selector} for ${this.bookmakerName}: ${error.message}`);
      return null;
    }
  }

  async extractOdds(selector) {
    try {
      const oddsText = await this.extractText(selector);
      if (!oddsText) return null;
      
      // Extract numeric value from odds text
      const match = oddsText.match(/[\d.]+/);
      if (!match) return null;
      
      const odds = parseFloat(match[0]);
      return isNaN(odds) ? null : odds;
    } catch (error) {
      logger.warn(`Failed to extract odds from ${selector} for ${this.bookmakerName}: ${error.message}`);
      return null;
    }
  }

  async extractMultipleOdds(selector) {
    try {
      const oddsElements = await this.page.$$(selector);
      const odds = [];
      
      for (const element of oddsElements) {
        const text = await this.page.evaluate(el => el.textContent.trim(), element);
        const match = text.match(/[\d.]+/);
        if (match) {
          const odd = parseFloat(match[0]);
          if (!isNaN(odd)) {
            odds.push(odd);
          }
        }
      }
      
      return odds;
    } catch (error) {
      logger.warn(`Failed to extract multiple odds from ${selector} for ${this.bookmakerName}: ${error.message}`);
      return [];
    }
  }

  async scrollToBottom() {
    try {
      await this.page.evaluate(() => {
        window.scrollTo(0, document.body.scrollHeight);
      });
      await sleep(1000);
    } catch (error) {
      logger.warn(`Failed to scroll page for ${this.bookmakerName}: ${error.message}`);
    }
  }

  async takeScreenshot(filename) {
    try {
      await this.page.screenshot({ 
        path: `logs/${this.bookmakerName}-${filename}.png`,
        fullPage: true 
      });
      logger.info(`Screenshot saved: ${filename} for ${this.bookmakerName}`);
    } catch (error) {
      logger.warn(`Failed to take screenshot for ${this.bookmakerName}: ${error.message}`);
    }
  }

  // Abstract methods that must be implemented by child classes
  async scrapeMatches(sport) {
    throw new Error('scrapeMatches method must be implemented');
  }

  async scrapeMatchOdds(matchUrl) {
    throw new Error('scrapeMatchOdds method must be implemented');
  }
}

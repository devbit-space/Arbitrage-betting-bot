import { 
  calculateArbitragePercentage, 
  calculateOptimalStakes, 
  validateOdds, 
  isProfitable,
  formatPercentage,
  formatOdds 
} from '../utils/helpers.js';
import { config } from '../../config/config.js';
import logger from '../utils/logger.js';

export class ArbitrageCalculator {
  constructor() {
    this.minProfitPercentage = config.arbitrage.minProfitPercentage;
    this.maxProfitPercentage = config.arbitrage.maxProfitPercentage;
  }

  // Calculate arbitrage opportunity for a single match across bookmakers
  calculateArbitrage(matchData) {
    try {
      // Group odds by match name
      const matchGroups = this.groupByMatch(matchData);
      const opportunities = [];

      for (const [matchName, bookmakerData] of Object.entries(matchGroups)) {
        const opportunity = this.findArbitrageForMatch(matchName, bookmakerData);
        if (opportunity) {
          opportunities.push(opportunity);
        }
      }

      return opportunities;
    } catch (error) {
      logger.error(`Error calculating arbitrage: ${error.message}`);
      return [];
    }
  }

  // Group match data by match name
  groupByMatch(matchData) {
    const groups = {};

    matchData.forEach(data => {
      if (!data.matchName || !data.odds || data.odds.length < 2) {
        return;
      }

      const key = data.matchName.toLowerCase().trim();
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(data);
    });

    return groups;
  }

  // Find arbitrage opportunity for a specific match
  findArbitrageForMatch(matchName, bookmakerData) {
    try {
      // Need at least 2 bookmakers with different odds
      if (bookmakerData.length < 2) {
        return null;
      }

      // Find the best odds for each outcome
      const bestOdds = this.findBestOdds(bookmakerData);
      
      if (bestOdds.length < 2) {
        return null;
      }

      // Calculate arbitrage percentage
      const arbitragePercentage = calculateArbitragePercentage(bestOdds);
      
      // Check if it's profitable and within reasonable range
      if (!isProfitable(arbitragePercentage, this.minProfitPercentage) || 
          arbitragePercentage > this.maxProfitPercentage) {
        return null;
      }

      // Calculate optimal stakes
      const optimalStakes = calculateOptimalStakes(bestOdds, 100);

      // Build opportunity object
      const opportunity = {
        matchName: bookmakerData[0].matchName,
        sport: bookmakerData[0].sport,
        time: bookmakerData[0].time,
        arbitragePercentage: arbitragePercentage,
        market: 'Head-to-Head',
        bets: [],
        totalStake: 100,
        profit: (100 * arbitragePercentage / 100).toFixed(2)
      };

      // Add bet details
      bestOdds.forEach((odds, index) => {
        const bookmaker = bookmakerData.find(data => 
          data.odds.includes(odds) || Math.abs(data.odds[0] - odds) < 0.01
        );

        if (bookmaker) {
          opportunity.bets.push({
            bookmaker: bookmaker.bookmaker,
            odds: odds,
            stake: optimalStakes[index].toFixed(2),
            team: bookmaker.teams ? bookmaker.teams[index] : `Option ${index + 1}`
          });
        }
      });

      logger.info(`Found arbitrage opportunity: ${matchName} - ${formatPercentage(arbitragePercentage)}%`);
      return opportunity;

    } catch (error) {
      logger.error(`Error finding arbitrage for match ${matchName}: ${error.message}`);
      return null;
    }
  }

  // Find the best odds for each outcome across bookmakers
  findBestOdds(bookmakerData) {
    const bestOdds = [];
    
    // For head-to-head, we need exactly 2 outcomes
    const outcomes = 2;
    
    for (let i = 0; i < outcomes; i++) {
      let bestOdd = 0;
      let bestBookmaker = null;
      
      bookmakerData.forEach(data => {
        if (data.odds && data.odds[i] && data.odds[i] > bestOdd) {
          bestOdd = data.odds[i];
          bestBookmaker = data;
        }
      });
      
      if (bestOdd > 0) {
        bestOdds.push(bestOdd);
      }
    }
    
    return bestOdds;
  }

  // Calculate arbitrage for multiple outcomes (e.g., 1X2 in soccer)
  calculateMultiOutcomeArbitrage(matchData, outcomes = 3) {
    try {
      const opportunities = [];
      const matchGroups = this.groupByMatch(matchData);

      for (const [matchName, bookmakerData] of Object.entries(matchGroups)) {
        const opportunity = this.findMultiOutcomeArbitrage(matchName, bookmakerData, outcomes);
        if (opportunity) {
          opportunities.push(opportunity);
        }
      }

      return opportunities;
    } catch (error) {
      logger.error(`Error calculating multi-outcome arbitrage: ${error.message}`);
      return [];
    }
  }

  // Find arbitrage for multiple outcomes
  findMultiOutcomeArbitrage(matchName, bookmakerData, outcomes) {
    try {
      if (bookmakerData.length < 2) {
        return null;
      }

      // Find best odds for each outcome
      const bestOdds = [];
      
      for (let i = 0; i < outcomes; i++) {
        let bestOdd = 0;
        
        bookmakerData.forEach(data => {
          if (data.odds && data.odds[i] && data.odds[i] > bestOdd) {
            bestOdd = data.odds[i];
          }
        });
        
        if (bestOdd > 0) {
          bestOdds.push(bestOdd);
        }
      }

      if (bestOdds.length < outcomes) {
        return null;
      }

      // Calculate arbitrage percentage
      const arbitragePercentage = calculateArbitragePercentage(bestOdds);
      
      if (!isProfitable(arbitragePercentage, this.minProfitPercentage) || 
          arbitragePercentage > this.maxProfitPercentage) {
        return null;
      }

      // Calculate optimal stakes
      const optimalStakes = calculateOptimalStakes(bestOdds, 100);

      // Build opportunity object
      const opportunity = {
        matchName: bookmakerData[0].matchName,
        sport: bookmakerData[0].sport,
        time: bookmakerData[0].time,
        arbitragePercentage: arbitragePercentage,
        market: outcomes === 3 ? '1X2' : `${outcomes}-Way`,
        bets: [],
        totalStake: 100,
        profit: (100 * arbitragePercentage / 100).toFixed(2)
      };

      // Add bet details
      bestOdds.forEach((odds, index) => {
        const bookmaker = bookmakerData.find(data => 
          data.odds && data.odds[index] && 
          Math.abs(data.odds[index] - odds) < 0.01
        );

        if (bookmaker) {
          opportunity.bets.push({
            bookmaker: bookmaker.bookmaker,
            odds: odds,
            stake: optimalStakes[index].toFixed(2),
            outcome: this.getOutcomeLabel(index, outcomes)
          });
        }
      });

      logger.info(`Found multi-outcome arbitrage: ${matchName} - ${formatPercentage(arbitragePercentage)}%`);
      return opportunity;

    } catch (error) {
      logger.error(`Error finding multi-outcome arbitrage for ${matchName}: ${error.message}`);
      return null;
    }
  }

  // Get outcome label based on index and number of outcomes
  getOutcomeLabel(index, outcomes) {
    if (outcomes === 2) {
      return index === 0 ? 'Home' : 'Away';
    } else if (outcomes === 3) {
      return index === 0 ? 'Home' : index === 1 ? 'Draw' : 'Away';
    } else {
      return `Option ${index + 1}`;
    }
  }

  // Validate arbitrage opportunity
  validateOpportunity(opportunity) {
    if (!opportunity || !opportunity.bets || opportunity.bets.length < 2) {
      return false;
    }

    // Check if arbitrage percentage is valid
    if (opportunity.arbitragePercentage < this.minProfitPercentage || 
        opportunity.arbitragePercentage > this.maxProfitPercentage) {
      return false;
    }

    // Check if all odds are valid
    const odds = opportunity.bets.map(bet => bet.odds);
    if (!validateOdds(odds)) {
      return false;
    }

    // Verify arbitrage calculation
    const calculatedPercentage = calculateArbitragePercentage(odds);
    if (Math.abs(calculatedPercentage - opportunity.arbitragePercentage) > 0.1) {
      return false;
    }

    return true;
  }
}

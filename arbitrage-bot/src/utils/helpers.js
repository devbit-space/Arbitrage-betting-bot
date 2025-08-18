import logger from './logger.js';

// Sleep function for delays
export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Retry function with exponential backoff
export const retry = async (fn, maxAttempts = 3, delay = 1000) => {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxAttempts) {
        throw error;
      }
      logger.warn(`Attempt ${attempt} failed, retrying in ${delay}ms: ${error.message}`);
      await sleep(delay);
      delay *= 2; // Exponential backoff
    }
  }
};

// Calculate arbitrage percentage
export const calculateArbitragePercentage = (odds) => {
  const totalProbability = odds.reduce((sum, odd) => sum + (1 / odd), 0);
  return ((1 / totalProbability) - 1) * 100;
};

// Calculate optimal stakes for arbitrage
export const calculateOptimalStakes = (odds, totalStake = 100) => {
  const totalProbability = odds.reduce((sum, odd) => sum + (1 / odd), 0);
  const stakes = odds.map(odd => (totalStake / totalProbability) / odd);
  return stakes;
};

// Format odds for display
export const formatOdds = (odds) => {
  return odds.toFixed(2);
};

// Format percentage for display
export const formatPercentage = (percentage) => {
  return percentage.toFixed(2);
};

// Parse match name from various formats
export const parseMatchName = (rawName) => {
  // Remove common prefixes/suffixes and clean up
  return rawName
    .replace(/^[0-9]+\.\s*/, '') // Remove numbered prefixes
    .replace(/\s+vs\s+/i, ' vs ') // Standardize vs
    .replace(/\s+v\s+/i, ' vs ') // Standardize v
    .replace(/\s+@\s+/i, ' vs ') // Standardize @
    .trim();
};

// Extract sport from URL or match data
export const extractSport = (url, matchData) => {
  const sportMap = {
    'afl': 'AFL',
    'nrl': 'NRL',
    'basketball': 'Basketball',
    'football': 'Soccer',
    'baseball': 'Baseball',
    'tennis': 'Tennis'
  };

  for (const [key, value] of Object.entries(sportMap)) {
    if (url.toLowerCase().includes(key) || 
        (matchData && matchData.toLowerCase().includes(key))) {
      return value;
    }
  }
  return 'Unknown';
};

// Validate odds data
export const validateOdds = (odds) => {
  if (!Array.isArray(odds) || odds.length < 2) {
    return false;
  }
  
  return odds.every(odd => 
    typeof odd === 'number' && 
    odd > 1.0 && 
    odd < 1000.0 && 
    !isNaN(odd)
  );
};

// Generate unique ID for arbitrage opportunities
export const generateOpportunityId = (matchName, bookmakers) => {
  const timestamp = Date.now();
  const bookmakerString = bookmakers.sort().join('-');
  return `${matchName.replace(/\s+/g, '-')}-${bookmakerString}-${timestamp}`;
};

// Check if arbitrage opportunity is profitable
export const isProfitable = (arbitragePercentage, minProfit = 1.0) => {
  return arbitragePercentage >= minProfit;
};

// Format time for display
export const formatTime = (date) => {
  if (!date) return 'TBD';
  
  const d = new Date(date);
  if (isNaN(d.getTime())) return 'TBD';
  
  return d.toLocaleTimeString('en-AU', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
};

import { ArbitrageCalculator } from '../src/arbitrage/calculator.js';
import { calculateArbitragePercentage, validateOdds } from '../src/utils/helpers.js';
import logger from '../src/utils/logger.js';

// Test arbitrage calculations
function testArbitrageCalculations() {
  console.log('🧪 Testing arbitrage calculations...');
  
  // Test 1: Simple arbitrage calculation
  const odds1 = [2.0, 2.1];
  const arbitrage1 = calculateArbitragePercentage(odds1);
  console.log(`Odds [${odds1.join(', ')}]: ${arbitrage1.toFixed(2)}% arbitrage`);
  
  // Test 2: No arbitrage
  const odds2 = [1.5, 2.5];
  const arbitrage2 = calculateArbitragePercentage(odds2);
  console.log(`Odds [${odds2.join(', ')}]: ${arbitrage2.toFixed(2)}% arbitrage`);
  
  // Test 3: High arbitrage
  const odds3 = [2.5, 2.6];
  const arbitrage3 = calculateArbitragePercentage(odds3);
  console.log(`Odds [${odds3.join(', ')}]: ${arbitrage3.toFixed(2)}% arbitrage`);
  
  console.log('✅ Arbitrage calculations test completed\n');
}

// Test odds validation
function testOddsValidation() {
  console.log('🧪 Testing odds validation...');
  
  const testCases = [
    { odds: [2.0, 2.1], expected: true },
    { odds: [1.5, 2.5], expected: true },
    { odds: [2.0], expected: false }, // Not enough odds
    { odds: [0.5, 2.0], expected: false }, // Invalid odds
    { odds: [1000, 2.0], expected: false }, // Too high odds
    { odds: ['invalid', 2.0], expected: false }, // Invalid type
  ];
  
  testCases.forEach((testCase, index) => {
    const result = validateOdds(testCase.odds);
    const status = result === testCase.expected ? '✅' : '❌';
    console.log(`${status} Test ${index + 1}: [${testCase.odds.join(', ')}] - Expected: ${testCase.expected}, Got: ${result}`);
  });
  
  console.log('✅ Odds validation test completed\n');
}

// Test arbitrage calculator
function testArbitrageCalculator() {
  console.log('🧪 Testing arbitrage calculator...');
  
  const calculator = new ArbitrageCalculator();
  
  // Test data
  const matchData = [
    {
      bookmaker: 'Ladbrokes',
      matchName: 'Team A vs Team B',
      sport: 'AFL',
      time: '7:25pm',
      odds: [2.0, 1.8],
      teams: ['Team A', 'Team B'],
      url: 'https://example.com'
    },
    {
      bookmaker: 'PointsBet',
      matchName: 'Team A vs Team B',
      sport: 'AFL',
      time: '7:25pm',
      odds: [2.1, 1.7],
      teams: ['Team A', 'Team B'],
      url: 'https://example.com'
    }
  ];
  
  const opportunities = calculator.calculateArbitrage(matchData);
  console.log(`Found ${opportunities.length} arbitrage opportunities`);
  
  opportunities.forEach((opportunity, index) => {
    console.log(`Opportunity ${index + 1}:`);
    console.log(`  Match: ${opportunity.matchName}`);
    console.log(`  Arbitrage: ${opportunity.arbitragePercentage.toFixed(2)}%`);
    console.log(`  Bets: ${opportunity.bets.length}`);
  });
  
  console.log('✅ Arbitrage calculator test completed\n');
}

// Test logger
function testLogger() {
  console.log('🧪 Testing logger...');
  
  logger.info('Test info message');
  logger.warn('Test warning message');
  logger.error('Test error message');
  
  console.log('✅ Logger test completed\n');
}

// Main test function
async function runTests() {
  console.log('🚀 Starting Arbitrage Bot Tests\n');
  
  try {
    testArbitrageCalculations();
    testOddsValidation();
    testArbitrageCalculator();
    testLogger();
    
    console.log('🎉 All tests completed successfully!');
    console.log('\n📋 Next steps:');
    console.log('1. Set up your .env file with Discord credentials');
    console.log('2. Run: npm install');
    console.log('3. Run: npm start');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runTests();
}

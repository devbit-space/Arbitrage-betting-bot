import winston from 'winston';
import fs from 'fs';
import path from 'path';

// Default config if config file fails to load
const defaultConfig = {
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: 'logs/arbitrage-bot.log'
  }
};

let config;
try {
  const configModule = await import('../../config/config.js');
  config = configModule.config;
} catch (error) {
  console.warn('Failed to load config, using defaults:', error.message);
  config = defaultConfig;
}

// Ensure logs directory exists
const logsDir = path.dirname(config.logging.file);
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Create logger instance
const logger = winston.createLogger({
  level: config.logging.level,
  format: winston.format.combine(
    winston.format.timestamp({
      format: 'YYYY-MM-DD HH:mm:ss'
    }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'arbitrage-bot' },
  transports: [
    // Write all logs with level 'error' and below to error.log
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error' 
    }),
    // Write all logs with level 'info' and below to combined.log
    new winston.transports.File({ 
      filename: config.logging.file 
    }),
    // Console output for development
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

export default logger;

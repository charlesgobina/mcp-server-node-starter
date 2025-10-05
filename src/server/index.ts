#!/usr/bin/env node
import app from '../app.js';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

const PORT = config.port;

app.listen(PORT, () => {
  logger.info(`🚀 MCP Server running on http://localhost:${PORT}`);
  logger.info(`📡 MCP endpoint: http://localhost:${PORT}/mcp`);
  logger.info(`💚 Health check: http://localhost:${PORT}/health`);
  logger.info(`Environment: ${config.nodeEnv}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

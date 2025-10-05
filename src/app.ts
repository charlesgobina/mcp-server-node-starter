import express from 'express';
import cors from 'cors';
import { config, validateConfig } from './config/index.js';
import { logger } from './utils/logger.js';
import { registerAllTools } from './tools/index.js';
import { setupMCPHandlers, handleMCPRequest } from './controllers/mcp.controller.js';

// Validate configuration
validateConfig();

// Create Express app
const app = express();

// Middleware
app.use(cors({ origin: config.cors.origin }));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// Register all tools
registerAllTools();

// Setup MCP handlers
setupMCPHandlers();

// Routes
app.get('/', (req, res) => {
  res.json({
    name: config.server.name,
    version: config.server.version,
    status: 'running',
    transport: 'Streamable HTTP',
    endpoints: {
      mcp: 'POST /mcp - MCP protocol endpoint',
      health: 'GET /health - Health check',
    },
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    server: config.server.name,
    version: config.server.version,
    timestamp: new Date().toISOString(),
  });
});

// MCP endpoint
app.post('/mcp', handleMCPRequest);

// 404 handler
app.use((req, res) => {
  logger.warn(`404 - Route not found: ${req.method} ${req.path}`);
  res.status(404).json({
    error: 'Not found',
    message: `Route ${req.method} ${req.path} does not exist`,
    availableEndpoints: {
      root: 'GET /',
      health: 'GET /health',
      mcp: 'POST /mcp'
    }
  });
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Unhandled error:', err.message, { stack: err.stack });
  res.status(500).json({
    error: 'Internal server error',
    message: config.nodeEnv === 'development' ? err.message : 'An unexpected error occurred'
  });
});

export default app;

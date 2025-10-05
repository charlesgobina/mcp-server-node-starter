import { toolRegistry } from '../services/tool-registry.js';
import { webSearchTool } from './web-search.tool.js';
import { logger } from '../utils/logger.js';

/**
 * Register all tools
 * Add new tools here as you create them
 */
export function registerAllTools() {
  logger.info('Registering tools...');

  // Register tools
  toolRegistry.register(webSearchTool);

  // Add more tools here:
  // toolRegistry.register(calculatorTool);
  // toolRegistry.register(weatherTool);
  // etc...

  logger.info(`Total tools registered: ${toolRegistry.count()}`);
}

// Export for convenience
export { toolRegistry };

import type { Request, Response } from 'express';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { toolRegistry } from '../tools/index.js';
import { logger } from '../utils/logger.js';
import { config } from '../config/index.js';

// Create MCP server instance (singleton)
const mcpServer = new Server(
  {
    name: config.server.name,
    version: config.server.version,
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Setup request handlers
export function setupMCPHandlers() {
  // Handle tool listing
  mcpServer.setRequestHandler(ListToolsRequestSchema, async () => {
    logger.debug('Listing tools');
    return {
      tools: toolRegistry.list(),
    };
  });

  // Handle tool calls
  mcpServer.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    logger.info(`Tool called: ${name}`, args);

    const tool = toolRegistry.get(name);

    if (!tool) {
      logger.error(`Tool not found: ${name}`);
      return {
        content: [
          {
            type: 'text' as const,
            text: `Error: Tool "${name}" not found`,
          },
        ],
        isError: true,
      };
    }

    try {
      const result = await tool.handler(args || {});
      logger.debug(`Tool ${name} executed successfully`);
      return {
        ...result,
        content: result.content.map(item => ({
          ...item,
          type: item.type as 'text' | 'image' | 'resource',
        })),
      };
    } catch (error: any) {
      logger.error(`Tool ${name} failed:`, error.message);
      return {
        content: [
          {
            type: 'text' as const,
            text: `Error executing tool "${name}": ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  });

  logger.info('MCP handlers configured');
}

// MCP endpoint handler
export async function handleMCPRequest(req: Request, res: Response) {
  try {
    // Create a new transport for this request
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined, // Stateless mode
      enableJsonResponse: true,       // Return JSON responses
    });

    // Connect server to transport
    await mcpServer.connect(transport);

    // Handle the request
    await transport.handleRequest(req, res, req.body);
  } catch (error: any) {
    logger.error('MCP request error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

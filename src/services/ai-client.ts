import OpenAI from 'openai';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

export class AIClient {
  private openai: OpenAI;
  private mcpClient: Client;
  private mcpTransport: StreamableHTTPClientTransport | null = null;
  private connected = false;

  constructor() {
    this.openai = new OpenAI({
      apiKey: config.openai.apiKey,
    });

    this.mcpClient = new Client(
      {
        name: 'ai-client',
        version: '1.0.0',
      },
      {
        capabilities: {},
      }
    );
  }

  /**
   * Connect to MCP server
   */
  async connect(serverUrl: string = `http://localhost:${config.port}/mcp`) {
    if (this.connected) {
      logger.warn('Already connected to MCP server');
      return;
    }

    try {
      this.mcpTransport = new StreamableHTTPClientTransport(new URL(serverUrl));
      await this.mcpClient.connect(this.mcpTransport);
      this.connected = true;
      logger.info(`Connected to MCP server at ${serverUrl}`);
    } catch (error: any) {
      logger.error('Failed to connect to MCP server:', error.message);
      throw error;
    }
  }

  /**
   * Disconnect from MCP server
   */
  async disconnect() {
    if (!this.connected) {
      return;
    }

    try {
      await this.mcpClient.close();
      this.connected = false;
      logger.info('Disconnected from MCP server');
    } catch (error: any) {
      logger.error('Error disconnecting:', error.message);
    }
  }

  /**
   * Get available tools from MCP server
   */
  private async getTools() {
    if (!this.connected) {
      throw new Error('Not connected to MCP server');
    }

    const { tools } = await this.mcpClient.listTools();

    // Convert MCP tools to OpenAI format
    return tools.map((tool) => ({
      type: 'function' as const,
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.inputSchema,
      },
    }));
  }

  /**
   * Call an MCP tool
   */
  private async callTool(name: string, args: any) {
    if (!this.connected) {
      throw new Error('Not connected to MCP server');
    }

    logger.info(`Calling tool: ${name}`);
    const result = await this.mcpClient.callTool({
      name,
      arguments: args,
    });

    return result.content[0]?.text || JSON.stringify(result.content);
  }

  /**
   * Chat with AI using available tools
   */
  async chat(userMessage: string): Promise<string> {
    try {
      if (!this.connected) {
        throw new Error('Not connected to MCP server. Call connect() first.');
      }

      // Get available tools
      const tools = await this.getTools();

      logger.info(`User: ${userMessage}`);
      logger.info(`Available tools: ${tools.map((t) => t.function.name).join(', ')}`);

      // Create messages array
      const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
        {
          role: 'system',
          content:
            'You are a helpful AI assistant with access to web search and other tools. Use them when needed to provide accurate, up-to-date information.',
        },
        {
          role: 'user',
          content: userMessage,
        },
      ];

      // Initial API call
      let response = await this.openai.chat.completions.create({
        model: config.openai.model,
        messages,
        tools,
        tool_choice: 'auto',
      });

      let iterations = 0;
      const maxIterations = 5;

      // Handle tool calls
      while (response.choices[0]?.message?.tool_calls && iterations < maxIterations) {
        iterations++;
        const toolCalls = response.choices[0].message.tool_calls;

        logger.debug(`Tool calls requested: ${toolCalls.length}`);

        // Add assistant message to conversation
        messages.push(response.choices[0].message);

        // Execute each tool call
        for (const toolCall of toolCalls) {
          if (toolCall.type !== 'function') continue;

          const functionName = toolCall.function.name;
          const functionArgs = JSON.parse(toolCall.function.arguments);

          logger.info(`Executing tool: ${functionName}`, functionArgs);

          // Call the MCP tool
          const toolResult = await this.callTool(functionName, functionArgs);

          // Add tool result to messages
          messages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: toolResult,
          });
        }

        // Get next response from AI
        response = await this.openai.chat.completions.create({
          model: config.openai.model,
          messages,
          tools,
          tool_choice: 'auto',
        });
      }

      const finalResponse = response.choices[0]?.message?.content || 'No response generated';
      logger.info(`Assistant: ${finalResponse.substring(0, 100)}...`);

      return finalResponse;
    } catch (error: any) {
      logger.error('Chat error:', error.message);
      throw error;
    }
  }
}

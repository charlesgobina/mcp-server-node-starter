import { TavilyClient } from 'tavily';
import type { Tool, ToolResult } from '../types/index.js';
import { logger } from '../utils/logger.js';
import { config } from '../config/index.js';

// Initialize Tavily client
const tavilyClient = new TavilyClient({ apiKey: config.tavily.apiKey });

/**
 * Web Search Tool using Tavily API
 * Searches the web and returns high-quality, AI-optimized results
 */
async function webSearchHandler(args: {
  query: string;
  maxResults?: number;
  searchDepth?: 'basic' | 'advanced';
}): Promise<ToolResult> {
  try {
    const { query, maxResults = 5, searchDepth = 'basic' } = args;

    logger.info(`Searching web for: "${query}" (depth: ${searchDepth})`);

    // Perform search with Tavily
    const response = await tavilyClient.search(query);

    if (!response.results || response.results.length === 0) {
      return {
        content: [
          {
            type: 'text',
            text: `No results found for "${query}"`,
          },
        ],
      };
    }

    const resultText = formatResults(query, response);

    return {
      content: [
        {
          type: 'text',
          text: resultText,
        },
      ],
    };
  } catch (error: any) {
    logger.error('Web search failed:', error.message);
    return {
      content: [
        {
          type: 'text',
          text: `Error performing web search: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
}

function formatResults(query: string, response: any): string {
  let output = `Web search results for "${query}":\n\n`;

  // Add AI-generated answer if available
  if (response.answer) {
    output += `📝 AI Summary:\n${response.answer}\n\n`;
    output += `---\n\n`;
  }

  // Add search results
  output += `🔍 Search Results:\n\n`;

  response.results.forEach((result: any, index: number) => {
    output += `${index + 1}. **${result.title}**\n`;
    output += `   URL: ${result.url}\n`;
    output += `   ${result.content}\n`;

    if (result.score) {
      output += `   Relevance: ${(result.score * 100).toFixed(0)}%\n`;
    }

    output += `\n`;
  });

  return output.trim();
}

export const webSearchTool: Tool = {
  name: 'web_search',
  description:
    'Search the web for current information using Tavily AI search. Returns AI-summarized answer and top search results with titles, URLs, and content snippets. Best for finding recent news, facts, or information not in the AI model training data.',
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'The search query',
      },
      maxResults: {
        type: 'number',
        description: 'Maximum number of results to return (default: 5, max: 10)',
      },
      searchDepth: {
        type: 'string',
        enum: ['basic', 'advanced'],
        description:
          'Search depth: "basic" for quick results, "advanced" for comprehensive search (default: basic)',
      },
    },
    required: ['query'],
  },
  handler: webSearchHandler,
};

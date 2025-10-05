# MCP Server Node Starter

A starter template for building MCP (Model Context Protocol) servers with Node.js, TypeScript, and Express. Features Streamable HTTP transport, web search capabilities (single tool available), and AI-powered tool interactions (for demo purposes).

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)

## Features

- ✅ **Streamable HTTP Transport** - Web-accessible MCP server
- ✅ **Web Search Tool** - Powered by Tavily AI search
- ✅ **AI Client** - OpenAI integration with tool use
- ✅ **Scalable Architecture** - Clean folder structure for growth
- ✅ **TypeScript** - Full type safety with strict mode
- ✅ **Production Ready** - Logging, error handling, configuration

## Quick Start

### 1. Clone and Install

```bash
git clone git@github.com:charlesgobina/mcp-server-node-starter.git
cd mcp-server-node-starter
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and add your API keys:

```bash
cp .env.example .env
```

Edit `.env` with your API keys:
```env
OPENAI_API_KEY=sk-your-openai-key
TAVILY_API_KEY=tvly-your-tavily-key
```

> **Get API Keys:**
> - OpenAI: https://platform.openai.com/api-keys
> - Tavily: https://app.tavily.com/

### 3. Build and Start the Server

```bash
npm run build
npm start
```

You should see:
```
🚀 MCP Server running on http://localhost:3000
📡 MCP endpoint: http://localhost:3000/mcp
💚 Health check: http://localhost:3000/health
```

### 4. Test with AI Client

In a new terminal:

```bash
npm run ask "Search for the latest AI developments"
```

Or for development with auto-reload:

```bash
npm run dev
```

## Project Structure

```
src/
├── config/              # Configuration and environment
│   └── index.ts
├── types/               # TypeScript type definitions
│   └── index.ts
├── utils/               # Utilities (logger, etc.)
│   └── logger.ts
├── tools/               # MCP tools
│   ├── index.ts         # Tool registration
│   └── web-search.tool.ts
├── services/            # Business logic
│   ├── tool-registry.ts # Tool management
│   └── ai-client.ts     # AI integration (for client)
├── controllers/         # Request handlers
│   └── mcp.controller.ts
├── middleware/          # Express middleware (future)
├── server/              # Server entry point
│   └── index.ts
├── client/              # Client applications
│   └── cli.ts           # CLI client
└── app.ts               # Express app setup
```

## Available Scripts

```bash
# Production
npm run build       # Compile TypeScript to dist/
npm start           # Start the built server
npm run ask "..."   # Ask a question using AI client + tools

# Development
npm run dev         # Build + start server with nodemon (auto-reload)
npm run start:dev   # Start server in dev mode (tsx, no build needed)
npm run ask:dev "..." # Ask using dev client (tsx, no build needed)
npm run build:watch # Watch mode for TypeScript compilation

# Utilities
npm run clean       # Remove dist folder
```

## How It Works

### Architecture

```
┌─────────────┐      ┌──────────────┐      ┌──────────────┐
│   AI Client │ ───► │  MCP Server  │ ───► │  Tavily API  │
│  (OpenAI)   │ ◄─── │   (Express)  │ ◄─── │ (Web Search) │
└─────────────┘      └──────────────┘      └──────────────┘
```

### Request Flow

1. **User asks a question** via CLI client
2. **Client connects to MCP server** at `http://localhost:3000/mcp`
3. **Gets available tools** from the server
4. **Sends question to OpenAI** with tools list
5. **OpenAI decides to use `web_search` tool**
6. **Client calls the tool** via MCP protocol
7. **Server executes web search** using Tavily
8. **Results sent back** to OpenAI
9. **OpenAI formats final answer** for the user

## Adding New Tools

### Step 1: Create Tool File

Create `src/tools/your-tool.tool.ts`:

```typescript
import type { Tool, ToolResult } from '../types/index.js';
import { logger } from '../utils/logger.js';

async function yourToolHandler(args: { param1: string }): Promise<ToolResult> {
  try {
    // Your tool logic here
    const result = doSomething(args.param1);

    return {
      content: [{
        type: 'text',
        text: `Result: ${result}`,
      }],
    };
  } catch (error: any) {
    logger.error('Tool error:', error.message);
    return {
      content: [{ type: 'text', text: `Error: ${error.message}` }],
      isError: true,
    };
  }
}

export const yourTool: Tool = {
  name: 'your_tool',
  description: 'What your tool does',
  inputSchema: {
    type: 'object',
    properties: {
      param1: {
        type: 'string',
        description: 'Parameter description',
      },
    },
    required: ['param1'],
  },
  handler: yourToolHandler,
};
```

### Step 2: Register Tool

In `src/tools/index.ts`:

```typescript
import { yourTool } from './your-tool.tool.js';

export function registerAllTools() {
  logger.info('Registering tools...');

  toolRegistry.register(webSearchTool);
  toolRegistry.register(yourTool);  // Add this line

  logger.info(`Total tools registered: ${toolRegistry.count()}`);
}
```

### Step 3: Restart Server

```bash
# Stop server (Ctrl+C)
npm start
```

Your tool is now available to AI!

## Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Server port (default: 3000) |
| `NODE_ENV` | No | Environment (development/production) |
| `LOG_LEVEL` | No | Logging level (debug/info/warn/error) |
| `OPENAI_API_KEY` | Yes | OpenAI API key |
| `OPENAI_MODEL` | No | Model to use (default: gpt-4o-mini) |
| `TAVILY_API_KEY` | Yes | Tavily API key for web search |
| `SERVER_NAME` | No | Server name for MCP |
| `CORS_ORIGIN` | No | CORS origin (default: *) |

### Server Configuration

Edit `src/config/index.ts` to modify server behavior.

## API Endpoints

### Health Check
```bash
GET /health
```

Response:
```json
{
  "status": "ok",
  "server": "mcp-server",
  "version": "1.0.0",
  "timestamp": "2025-10-04T17:39:00.000Z"
}
```

### Server Info
```bash
GET /
```

Response:
```json
{
  "name": "mcp-server",
  "version": "1.0.0",
  "status": "running",
  "transport": "Streamable HTTP",
  "endpoints": {
    "mcp": "POST /mcp - MCP protocol endpoint",
    "health": "GET /health - Health check"
  }
}
```

### MCP Protocol
```bash
POST /mcp
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "method": "tools/list",
  "id": 1
}
```

## Deployment

### Docker (Coming Soon)

```bash
docker build -t mcp-server .
docker run -p 3000:3000 --env-file .env mcp-server
```

### Cloud Platforms

Deploy to:
- **Railway**: `railway up`
- **Render**: Connect GitHub repo
- **Fly.io**: `fly deploy`
- **Vercel**: Serverless functions

## Development

### File Naming Conventions

- Controllers: `*.controller.ts`
- Services: `*.service.ts`
- Tools: `*.tool.ts`
- Types: `*.types.ts`
- Utils: `*.util.ts`

### Best Practices

1. **Always use `type` imports** for TypeScript types
2. **Log important operations** using the logger
3. **Handle errors gracefully** in tools
4. **Validate inputs** in tool handlers
5. **Keep tools focused** - one tool, one purpose
6. **Document your code** with JSDoc comments

## Troubleshooting

### Server won't start

```bash
# Kill processes on port 3000
lsof -ti:3000 | xargs kill -9

# Restart
npm start
```

### "Configuration errors"

Check `.env` file has required API keys:
- `OPENAI_API_KEY`
- `TAVILY_API_KEY`

### Tools not appearing

1. Check tool is registered in `src/tools/index.ts`
2. Check server logs for registration confirmation
3. Restart server after adding tools

### AI not using tools

- Make your question explicit (e.g., "Search for...")
- Check logs to see what tools AI sees
- Try with a simpler question first

## Learning Resources

- **MCP Specification**: https://modelcontextprotocol.io/specification
- **TypeScript Docs**: https://www.typescriptlang.org/docs
- **OpenAI Function Calling**: https://platform.openai.com/docs/guides/function-calling
- **Tavily API**: https://docs.tavily.com

## Examples

Check the `learn/` folder for tutorial examples and documentation.

## Why Use This Template?

- **🚀 Quick Start** - Get your MCP server running in minutes
- **📦 Best Practices** - Production-ready architecture and error handling
- **🔧 Easy to Extend** - Simple tool registration system
- **📚 Well Documented** - Comprehensive README and code comments
- **🎯 Type Safe** - Full TypeScript support
- **🔌 Plug & Play** - Works with any MCP-compatible client

## Use Cases

- **AI Assistants** - Give AI models access to real-time data
- **Research Tools** - Search, analyze, and process information
- **Automation** - Build AI-powered workflows and pipelines
- **Integration** - Connect AI to your existing APIs and services

## What is MCP?

The **Model Context Protocol (MCP)** is an open standard that enables AI models to securely interact with external tools and data sources. Think of it as a USB port for AI - a universal way to plug in new capabilities.

**Learn more:** https://modelcontextprotocol.io

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-tool`)
3. Commit your changes (`git commit -m 'Add amazing tool'`)
4. Push to the branch (`git push origin feature/amazing-tool`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built with the [Model Context Protocol SDK](https://github.com/modelcontextprotocol/sdk)
- Powered by [OpenAI](https://openai.com) and [Tavily](https://tavily.com)

---

**⭐ Star this repo if you found it helpful!**

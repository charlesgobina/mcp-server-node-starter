# Contributing to MCP Server Node Starter

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to this project.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/mcp-server-node-starter.git`
3. Create a feature branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Test your changes
6. Commit and push
7. Open a Pull Request

## Development Setup

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Add your API keys to .env
# OPENAI_API_KEY=...
# TAVILY_API_KEY=...

# Start development server
npm run dev
```

## Adding a New Tool

### 1. Create Tool File

Create a new file in `src/tools/` following the naming convention `your-tool.tool.ts`:

```typescript
import type { Tool, ToolResult } from '../types/index.js';
import { logger } from '../utils/logger.js';

async function yourToolHandler(args: { param: string }): Promise<ToolResult> {
  try {
    // Your implementation here
    const result = doSomething(args.param);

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
  name: 'your_tool_name',
  description: 'Clear description of what your tool does',
  inputSchema: {
    type: 'object',
    properties: {
      param: {
        type: 'string',
        description: 'Parameter description',
      },
    },
    required: ['param'],
  },
  handler: yourToolHandler,
};
```

### 2. Register Your Tool

Add your tool to `src/tools/index.ts`:

```typescript
import { yourTool } from './your-tool.tool.js';

export function registerAllTools() {
  logger.info('Registering tools...');

  toolRegistry.register(webSearchTool);
  toolRegistry.register(yourTool); // Add this line

  logger.info(`Total tools registered: ${toolRegistry.count()}`);
}
```

### 3. Test Your Tool

```bash
# Restart the server
npm run dev

# Test with the CLI client
npm run ask "Use your tool with this input"
```

## Code Style Guidelines

- Use TypeScript for all code
- Follow existing naming conventions:
  - Files: `kebab-case.ts`
  - Controllers: `*.controller.ts`
  - Services: `*.service.ts`
  - Tools: `*.tool.ts`
- Use `type` imports for TypeScript types
- Add JSDoc comments for public functions
- Keep functions small and focused
- Handle errors gracefully

## Pull Request Process

1. **Update Documentation** - If you add features, update the README
2. **Test Thoroughly** - Ensure your changes don't break existing functionality
3. **Follow Code Style** - Match the existing code style
4. **Write Clear Commits** - Use descriptive commit messages
5. **Keep PRs Focused** - One feature/fix per PR

### Commit Message Format

```
type: brief description

Longer description if needed

- Bullet points for details
```

Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`

Examples:
- `feat: add weather forecast tool`
- `fix: handle network errors in web search`
- `docs: update tool registration guide`

## What to Contribute

### Ideas for Contributions

- **New Tools** - Add integrations with APIs (weather, news, databases, etc.)
- **Documentation** - Improve guides, add examples, fix typos
- **Bug Fixes** - Report and fix issues
- **Performance** - Optimize code, reduce bundle size
- **Testing** - Add unit/integration tests
- **DevOps** - Docker support, CI/CD pipelines

### Tool Ideas

- Weather forecasting
- Database queries
- File operations
- Image generation/analysis
- Code execution
- Calendar/scheduling
- Email/notifications
- Data visualization

## Questions or Issues?

- **Bug Reports**: Open an issue with reproduction steps
- **Feature Requests**: Open an issue describing the feature
- **Questions**: Start a discussion or open an issue

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Help others learn and grow
- Keep discussions focused and professional

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

**Thank you for contributing!** 🎉

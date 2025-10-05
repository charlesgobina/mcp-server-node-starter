#!/usr/bin/env node
import { AIClient } from '../services/ai-client.js';
import { logger } from '../utils/logger.js';

async function main() {
  const client = new AIClient();

  try {
    // Connect to MCP server
    logger.info('Connecting to MCP server...');
    await client.connect();

    // Get user question from command line args
    const question = process.argv.slice(2).join(' ');

    if (!question) {
      console.log('\n❌ Please provide a question as command line argument');
      console.log('\nUsage: npm run ask "your question here"');
      console.log('\nExamples:');
      console.log('  npm run ask "What is the latest news about AI?"');
      console.log('  npm run ask "Search for information about TypeScript 5.0"');
      process.exit(1);
    }

    console.log('\n🤔 Question:', question);
    console.log('\n💭 Thinking...\n');

    // Get response from AI
    const response = await client.chat(question);

    console.log('🤖 Answer:');
    console.log(response);
    console.log('');

    // Disconnect
    await client.disconnect();
  } catch (error: any) {
    logger.error('Error:', error.message);
    process.exit(1);
  }
}

main();

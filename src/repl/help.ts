import { logger } from '../utils/logging/logger.js'

/**
 * Renders one help action (name + description) to the logger.
 */
function logAction(actionName: string, actionDescription: string): void {
  logger.info(`  ${actionName}`)
  logger.info(`    ${actionDescription}\n`)
}

/**
 * Prints the interactive help screen: available commands, chat/search tips,
 * and benchmark instructions.
 *
 * why: users discover commands through this screen; keeping it in one
 * function means the menu text stays in sync with the commands in index.ts.
 */
export function showHelp(): void {
  logger.info('\n📚 Available Actions:\n')

  logAction(
    'Start scraper (Library)',
    'Run the scraper to export your Perplexity history. If a checkpoint exists, you can resume or restart.'
  )

  logAction(
    'Search conversations',
    'Search through exported conversations using various modes: auto, semantic, RAG, or exact text.'
  )

  logAction(
    'Build vector index',
    'Build or update the local vector index from your exports to enable semantic search and RAG.'
  )

  logAction(
    'Reset all data',
    'Remove all stored checkpoints, authentication data, and the vector index to start fresh.'
  )

  logAction('Help', 'Display this help overview.')

  logAction('Exit', 'Close the application.')

  logger.info('\n💡 Chat with History:\n')
  logger.info('  • Engage in a continuous, multi-turn dialogue with your knowledge base.')
  logger.info('    The assistant maintains context and cites sources from your history.')

  logger.info('\n💡 Search & RAG Tips:\n')
  logger.info(
    '  • RAG: Ask history with Ollama. Combines vector retrieval with AI generation for comprehensive answers.'
  )
  logger.info(
    '    The pipeline now includes HyDE (generates a hypothetical answer passage before searching)'
  )
  logger.info(
    '    and cross-encoder reranking (rescores top candidates for higher precision) automatically.'
  )
  logger.info(
    '  • Auto Search: Intelligently switches between semantic and exact search based on query length.'
  )
  logger.info(
    '  • Semantic: Best for finding conceptually similar topics even without exact keyword matches.'
  )
  logger.info('  • Exact: Ideal for finding specific phrases or technical terms.\n')

  logger.info('🏋️  Benchmark:\n')
  logger.info(
    '  Run npm run benchmark to measure RAG pipeline latency across a set of test queries.'
  )
  logger.info(
    '  Requires a built vector index. Edit BENCHMARK_QUERIES in src/benchmark.ts to tailor to your history.\n'
  )
}

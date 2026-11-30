import type { ExportStrategy } from './export.strategy.js'
import type { ExtractedConversation } from '../scraper/conversation-extractor.js'
import type { Config } from '../utils/config.js'

/**
 * Export strategy that serializes a conversation to a Markdown file.
 * Writes to `config.exportDir` (the default export directory).
 *
 * why: markdown is the lowest-common-denominator export format — human
 * readable, diffable, and safe to store alongside other notes.
 */
const exporter: ExportStrategy = {
  name: 'markdown',
  fileExtension: '.md',
  outputDir(config: Config): string {
    return config.exportDir
  },
  format(conversation: ExtractedConversation): string {
    const headerTitle = `# ${conversation.title}\n\n`
    const metadataBlock =
      `**Space:** ${conversation.spaceName}  \n` +
      `**ID:** ${conversation.id}  \n` +
      `**Date:** ${conversation.timestamp.toISOString()}  \n\n`

    let content = headerTitle + metadataBlock + conversation.content

    if (conversation.sources && conversation.sources.length > 0) {
      content += `\n\n## Sources\n\n`
      for (const source of conversation.sources) {
        content += `- [Source](${source})\n`
      }
    }

    return content
  },
}

export default exporter

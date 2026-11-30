# Fix Perplexity API v2.18 Schema Validation Issue - COMPLETED

## Problem Summary

Three issues have been identified:

1. **`list_ask_threads` schema validation fails**: The schema rejects threads where `frontend_uuid` is `null`, which Perplexity API v2.18 returns for regular (non-pinned) threads. Error: `schema validation failed — paths: 3.frontend_uuid, 16.frontend_uuid`

2. **Regular threads not discovered**: Due to issue #1, only pinned threads are discovered and processed.

3. **Sources not included in exports**: The `sources` field exists in `RawThread` but is not passed through to extraction or included in markdown output.

## Root Cause Analysis

### Issue 1 & 2: Schema Validation Failure

In `src/scraper/library-discovery.ts`, the `RawThreadSchema` previously defined:
- `frontend_uuid: z.string().optional()` (line 172)
- `frontend_context_uuid: z.string().optional()` (line 173)
- `sources: z.array(z.string()).optional()` (line 167)

Zod's `.optional()` allows `undefined` but **not** `null`. Perplexity API v2.18 returns `null` for these fields on regular threads, causing validation failure.

Note: `collection` at line 166 already correctly uses `z.unknown().nullable().optional()`.

### Issue 3: Sources Not Exported

Sources exist in the Perplexity API response but were not:
1. Passed through the `ConversationMeta` checkpoint mechanism
2. Included in the markdown export output

## Changes Made

### 1. Updated `RawThreadSchema` in `library-discovery.ts`

Changed nullable fields to accept `null` values (lines 167, 172, 173):
```typescript
sources: z.array(z.string()).nullable().optional(),
frontend_uuid: z.string().nullable().optional(),
frontend_context_uuid: z.string().nullable().optional(),
```

### 2. Updated TypeScript interfaces

- `RawThread` interface (lines 101, 106-107): Added `| null` to `sources`, `frontend_uuid`, and `frontend_context_uuid`
- `DiscoveredConversationMeta` interface (lines 126, 131-132): Added `| null` to `sources`, `frontend_uuid`, and `frontend_context_uuid`

### 3. Updated `ConversationMeta` in `checkpoint-manager.ts`

Added `sources` field to pass it through the extraction pipeline:
```typescript
export interface ConversationMeta {
  id: string
  url: string
  sources?: string[] | null  // Added
  contentHash?: string
}
```

Updated the checkpoint schema to include sources.

### 4. Updated `ExtractedConversation` interface in `conversation-extractor.ts`

Added `sources` field:
```typescript
export interface ExtractedConversation {
  // ... existing fields ...
  sources?: string[] | null  // Added
  // ... rest ...
}
```

### 5. Updated `extract` method in `conversation-extractor.ts`

Added optional `sources` parameter:
```typescript
async extract(
  conversationUrl: string,
  expectedId?: string,
  sources?: string[] | null  // Added
): Promise<Result<ExtractedConversation, ConversationExtractorError>>
```

### 6. Updated `parseConversationData` in `conversation-extractor.ts`

Updated to accept and include sources in the returned conversation.

### 7. Updated `runExtraction` in `worker-pool.ts`

Now passes sources from checkpoint to extractor:
```typescript
const extractResult = await worker.extractor.extract(item.meta.url, item.meta.id, item.meta.sources)
```

### 8. Updated markdown format in `markdown.strategy.ts`

Added sources section to the output when available:
```typescript
if (conversation.sources && conversation.sources.length > 0) {
  content += `\n\n## Sources\n\n`
  for (const source of conversation.sources) {
    content += `- [Source](${source})\n`
  }
}
```

## Verification

- Type check passes: `npm run type-check` ✓
- No regressions in compiled output

## Files Modified

1. `src/scraper/library-discovery.ts` - Schema definition and interfaces
2. `src/scraper/checkpoint-manager.ts` - Store sources in checkpoint
3. `src/scraper/conversation-extractor.ts` - Extract sources
4. `src/scraper/worker-pool.ts` - Pass sources through extraction pipeline
5. `src/exporters/markdown.strategy.ts` - Include sources in output
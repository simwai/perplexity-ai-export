/**
 * Concurrency limiter: allows `limit` concurrent acquisitions, queues the
 * rest. Used to cap parallel conversation extraction so the scraper doesn't
 * overwhelm the target site.
 *
 * why: unbounded parallel extraction triggers rate limits and Cloudflare
 * challenges; a fixed concurrency cap keeps the scraper polite and stable.
 */
export class RateLimiter {
  private readonly limit: number
  private current: number
  private readonly waiters: (() => void)[] = []

  constructor(limit: number) {
    this.limit = limit
    this.current = 0
  }

  async acquire(): Promise<void> {
    if (this.current < this.limit) {
      this.current++
      return
    }

    await new Promise<void>((resolve) => {
      this.waiters.push(resolve)
    })
    this.current++
  }

  release(): void {
    this.current--
    const next = this.waiters.shift()
    if (next) {
      next()
    }
  }
}

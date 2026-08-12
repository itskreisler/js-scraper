// Export scraping services
export { RequestService, FetchError } from './services/request.services'
export type { FetchOptions, ParsedResponse } from './services/request.services'

// Export simple scraper
export { ScraperService } from './services/scraper'

// Export RequestService as default
export { RequestService as default } from './services/request.services'

// Convenience functions for common use cases
import { RequestService } from './services/request.services'

/**
 * Fetch HTML content with full response metadata
 * @param url - The URL to fetch
 * @param options - Optional fetch options (timeout, headers)
 * @returns Object containing content and metadata (status, headers, size, response time)
 * @throws {FetchError} If fetch fails
 * 
 * @example
 * ```typescript
 * import { scrapeWithMetadata } from 'js-scraper'
 * 
 * const result = await scrapeWithMetadata('https://example.com')
 * console.log(`Status: ${result.statusCode}`)
 * console.log(`Size: ${result.size} bytes`)
 * console.log(`Time: ${result.responseTime}ms`)
 * console.log(`Type: ${result.contentType}`)
 * ```
 */
export async function scrapeWithMetadata(url: string, options?: {
    timeout?: number
    headers?: Record<string, string>
}) {
    return RequestService.fetchWithMetadata({
        url,
        method: 'GET',
        timeout: options?.timeout,
        headers: options?.headers
    })
}

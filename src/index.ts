// Export scraping services
export { RequestService, FetchError } from './services/request.services'
export type { FetchOptions, ParsedResponse } from './services/request.services'

// Export simple scraper
export { ScraperService } from './services/scraper'

// Export DOM utilities
export { jQuery } from './libs/dom'

// Export RequestService as default
export { RequestService as default } from './services/request.services'

// Convenience functions for common use cases
import { RequestService } from './services/request.services'
import { jQuery } from './libs/dom'

/**
 * Fetch and parse HTML content from a URL with jQuery-like syntax
 * @param url - The URL to scrape
 * @param options - Optional fetch options (timeout, retries, headers)
 * @returns Parsed DOM object with jQuery-like selector methods
 * @throws {FetchError} If all retry attempts fail
 * 
 * @example
 * ```typescript
 * import { scrape } from 'js-scraper'
 * 
 * const dom = await scrape('https://example.com')
 * const title = dom.$('title')?.textContent
 * const paragraphs = dom.$$('p')
 * ```
 */
export async function scrape(url: string, options?: {
    timeout?: number
    retries?: number
    headers?: Record<string, string>
}) {
    const content = await RequestService.fetchData({
        url,
        method: 'GET',
        timeout: options?.timeout,
        retries: options?.retries,
        headers: options?.headers
    })
    
    return jQuery(content)
}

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

/**
 * Extract text content from a DOM element
 * @param element - DOM element (from querySelector or $ method)
 * @returns Trimmed text content or empty string if element is null
 * 
 * @example
 * ```typescript
 * import { scrape, getText } from 'js-scraper'
 * 
 * const dom = await scrape('https://example.com')
 * const heading = getText(dom.$('h1'))
 * console.log(heading) // "Example Domain"
 * ```
 */
export function getText(element: Element | null): string {
    return element?.textContent?.trim() || ''
}

/**
 * Extract attribute value from a DOM element
 * @param element - DOM element
 * @param attr - Attribute name
 * @returns Attribute value or null if not found
 * 
 * @example
 * ```typescript
 * import { scrape, getAttr } from 'js-scraper'
 * 
 * const dom = await scrape('https://example.com')
 * const link = getAttr(dom.$('a'), 'href')
 * console.log(link) // "https://iana.org/domains/example"
 * ```
 */
export function getAttr(element: Element | null, attr: string): string | null {
    return element?.getAttribute(attr) || null
}

/**
 * Extract text content from multiple DOM elements
 * @param elements - Array of elements (from $$ method)
 * @returns Array of trimmed text contents
 * 
 * @example
 * ```typescript
 * import { scrape, getTexts } from 'js-scraper'
 * 
 * const dom = await scrape('https://example.com')
 * const paragraphs = getTexts(dom.$$('p'))
 * console.log(paragraphs) // ["First paragraph...", "Second paragraph..."]
 * ```
 */
export function getTexts(elements: Element[]): string[] {
    return elements.map(el => getText(el))
}

/**
 * Extract attribute values from multiple DOM elements
 * @param elements - Array of elements (from $$ method)
 * @param attr - Attribute name
 * @returns Array of attribute values (null if not found on element)
 * 
 * @example
 * ```typescript
 * import { scrape, getAttrs } from 'js-scraper'
 * 
 * const dom = await scrape('https://example.com')
 * const links = getAttrs(dom.$$('a'), 'href')
 * console.log(links) // ["https://example.com", "https://iana.org", ...]
 * ```
 */
export function getAttrs(elements: Element[], attr: string): (string | null)[] {
    return elements.map(el => getAttr(el, attr))
}

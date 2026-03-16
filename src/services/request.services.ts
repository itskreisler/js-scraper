import cloudscraper, { type OptionsWithUrl } from 'cloudscraper'

/**
 * Options for fetch operations
 */
export interface FetchOptions {
  /** URL to fetch */
  url: string;
  /** HTTP method (default: 'GET') */
  method?: 'GET' | 'POST' | 'HEAD';
  /** Custom HTTP headers */
  headers?: Record<string, string>;
  /** Request timeout in milliseconds (default: 30000) */
  timeout?: number;
  /** Number of retry attempts (default: 3) */
  retries?: number;
}

/**
 * Response metadata from a fetch operation
 */
export interface ParsedResponse {
  /** HTML content */
  content: string;
  /** HTTP status code */
  statusCode: number;
  /** Response headers */
  headers: Record<string, string>;
  /** Content type */
  contentType: string;
  /** Content size in bytes */
  size: number;
  /** Response time in milliseconds */
  responseTime: number;
}

const DEFAULT_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9,es;q=0.8',
  'Accept-Encoding': 'gzip, deflate, br',
  'Cache-Control': 'no-cache',
  Pragma: 'no-cache',
  'Sec-Fetch-Dest': 'document',
  'Sec-Fetch-Mode': 'navigate',
  'Sec-Fetch-Site': 'none',
  'Upgrade-Insecure-Requests': '1',
  Connection: 'keep-alive'
}

const DEFAULT_CONFIG = {
  timeout: 30000,
  maxRetries: 3,
  retryDelay: 1000,
  maxRedirects: 5
}

/**
 * HTTP request service with retry logic and error handling
 * 
 * @example
 * ```typescript
 * import { RequestService, FetchError } from 'js-scraper'
 * 
 * try {
 *   const html = await RequestService.fetchData({
 *     url: 'https://example.com',
 *     timeout: 30000,
 *     retries: 3
 *   })
 *   console.log(html)
 * } catch (error) {
 *   if (error instanceof FetchError) {
 *     console.error(`Failed to fetch ${error.url}: ${error.message}`)
 *   }
 * }
 * ```
 */
export class RequestService {
  /**
   * Utility method to delay execution (with error handling)
   * @param ms - Milliseconds to wait
   * @returns Promise that resolves after delay
   * @internal
   */
  private static delay(ms: number): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const timeoutId = setTimeout(resolve, ms)
        return () => clearTimeout(timeoutId)
      } catch (error) {
        reject(error)
      }
    })
  }

  /**
   * Fetch HTML content with automatic retry logic
   * @param options - Fetch options (url, method, headers, timeout, retries)
   * @returns HTML content as string
   * @throws {FetchError} If all retry attempts fail
   * 
   * @example
   * ```typescript
   * const html = await RequestService.fetchData({
   *   url: 'https://example.com',
   *   method: 'GET',
   *   timeout: 30000,
   *   retries: 3,
   *   headers: {
   *     'Custom-Header': 'value'
   *   }
   * })
   * ```
   */
  static async fetchData(options: FetchOptions): Promise<string> {
    const startTime = Date.now()
    let lastError: Error | null = null
    const maxRetries = options.retries || DEFAULT_CONFIG.maxRetries

    console.log('Starting fetch request', {
      url: options.url,
      method: options.method || 'GET',
      retries: maxRetries
    })

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const requestOptions: OptionsWithUrl = {
          url: options.url,
          method: options.method || 'GET',
          headers: {
            ...DEFAULT_HEADERS,
            ...options.headers
          },
          timeout: options.timeout || DEFAULT_CONFIG.timeout,
          followRedirect: true,
          maxRedirects: DEFAULT_CONFIG.maxRedirects,
          gzip: true
        }

        console.log(`Fetch attempt ${attempt}/${maxRetries}`, {
          url: options.url,
          timeout: requestOptions.timeout
        })

        const response = await cloudscraper(requestOptions)
        const responseTime = Date.now() - startTime

        console.log('Fetch successful', {
          url: options.url,
          responseTime,
          responseLength: response.length,
          attempt
        })

        return response

      } catch (error) {
        lastError = error as Error
        const responseTime = Date.now() - startTime

        console.warn(`Fetch attempt ${attempt}/${maxRetries} failed`, {
          url: options.url,
          error: lastError.message,
          responseTime,
          attempt
        })

        if (attempt < maxRetries) {
          const delayTime = DEFAULT_CONFIG.retryDelay * attempt
          console.log(`Retrying in ${delayTime}ms...`)
          
          try {
            await this.delay(delayTime)
          } catch (delayError) {
            console.error('Delay error:', delayError)
          }
        }
      }
    }

    // All retries failed
    const totalTime = Date.now() - startTime
    console.error('All fetch attempts failed', {
      url: options.url,
      totalTime,
      attempts: maxRetries,
      finalError: lastError?.message
    })

    throw new FetchError(
      `Failed to fetch ${options.url} after ${maxRetries} attempts: ${lastError?.message}`,
      options.url,
      undefined,
      lastError || undefined
    )
  }

  /**
   * Fetch content with full response metadata
   * @param options - Fetch options
   * @returns ParsedResponse with content and metadata
   * @throws {FetchError} If fetch fails
   * 
   * @example
   * ```typescript
   * const result = await RequestService.fetchWithMetadata({
   *   url: 'https://example.com',
   *   timeout: 30000
   * })
   * 
   * console.log(`Status: ${result.statusCode}`)
   * console.log(`Size: ${result.size} bytes`)
   * console.log(`Response Time: ${result.responseTime}ms`)
   * console.log(`Content Type: ${result.contentType}`)
   * ```
   */
  static async fetchWithMetadata(options: FetchOptions): Promise<ParsedResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        const startTime = Date.now()

        const headers: Record<string, string> = {}
        let statusCode = 200

        try {
          const headResponse = await fetch(options.url, {
            method: 'HEAD',
            headers: DEFAULT_HEADERS
          })

          statusCode = headResponse.status
          headResponse.headers.forEach((value, key) => {
            headers[key] = value
          })
        } catch (error) {
          console.warn('HEAD request failed, proceeding with GET only', {
            url: options.url,
            error: (error as Error).message
          })
        }

        // Get the actual content
        const content = await this.fetchData(options)
        const responseTime = Date.now() - startTime

        const contentType = headers['content-type'] || 'text/html'

        resolve({
          content,
          statusCode,
          headers,
          contentType,
          size: content.length,
          responseTime
        })

      } catch (error) {
        if (error instanceof FetchError) {
          reject(error)
        } else {
          reject(new FetchError(
            `Failed to fetch metadata: ${(error as Error).message}`,
            options.url,
            undefined,
            error as Error
          ))
        }
      }
    })
  }
}

/**
 * Custom error class for fetch-related errors
 * 
 * @example
 * ```typescript
 * import { ScraperService, FetchError } from 'js-scraper'
 * 
 * try {
 *   await ScraperService.fetchData({ url: 'https://invalid.example.com' })
 * } catch (error) {
 *   if (error instanceof FetchError) {
 *     console.error(`URL: ${error.url}`)
 *     console.error(`Message: ${error.message}`)
 *     console.error(`Status: ${error.statusCode}`)
 *   }
 * }
 * ```
 */
export class FetchError extends Error {
  /**
   * @param message - Error message
   * @param url - URL that failed
   * @param statusCode - HTTP status code (if available)
   * @param originalError - Original error that caused this
   */
  constructor(
    message: string,
    public url: string,
    public statusCode?: number,
    public originalError?: Error
  ) {
    super(message)
    this.name = 'FetchError'
    Object.setPrototypeOf(this, FetchError.prototype)
  }
}

import { JSDOM } from 'jsdom'

/**
 * DOM parsing utility that returns a jQuery-like interface
 * @param data - HTML content to parse
 * @returns Object with jQuery-like selector methods and DOM access
 * 
 * @example
 * ```typescript
 * import { jQuery } from 'js-scraper'
 * 
 * const html = '<html><body><h1>Hello</h1><p>World</p></body></html>'
 * const dom = jQuery(html)
 * 
 * // Single element selector
 * const heading = dom.$('h1') // querySelector
 * console.log(heading?.textContent) // "Hello"
 * 
 * // Multiple elements selector
 * const paragraphs = dom.$$('p') // querySelectorAll
 * console.log(paragraphs.length) // 1
 * 
 * // Get page title
 * console.log(dom.title)
 * 
 * // Access raw document
 * const allElements = dom.document.querySelectorAll('*')
 * ```
 */
export const jQuery = (data: string) => {
    const dom = new JSDOM(data)
    return {
        /**
         * CSS selector to find single element (querySelector)
         */
        $: (selector: string) => dom.window.document.querySelector(selector),
        
        /**
         * CSS selector to find all matching elements (querySelectorAll as Array)
         */
        $$: (selector: string) => Array.from(dom.window.document.querySelectorAll(selector)),
        
        /**
         * Raw JSDOM document object for advanced operations
         */
        document: dom.window.document,
        
        /**
         * Page title
         */
        title: dom.window.document.title
    }
}

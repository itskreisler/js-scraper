import { describe, it } from 'node:test'
import assert from 'node:assert'
import { RequestService, scrapeWithMetadata } from '@/index'

describe('Scraping Services', () => {
    it('should fetch data from a URL using RequestService.fetchData', async () => {
        const content = await RequestService.fetchData({
            url: 'https://example.com',
            retries: 2
        })
        assert.ok(content.includes('<title>Example Domain</title>'))
    })

    it('should fetch data with metadata using scrapeWithMetadata', async () => {
        const result = await scrapeWithMetadata('https://example.com')
        assert.strictEqual(result.statusCode, 200)
        assert.ok(result.content.includes('<title>Example Domain</title>'))
        assert.ok(result.size > 0)
        assert.ok(result.responseTime > 0)
    })
})

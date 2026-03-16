import cloudscraper, { type OptionsWithUrl } from 'cloudscraper'

export async function ScraperService(input: string | URL | globalThis.Request, init?: RequestInit): Promise<Response> {
    return await globalThis.fetch(input, init)
}
ScraperService.fetchData = async (options: OptionsWithUrl): Promise<string> => {
    try {
        const response = await cloudscraper(options)
        return response
    } catch (error) {
        console.error('Error en fetch:', error)
        return ''
    }
}

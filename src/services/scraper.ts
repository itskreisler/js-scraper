import cloudscraper, { type OptionsWithUrl } from 'cloudscraper'

export async function ScraperService(input: string | URL | globalThis.Request, init?: RequestInit): Promise<Response> {
    return new Promise(async (resolve, reject) => {
        try {
            const response = await globalThis.fetch(input, init)
            resolve(response)
        } catch (error) {
            reject(error)
        }
    })
}

ScraperService.fetchData = async (options: OptionsWithUrl & RequestInit): Promise<string> => {
    return new Promise(async (resolve, reject) => {
        try {
            const response = await cloudscraper(options)
            resolve(response)
        } catch (error) {
            console.error('Error en fetch:', error)
            reject(error)
        }
    })
}

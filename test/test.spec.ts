// ━━ IMPORT MODULES ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// » IMPORT NATIVE NODE MODULES

import { describe, it } from 'node:test'

import assert from 'node:assert'

// » IMPORT MODULES
import { jQuery } from '@/index'

// ━━ TEST ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

describe('jQuery', () => {
    it('should parse HTML and return a DOM object', () => {
        const html = '<div><h1>Hello, World!</h1></div>'
        const dom = jQuery(html)
        assert.strictEqual(dom.$('h1')?.textContent, 'Hello, World!')
    })
})


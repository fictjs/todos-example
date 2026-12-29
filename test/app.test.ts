import { describe, expect, it } from 'vitest'

import { loadConfig } from '@fictjs/kit/config'

describe('app', () => {
  it('loads the route configuration', async () => {
    const config = await loadConfig()
    expect(config.routesDir).toBeTruthy()
  })
})

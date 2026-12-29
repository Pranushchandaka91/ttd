import { lists } from './endpoints'

describe('lists.get', () => {
  it.each(['900000000001', '9000 0000 0001', '9000-0000-0001'])('refuses to put %s in a URL', async (q) => {
    await expect(lists.get('party', { q })).rejects.toMatchObject({ code: 'VALIDATION_ERROR' })
  })
})

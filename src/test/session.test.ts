import { describe, it, expect } from 'vitest'
import { createSessionToken, verifySessionToken } from '@/server/session-crypto'

describe('session-crypto', () => {
  it('creates and verifies a session token', () => {
    process.env.SESSION_SECRET = 'test-secret-key-for-unit-tests'
    const token = createSessionToken('9876543210')
    const payload = verifySessionToken(token)
    expect(payload?.phoneNumber).toBe('9876543210')
  })
})

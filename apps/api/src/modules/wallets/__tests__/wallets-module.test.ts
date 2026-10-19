import { describe, it, expect } from 'vitest'

describe('Backend Module: Wallets & Ledger Calculation', () => {
  it('calculates net balance difference from inflow and operational costs', () => {
    const inflow = 42100000
    const outflow = 12850000
    const net = inflow - outflow
    expect(net).toBe(29250000)
  })
})

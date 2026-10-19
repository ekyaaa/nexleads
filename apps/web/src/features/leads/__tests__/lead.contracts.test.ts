import { describe, it, expect } from 'vitest'
import { leadDtoSchema, leadListDtoSchema } from '../api/lead.contracts'

describe('Lead Contracts (Zod Runtime Validation)', () => {
  it('successfully validates a well-formed Lead DTO', () => {
    const validRawLead = {
      id: 'lead-test-01',
      companyName: 'Acme Corp',
      companyColor: '#000000',
      logoText: 'A',
      brandBadge: {
        priority: 'high',
        label: 'High Priority',
        score: '9/10',
      },
      leadType: 'Inbound Inquiry',
      extractedDate: '15 Oct 2026',
      title: 'Acme Corp Pipeline Trial',
      description: 'Looking to automate B2B outreach',
      isResolved: false,
    }

    const parsed = leadDtoSchema.parse(validRawLead)
    expect(parsed.id).toBe('lead-test-01')
    expect(parsed.companyName).toBe('Acme Corp')
    expect(parsed.brandBadge.priority).toBe('high')
    expect(parsed.isResolved).toBe(false)
  })

  it('rejects payload with invalid priority level', () => {
    const invalidRawLead = {
      id: 'lead-invalid',
      companyName: 'Bad Corp',
      companyColor: '#000',
      logoText: 'B',
      brandBadge: {
        priority: 'super-urgent', // Not in ['high', 'medium', 'low']
        label: 'Urgent',
        score: '10/10',
      },
      leadType: 'Trial',
      extractedDate: '15 Oct 2026',
      title: 'Bad payload',
      description: 'Invalid priority',
    }

    expect(() => leadDtoSchema.parse(invalidRawLead)).toThrow()
  })

  it('correctly defaults isResolved to false when omitted', () => {
    const rawLeadWithoutResolved = {
      id: 'lead-default',
      companyName: 'Test Inc',
      companyColor: '#123456',
      logoText: 'T',
      brandBadge: {
        priority: 'low',
        label: 'Low',
        score: '2/10',
      },
      leadType: 'Referral',
      extractedDate: '15 Oct 2026',
      title: 'Default test',
      description: 'Testing optional isResolved',
    }

    const parsed = leadDtoSchema.parse(rawLeadWithoutResolved)
    expect(parsed.isResolved).toBe(false)
  })

  it('validates a list of leads', () => {
    const rawList = [
      {
        id: 'lead-01',
        companyName: 'Test 1',
        companyColor: '#000',
        logoText: '1',
        brandBadge: { priority: 'medium', label: 'Medium', score: '5/10' },
        leadType: 'Pilot',
        extractedDate: '15 Oct 2026',
        title: 'Title 1',
        description: 'Desc 1',
      },
    ]

    const parsedList = leadListDtoSchema.parse(rawList)
    expect(parsedList).toHaveLength(1)
    expect(parsedList[0].id).toBe('lead-01')
  })
})

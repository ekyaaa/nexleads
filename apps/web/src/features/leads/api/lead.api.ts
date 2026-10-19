import { leadListDtoSchema, tabListDtoSchema } from './lead.contracts'
import { mapLeadListDtoToDomain } from './lead.mapper'
import type { Lead, TabItem } from '../model/lead.types'

const RAW_MOCK_LEADS: unknown = [
  {
    id: 'lead-01',
    companyName: 'Monster Energy',
    companyColor: '#000000',
    logoText: 'M',
    brandBadge: {
      priority: 'medium',
      label: 'Medium',
      score: '5/10',
    },
    leadType: 'Enterprise Expansion',
    extractedDate: '15 Oct 2026',
    title: 'Monster Energy EMEA Expansion Lead',
    description:
      'Marketing division looking for B2B omnichannel pipeline automation for upcoming regional influencer campaigns.',
    isResolved: false,
    details: {
      contactPerson: 'Marcus Vance (VP Growth)',
      email: 'm.vance@monsterenergy.com',
      dealValue: '$48,000 / year',
      timeline: 'Q4 2026 Procurement',
      requirements: [
        'Automated lead enrichment with verified B2B emails',
        'Direct CRM synchronization with Salesforce & HubSpot',
        'Custom scoring rules based on geographic tier',
      ],
      summary:
        'High brand recognition prospect. Primary friction is aligning with internal legal compliance for EMEA regional data governance.',
    },
  },
  {
    id: 'lead-02',
    companyName: 'Nike',
    companyColor: '#111111',
    logoText: 'N',
    brandBadge: {
      priority: 'medium',
      label: 'Medium',
      score: '5/10',
    },
    leadType: 'Inbound Inquiry',
    extractedDate: '15 Oct 2026',
    title: 'Nike 360 Partnership & Account Setup',
    description:
      'Inbound sales lead requesting automated lead enrichment & qualification workflow evaluation for athletic partnerships.',
    isResolved: false,
    details: {
      contactPerson: 'Elena Rostova (Director of Partnerships)',
      email: 'elena.rostova@nike.com',
      dealValue: '$72,000 / year',
      timeline: 'Immediate Pilot (30 days)',
      requirements: [
        'Multi-seat workspace with SSO/SAML 2.0',
        'Real-time webhook notifications for inbound tier-1 leads',
        'Dedicated SLA and account executive support',
      ],
      summary:
        'Fast-moving enterprise inquiry. Evaluator requested trial access for 5 regional reps starting next Monday.',
    },
  },
  {
    id: 'lead-03',
    companyName: 'PepsiCo',
    companyColor: '#004B93',
    logoText: 'P',
    brandBadge: {
      priority: 'high',
      label: 'High Priority',
      score: '9/10',
    },
    leadType: 'Account Qualified',
    extractedDate: '15 Oct 2026',
    title: 'PepsiCo Beverages Automation Trial',
    description:
      'Tier-1 procurement request seeking automated RFP document parsing and outbound cold outreach qualification.',
    isResolved: false,
    details: {
      contactPerson: 'David Chen (Global Sourcing)',
      email: 'david.chen@pepsico.com',
      dealValue: '$120,000 / year',
      timeline: 'Q1 2027 Contract',
      requirements: [
        'Enterprise security audit certification (SOC2 Type II)',
        'Custom AI extraction models trained on beverage distribution RFPs',
        'Dedicated account manager and technical onboarding',
      ],
      summary:
        'Highest deal value in current pipeline. Decision maker requested an executive demo with our VP of Product.',
    },
  },
  {
    id: 'lead-04',
    companyName: 'Sprite',
    companyColor: '#008B47',
    logoText: 'S',
    brandBadge: {
      priority: 'low',
      label: 'Low',
      score: '4/10',
    },
    leadType: 'Channel Referral',
    extractedDate: '15 Oct 2026',
    title: 'Sprite Southeast Asia Growth Opportunity',
    description:
      'Regional partner referred marketing ops lead to evaluate outbound pipeline orchestration tools.',
    isResolved: false,
    details: {
      contactPerson: 'Siti Rahma (Regional Ops Lead)',
      email: 's.rahma@sprite-sea.com',
      dealValue: '$32,000 / year',
      timeline: 'Exploring Options',
      requirements: [
        'Multi-currency support (IDR, SGD, THB)',
        'WhatsApp direct messaging integration',
        'Localized language customer data ingestion',
      ],
      summary:
        'Interesting emerging market use case. Looking to understand WhatsApp integration readiness before proceeding.',
    },
  },
  {
    id: 'lead-05',
    companyName: 'Instagram',
    companyColor: '#FD1D1D',
    logoText: 'IG',
    brandBadge: {
      priority: 'high',
      label: 'High Priority',
      score: '8/10',
    },
    leadType: 'Outreach Campaign',
    extractedDate: '15 Oct 2026',
    title: 'Creator Network B2B Affiliate Pipeline',
    description:
      'Creator relations unit evaluating automated creator onboarding, verification, and contract lifecycle workflows.',
    isResolved: false,
    details: {
      contactPerson: 'Aria Taylor (Creator Ops Manager)',
      email: 'aria.t@meta.com',
      dealValue: '$95,000 / year',
      timeline: 'H2 2026 Rollout',
      requirements: [
        'Instagram Graph API webhook ingestion',
        'Automatic follower threshold verification',
        'Custom payout schedule calculation modules',
      ],
      summary:
        'Strategic opportunity with major social platform team. Current pain point is manual validation of 500+ weekly influencer requests.',
    },
  },
  {
    id: 'lead-06',
    companyName: 'Rive',
    companyColor: '#000000',
    logoText: 'R',
    brandBadge: {
      priority: 'low',
      label: 'Low',
      score: '3/10',
    },
    leadType: 'Self-serve Pilot',
    extractedDate: '15 Oct 2026',
    title: 'Rive Interactive Lead Generation Pilot',
    description:
      'Creative engineering division piloting team tier with potential 25+ seats expansion pending design team approval.',
    isResolved: false,
    details: {
      contactPerson: 'Guido Rosso (Design Technologist)',
      email: 'guido@rive.app',
      dealValue: '$18,000 / year',
      timeline: 'Self-guided Evaluation',
      requirements: [
        'Figma & web component interactive lead widgets',
        'Team seat management for 25 designers',
        'Native Zapier and Webflow webhooks',
      ],
      summary:
        'Self-serve team evaluating capabilities. Usage is active on free tier; follow-up scheduled for feature demo.',
    },
  },
]

const RAW_MOCK_TABS: unknown = [
  { id: 'all', label: 'All offers', count: 6, iconName: 'inbox' },
  { id: 'review', label: 'Pending review', count: 2, iconName: 'clock' },
  { id: 'followup', label: 'Pending follow-up', count: 6, iconName: 'alert-circle', isAccent: true },
]

export async function getLeads(): Promise<Lead[]> {
  // Runtime boundary verification using Zod
  const validatedDtos = leadListDtoSchema.parse(RAW_MOCK_LEADS)
  return mapLeadListDtoToDomain(validatedDtos)
}

export function getInitialTabs(): TabItem[] {
  const validatedTabs = tabListDtoSchema.parse(RAW_MOCK_TABS)
  return validatedTabs.map((t) => ({
    id: t.id,
    label: t.label,
    count: t.count,
    iconName: t.iconName,
    isAccent: t.isAccent,
  }))
}

import { assetSrc } from '@/lib/assetSrc';
import hdfcLogo from '@/assets/logos/hdfc.png';
import hdfcCreditCardLogo from '@/assets/logos/hdfc-credit-card.png';
import hdfcHomeLoanLogo from '@/assets/logos/hdfc-home-loan.jpg';
import apolloLogo from '@/assets/logos/apollo.png';
import amazonLogo from '@/assets/logos/amazon.jpeg';
import iciciLogo from '@/assets/logos/icici.jpeg';
import swiggyLogo from '@/assets/logos/swiggy.png';
import myntraLogo from '@/assets/logos/myntra.png';

export interface LOB {
  id: string;
  name: string;
  logo: string;
  consentEnabled: boolean;
  consentDate: string;
  validTill: string;
  preferredChannels: string[];
  availableChannels: string[];
  perks: string[];
}

export interface Brand {
  id: string;
  name: string;
  category: string;
  logo: string;
  lobs: LOB[];
}

export interface Enterprise {
  id: string;
  name: string;
  logo: string;
  industry: string;
  status: 'active' | 'pending' | 'revoked' | 'expiring';
  tags: { icon: string; label: string }[];
  statusLabel: string;
  contextInfo: string;
  activeConsents: number;
  revokedConsents: number;
  brands: Brand[];
}

export interface ActivityItem {
  id: string;
  enterpriseId: string;
  enterprise: string;
  logo: string;
  lobLogo?: string;
  action: 'CONSENT GRANTED' | 'CONSENT REVOKED' | 'CONSENT RENEWED' | 'PREFERENCE CHANGED' | 'CHANNEL UPDATED';
  title: string;
  description: string;
  date: string;
  actor: 'SELF' | 'ENTERPRISE';
  refId?: string;
}

export const enterprises: Enterprise[] = [
  {
    id: '1',
    name: 'HDFC Bank',
    logo: assetSrc(hdfcLogo),
    industry: 'Banking & Financial Services',
    status: 'pending',
    tags: [
      { icon: '📣', label: 'Promotional' },
      { icon: '🎯', label: 'Personalisation' },
    ],
    statusLabel: 'Pending',
    contextInfo: '306 days remaining',
    activeConsents: 4,
    revokedConsents: 1,
    brands: [
      {
        id: 'b1',
        name: 'HDFC Bank Limited',
        category: 'Retail Banking',
        logo: assetSrc(hdfcLogo),
        lobs: [
          {
            id: 'l1',
            name: 'Credit Card',
            logo: assetSrc(hdfcCreditCardLogo),
            consentEnabled: true,
            consentDate: 'Oct 24, 2023',
            validTill: 'Oct 24, 2027',
            preferredChannels: ['SMS', 'Voice'],
            availableChannels: ['SMS', 'Voice', 'RCS'],
            perks: ['Seasonal Offers', 'Cashback Alerts'],
          },
          {
            id: 'l2',
            name: 'Personal Loan',
            logo: assetSrc(hdfcLogo),
            consentEnabled: true,
            consentDate: 'Jan 12, 2024',
            validTill: 'Jan 12, 2027',
            preferredChannels: ['SMS', 'RCS'],
            availableChannels: ['SMS', 'Voice', 'RCS'],
            perks: ['Rate Drop Alerts', 'Pre-approved Offers'],
          },
        ],
      },
      {
        id: 'b2',
        name: 'HDFC Mortgage Lending',
        category: 'Home Loans',
        logo: assetSrc(hdfcHomeLoanLogo),
        lobs: [
          {
            id: 'l3',
            name: 'Home Loan',
            logo: assetSrc(hdfcHomeLoanLogo),
            consentEnabled: true,
            consentDate: 'Aug 15, 2024',
            validTill: 'Aug 15, 2027',
            preferredChannels: [],
            availableChannels: ['SMS', 'Voice', 'RCS'],
            perks: ['Property Insights', 'EMI Reminders'],
          },
        ],
      },
    ],
  },
  {
    id: '3',
    name: 'Apollo Hospitals',
    logo: assetSrc(apolloLogo),
    industry: 'Healthcare',
    status: 'active',
    tags: [
      { icon: '🎯', label: 'Personalisation' },
    ],
    statusLabel: 'Active',
    contextInfo: '180 days remaining',
    activeConsents: 3,
    revokedConsents: 0,
    brands: [
      {
        id: 'b4',
        name: 'Apollo Health',
        category: 'Healthcare Services',
        logo: assetSrc(apolloLogo),
        lobs: [
          {
            id: 'l5',
            name: 'Health Records',
            logo: assetSrc(apolloLogo),
            consentEnabled: true,
            consentDate: 'Sep 10, 2024',
            validTill: 'Mar 10, 2027',
            preferredChannels: ['SMS'],
            availableChannels: ['SMS', 'Voice', 'RCS'],
            perks: ['Health Reports', 'Appointment Reminders'],
          },
        ],
      },
    ],
  },
  {
    id: '4',
    name: 'Amazon India',
    logo: assetSrc(amazonLogo),
    industry: 'E-Commerce',
    status: 'pending',
    tags: [
      { icon: '📣', label: 'Promotional' },
      { icon: '🎯', label: 'Personalisation' },
    ],
    statusLabel: 'Pending',
    contextInfo: 'Awaiting consent approval',
    activeConsents: 0,
    revokedConsents: 1,
    brands: [
      {
        id: 'b5',
        name: 'Amazon Shopping',
        category: 'E-Commerce',
        logo: assetSrc(amazonLogo),
        lobs: [
          {
            id: 'l6',
            name: 'Product Recommendations',
            logo: assetSrc(amazonLogo),
            consentEnabled: false,
            consentDate: '',
            validTill: '',
            preferredChannels: [],
            availableChannels: ['SMS', 'Voice', 'RCS'],
            perks: ['Personalised Deals', 'Early Access'],
          },
        ],
      },
    ],
  },
  {
    id: '5',
    name: 'ICICI Bank',
    logo: assetSrc(iciciLogo),
    industry: 'Banking',
    status: 'active',
    tags: [
      { icon: '🎯', label: 'Personalisation' },
    ],
    statusLabel: 'Active',
    contextInfo: '290 days remaining',
    activeConsents: 2,
    revokedConsents: 0,
    brands: [
      {
        id: 'b6',
        name: 'ICICI Retail',
        category: 'Retail Banking',
        logo: assetSrc(iciciLogo),
        lobs: [
          {
            id: 'l7',
            name: 'Loan Offers',
            logo: assetSrc(iciciLogo),
            consentEnabled: true,
            consentDate: 'Jan 5, 2025',
            validTill: 'Dec 1, 2027',
            preferredChannels: ['SMS'],
            availableChannels: ['SMS', 'Voice', 'RCS'],
            perks: ['Pre-approved Loans', 'Rate Alerts'],
          },
        ],
      },
    ],
  },
  {
    id: '6',
    name: 'Swiggy',
    logo: assetSrc(swiggyLogo),
    industry: 'Food Delivery',
    status: 'revoked',
    tags: [
      { icon: '📣', label: 'Promotional' },
    ],
    statusLabel: 'Revoked',
    contextInfo: 'Revoked · 12 Jan 2025',
    activeConsents: 0,
    revokedConsents: 3,
    brands: [
      {
        id: 'b7',
        name: 'Swiggy Food',
        category: 'Food Delivery',
        logo: assetSrc(swiggyLogo),
        lobs: [
          {
            id: 'l8',
            name: 'Marketing',
            logo: assetSrc(swiggyLogo),
            consentEnabled: false,
            consentDate: '',
            validTill: '',
            preferredChannels: [],
            availableChannels: ['SMS', 'Voice', 'RCS'],
            perks: ['Discount Codes', 'Free Delivery'],
          },
        ],
      },
    ],
  },
  {
    id: '7',
    name: 'Myntra',
    logo: assetSrc(myntraLogo),
    industry: 'Fashion',
    status: 'expiring',
    tags: [
      { icon: '📣', label: 'Promotional' },
      { icon: '🎯', label: 'Personalisation' },
    ],
    statusLabel: 'Expiring',
    contextInfo: '5 days to Expire',
    activeConsents: 2,
    revokedConsents: 0,
    brands: [
      {
        id: 'b8',
        name: 'Myntra Fashion',
        category: 'Fashion & Lifestyle',
        logo: assetSrc(myntraLogo),
        lobs: [
          {
            id: 'l9',
            name: 'Style Recommendations',
            logo: assetSrc(myntraLogo),
            consentEnabled: true,
            consentDate: 'Nov 1, 2024',
            validTill: 'Mar 19, 2026',
            preferredChannels: ['SMS'],
            availableChannels: ['SMS', 'Voice', 'RCS'],
            perks: ['Style Tips', 'Sale Alerts'],
          },
        ],
      },
    ],
  },
];

export const activityLog: ActivityItem[] = [
  {
    id: 'a1',
    enterpriseId: '1',
    enterprise: 'HDFC Bank',
    logo: assetSrc(hdfcLogo),
    lobLogo: assetSrc(hdfcCreditCardLogo),
    action: 'CONSENT GRANTED',
    title: 'Credit Card',
    description: 'SMS communication channel enabled for promotional offers and alerts.',
    date: 'Oct 24, 2023 • 10:42 AM',
    actor: 'SELF',
    refId: 'HDF-8821-XXXX',
  },
  {
    id: 'a2',
    enterpriseId: '1',
    enterprise: 'HDFC Bank',
    logo: assetSrc(hdfcLogo),
    lobLogo: assetSrc(hdfcLogo),
    action: 'CONSENT REVOKED',
    title: 'Personal Loan',
    description: 'Voice consent revoked. Automated calling and personal advisor calls disabled.',
    date: 'Oct 15, 2023 • 03:15 PM',
    actor: 'SELF',
  },
  {
    id: 'a3',
    enterpriseId: '1',
    enterprise: 'HDFC Bank',
    logo: assetSrc(hdfcLogo),
    lobLogo: assetSrc(hdfcHomeLoanLogo),
    action: 'CONSENT RENEWED',
    title: 'Home Loan',
    description: 'SMS, Voice communication channel enabled for promotional offers and alerts.',
    date: 'Sep 12, 2023 • 06:20 AM',
    actor: 'ENTERPRISE',
  },
  {
    id: 'a10',
    enterpriseId: '1',
    enterprise: 'HDFC Bank',
    logo: assetSrc(hdfcLogo),
    lobLogo: assetSrc(hdfcCreditCardLogo),
    action: 'CHANNEL UPDATED',
    title: 'Credit Card',
    description: 'Preferred channels changed from SMS to SMS, Voice, RCS.',
    date: 'Sep 01, 2023 • 02:45 PM',
    actor: 'SELF',
  },
  {
    id: 'a4',
    enterpriseId: '1',
    enterprise: 'HDFC Bank',
    logo: assetSrc(hdfcLogo),
    action: 'PREFERENCE CHANGED',
    title: 'HDFC Bank',
    description: 'Preferred language changed from Telugu (TE) to English (EN).',
    date: 'Aug 05, 2023 • 11:05 AM',
    actor: 'SELF',
  },
  {
    id: 'a5',
    enterpriseId: '3',
    enterprise: 'Apollo Hospitals',
    logo: assetSrc(apolloLogo),
    lobLogo: assetSrc(apolloLogo),
    action: 'CONSENT GRANTED',
    title: 'Health Records',
    description: 'SMS communication channel enabled for appointment reminders and health reports.',
    date: 'Sep 10, 2024 • 02:30 PM',
    actor: 'SELF',
    refId: 'APL-3301-XXXX',
  },
  {
    id: 'a6',
    enterpriseId: '4',
    enterprise: 'Amazon India',
    logo: assetSrc(amazonLogo),
    lobLogo: assetSrc(amazonLogo),
    action: 'CONSENT RENEWED',
    title: 'Product Recommendations',
    description: 'Analytics consent auto-renewed. 90-day extension applied.',
    date: 'Jan 10, 2025 • 09:00 AM',
    actor: 'ENTERPRISE',
  },
  {
    id: 'a11',
    enterpriseId: '4',
    enterprise: 'Amazon India',
    logo: assetSrc(amazonLogo),
    lobLogo: assetSrc(amazonLogo),
    action: 'CHANNEL UPDATED',
    title: 'Product Recommendations',
    description: 'Preferred channels changed from Push to SMS, Push.',
    date: 'Jan 08, 2025 • 03:20 PM',
    actor: 'SELF',
  },
  {
    id: 'a7',
    enterpriseId: '5',
    enterprise: 'ICICI Bank',
    logo: assetSrc(iciciLogo),
    lobLogo: assetSrc(iciciLogo),
    action: 'CONSENT GRANTED',
    title: 'Loan Offers',
    description: 'SMS communication channel enabled for pre-approved loan offers and rate alerts.',
    date: 'Jan 05, 2025 • 11:30 AM',
    actor: 'SELF',
    refId: 'ICI-5540-XXXX',
  },
  {
    id: 'a8',
    enterpriseId: '6',
    enterprise: 'Swiggy',
    logo: assetSrc(swiggyLogo),
    lobLogo: assetSrc(swiggyLogo),
    action: 'CONSENT REVOKED',
    title: 'Marketing',
    description: 'All campaigns halted. Erasure queued. Data permanently unreadable.',
    date: 'Jan 12, 2025 • 04:10 PM',
    actor: 'SELF',
    refId: 'FR-CG-005',
  },
  {
    id: 'a9',
    enterpriseId: '7',
    enterprise: 'Myntra',
    logo: assetSrc(myntraLogo),
    lobLogo: assetSrc(myntraLogo),
    action: 'CONSENT GRANTED',
    title: 'Style Recommendations',
    description: 'Push notification channel enabled for style tips and sale alerts.',
    date: 'Nov 01, 2024 • 10:15 AM',
    actor: 'SELF',
  },
];

export const notifications = [
  { id: 'n2', title: 'Amazon India expiring soon', description: 'Your consent expires in 3 days. Renew to keep perks.', time: '5h ago', unread: true, logo: assetSrc(amazonLogo) },
  { id: 'n4', title: 'Consent updated', description: 'Apollo Hospitals preferences saved successfully', time: '2d ago', unread: false, logo: assetSrc(apolloLogo) },
];

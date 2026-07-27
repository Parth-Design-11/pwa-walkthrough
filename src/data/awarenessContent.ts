/**
 * Consumer-friendly awareness + education content for the public /end-user
 * experience. Copy follows the product tone guidelines: plain language, no
 * regulatory jargon in headlines, "Reported" (never "Disputed").
 *
 * This is static educational content only — it never references a user's
 * personal consent data (that lives behind authentication).
 */

export interface HowItWorksStep {
  title: string;
  description: string;
}

export const howConsentWorks: HowItWorksStep[] = [
  {
    title: "An enterprise requests or claims consent",
    description:
      "A company asks for your permission to contact you, or says you gave permission earlier.",
  },
  {
    title: "You receive a notice",
    description:
      "You get a message telling you a company wants to reach you, and why.",
  },
  {
    title: "You review the details",
    description:
      "See the enterprise, the brand, the line of business, the purpose and the channels involved.",
  },
  {
    title: "You decide",
    description:
      "Approve, reject, change the details, or report it if you do not recognise it.",
  },
  {
    title: "Your decision is recorded",
    description:
      "Your choice is saved with a receipt you can refer back to at any time.",
  },
  {
    title: "You stay in control",
    description:
      "You can revoke or change your permission later — consent is never one permanent yes.",
  },
];

export interface Capability {
  icon: string;
  title: string;
  description: string;
}

export const userCapabilities: Capability[] = [
  {
    icon: "Building2",
    title: "See who claims my consent",
    description: "View every enterprise that has a consent relationship with your number.",
  },
  {
    icon: "FileText",
    title: "Understand what I agreed to",
    description: "See the exact purpose, channels, timing and frequency you allowed.",
  },
  {
    icon: "SlidersHorizontal",
    title: "Choose permitted channels",
    description: "Decide whether a brand may use SMS, WhatsApp, RCS or voice calls.",
  },
  {
    icon: "ShieldOff",
    title: "Revoke permission",
    description: "Withdraw a consent at any time — as easily as you gave it.",
  },
  {
    icon: "Flag",
    title: "Report unrecognised consent",
    description: "Flag anything you do not recognise for review.",
  },
  {
    icon: "History",
    title: "Review consent history",
    description: "Follow the full timeline of every consent and report.",
  },
  {
    icon: "Bell",
    title: "Manage communication preferences",
    description: "Set quiet hours, preferred channels and how often you hear from brands.",
  },
  {
    icon: "Bot",
    title: "Connect supported assistants",
    description: "Let approved AI assistants help you review, always with your confirmation.",
  },
];

/** The dimensions along which permission can vary. */
export const consentVariesBy: { label: string; example: string }[] = [
  { label: "Enterprise", example: "ABC Financial Services" },
  { label: "Brand", example: "ABC Loans" },
  { label: "Line of business", example: "Personal Loans" },
  { label: "Product or purpose", example: "Promotional offers" },
  { label: "Channel", example: "SMS, WhatsApp, calls" },
  { label: "Time", example: "10:00 AM – 6:00 PM" },
  { label: "Frequency", example: "Twice per month" },
  { label: "Duration", example: "Until 30 Sep 2026" },
];

export interface EducationTopic {
  question: string;
  short: string;
  detail?: string;
}

export interface EducationCategory {
  id: string;
  title: string;
  description: string;
  icon: string;
  topics: EducationTopic[];
}

export const educationCategories: EducationCategory[] = [
  {
    id: "basics",
    title: "Consent basics",
    description: "What communication consent means and how it works.",
    icon: "BookOpen",
    topics: [
      {
        question: "What is communication consent?",
        short:
          "It is your permission for a company to send you promotional messages or calls.",
        detail:
          "Consent is the record of what you allowed a company to send you, through which channels, and for how long. Without it, promotional communication should not reach you.",
      },
      {
        question: "Why does an enterprise request it?",
        short:
          "Companies need your permission before sending promotional communication.",
      },
      {
        question: "What does approval allow?",
        short:
          "Only the specific purpose, channels and frequency shown on the request — nothing more.",
      },
      {
        question: "Can consent expire?",
        short: "Yes. Many consents have an end date, after which they are no longer active.",
      },
      {
        question: "Can an enterprise claim old consent?",
        short:
          "A company can say you gave permission earlier. You can review the details and evidence before confirming.",
      },
      {
        question: "Can I change my mind?",
        short: "Always. You can revoke or modify a consent whenever you want.",
      },
    ],
  },
  {
    id: "structure",
    title: "Enterprise structure",
    description: "How enterprises, brands and lines of business fit together.",
    icon: "Building2",
    topics: [
      {
        question: "What is an enterprise?",
        short: "The registered company that is responsible for the communication.",
      },
      {
        question: "What is a brand?",
        short:
          "A name an enterprise uses in the market. One enterprise can run several brands.",
      },
      {
        question: "What is a line of business?",
        short:
          "A specific product or service area within a brand, such as personal loans or credit cards.",
      },
      {
        question: "Why can one enterprise have multiple consent records?",
        short:
          "Because you may allow some products and channels but not others.",
      },
      {
        question: "Why can one brand have different permissions for different products?",
        short:
          "Permission is granted per line of business, so each product can have its own rules.",
      },
    ],
  },
  {
    id: "channels",
    title: "Channels",
    description: "The ways a company may contact you.",
    icon: "MessageSquare",
    topics: [
      { question: "SMS", short: "Standard text messages sent to your number." },
      { question: "RCS", short: "Richer text messages with images, buttons and branding." },
      { question: "WhatsApp", short: "Messages delivered through WhatsApp." },
      { question: "Voice call", short: "A person calls you." },
      { question: "Automated voice call", short: "A pre-recorded call plays a message." },
      {
        question: "Promotional versus service communication",
        short:
          "Promotional messages market products; service messages relate to something you already use. Consent mainly governs promotional communication.",
      },
    ],
  },
  {
    id: "actions",
    title: "Your actions",
    description: "Everything you can do with a consent.",
    icon: "SlidersHorizontal",
    topics: [
      { question: "Approve", short: "Allow the communication on the terms shown." },
      { question: "Reject", short: "Decline a pending request." },
      { question: "Modify", short: "Change channels, timing or frequency." },
      { question: "Revoke", short: "Withdraw a permission you gave earlier." },
      { question: "Report", short: "Flag a consent or message for review." },
      { question: "Submit a complaint", short: "Raise a formal grievance or escalate a report." },
      { question: "Select channels", short: "Choose SMS, RCS, WhatsApp or calls." },
      { question: "Set time and frequency", short: "Decide when and how often you are contacted." },
    ],
  },
  {
    id: "problems",
    title: "Problem scenarios",
    description: "What to do when something is not right.",
    icon: "AlertTriangle",
    topics: [
      {
        question: "I do not recognise this consent",
        short: "Report it. Reporting flags it for review and you can also revoke it.",
      },
      {
        question: "The enterprise says I opted in",
        short: "Review the evidence they provide, then confirm, modify or report it.",
      },
      { question: "The listed brand is incorrect", short: "Report the consent and note the correct details." },
      {
        question: "I revoked but communication continues",
        short: "Report the communication so it can be investigated.",
      },
      {
        question: "I am receiving calls when I only allowed messages",
        short: "Report the communication for using an unapproved channel.",
      },
      {
        question: "The enterprise contacted me outside my preferred time",
        short: "Report it — contacting you outside your quiet hours is against your preferences.",
      },
      {
        question: "The message appears fraudulent",
        short: "Use Verify to check the sender, and report the communication as suspicious.",
      },
    ],
  },
];

export interface ChatbotQA {
  question: string;
  answer: string;
}

export const chatbotQuestions: ChatbotQA[] = [
  {
    question: "What is consent?",
    answer:
      "Consent is your permission for a company to send you promotional messages or calls. It records exactly what you allowed — the purpose, the channels, the timing and how long it lasts.",
  },
  {
    question: "Why am I getting promotional calls?",
    answer:
      "A company may have a consent record for your number, or may be claiming one. Once you sign in, you can see exactly who claims permission and revoke anything you did not intend to allow.",
  },
  {
    question: "What does line of business mean?",
    answer:
      "A line of business is a specific product or service area within a brand — for example 'Personal Loans' inside a bank. Permission is granted per line of business, so you can allow one product and block another.",
  },
  {
    question: "Can I allow WhatsApp but stop calls?",
    answer:
      "Yes. Permission is set per channel, so you can allow WhatsApp and SMS while blocking voice calls for the same brand.",
  },
  {
    question: "How do I report an unknown consent?",
    answer:
      "Sign in to your Consent Wallet, open the consent you do not recognise, and choose Report. You can report on its own, or report and revoke at the same time.",
  },
  {
    question: "How do I verify a sender?",
    answer:
      "Use the Verify tool. Enter an enterprise name, SMS header, sender ID or consent reference and we will tell you whether it can be verified.",
  },
  {
    question: "What is the difference between service and promotional communication?",
    answer:
      "Service communication relates to something you already use (like a transaction alert). Promotional communication markets products and offers. Consent mainly governs promotional communication.",
  },
];

export const CHATBOT_DISCLAIMER =
  "I can explain how consent works, but I cannot see your personal consents until you sign in. Please never share OTPs, passwords or other sensitive details in this chat.";

/**
 * Rich, self-contained mock dataset that powers the desktop Consent Wallet
 * vision. This is illustrative data for visualising the experience — it is not
 * wired to the backend and intentionally models the fuller set of statuses and
 * relationships described in the product spec.
 */

export type ConsentStatus =
  | "active"
  | "pending"
  | "claimed"
  | "revoked"
  | "expired"
  | "reported"
  | "reported_response"
  | "resolved";

export interface ChannelSet {
  sms: boolean;
  whatsapp: boolean;
  rcs: boolean;
  voice: boolean;
}

export interface LifecycleEvent {
  label: string;
  date: string;
  actor: "You" | "Enterprise" | "Platform";
  done: boolean;
}

export interface WalletConsent {
  id: string;
  reference: string;
  enterprise: string;
  enterpriseLegal: string;
  brand: string;
  lob: string;
  industry: string;
  purpose: string;
  status: ConsentStatus;
  verified: boolean;
  channels: ChannelSet;
  preferredTime: string;
  preferredDays: string;
  frequency: string;
  duration: string;
  expiry: string | null;
  acquiredOn: string;
  source: string;
  acquisitionChannel: string;
  migrated: boolean;
  evidenceAvailable: boolean;
  reviewed: boolean;
  lastCommunication: string | null;
  senderIds: string[];
  reason?: string;
  lifecycle: LifecycleEvent[];
}

export const STATUS_META: Record<
  ConsentStatus,
  { label: string; description: string; tone: string; dot: string; icon: string }
> = {
  active: {
    label: "Active",
    description:
      "You approved this consent, and the enterprise may communicate according to the selected terms.",
    tone: "text-success bg-success/10 border-success/30",
    dot: "bg-success",
    icon: "CheckCircle2",
  },
  pending: {
    label: "Pending",
    description: "The enterprise has requested your consent and is waiting for your decision.",
    tone: "text-warning-foreground bg-warning/15 border-warning/40",
    dot: "bg-warning",
    icon: "Clock",
  },
  claimed: {
    label: "Claimed — Review required",
    description:
      "The enterprise says this consent was previously obtained. Review the details and evidence.",
    tone: "text-primary bg-primary/10 border-primary/30",
    dot: "bg-primary",
    icon: "FileSearch",
  },
  revoked: {
    label: "Revoked",
    description: "You previously allowed this consent and later withdrew it.",
    tone: "text-destructive bg-destructive/10 border-destructive/30",
    dot: "bg-destructive",
    icon: "Ban",
  },
  expired: {
    label: "Expired",
    description: "This consent is no longer active because its validity period ended.",
    tone: "text-muted-foreground bg-muted border-border",
    dot: "bg-muted-foreground",
    icon: "CalendarX",
  },
  reported: {
    label: "Reported",
    description: "You reported this consent. It is currently under review.",
    tone: "text-orange-600 bg-orange-500/10 border-orange-500/30",
    dot: "bg-orange-500",
    icon: "Flag",
  },
  reported_response: {
    label: "Reported — Response received",
    description: "The enterprise responded to your report. Review the response and evidence.",
    tone: "text-orange-600 bg-orange-500/10 border-orange-500/30",
    dot: "bg-orange-500",
    icon: "MailOpen",
  },
  resolved: {
    label: "Report resolved",
    description: "The report has been completed. Review the outcome and any actions taken.",
    tone: "text-success bg-success/10 border-success/30",
    dot: "bg-success",
    icon: "CircleCheckBig",
  },
};

function ch(sms: boolean, whatsapp: boolean, rcs: boolean, voice: boolean): ChannelSet {
  return { sms, whatsapp, rcs, voice };
}

export const consents: WalletConsent[] = [
  {
    id: "c1",
    reference: "CNS-2026-0A31",
    enterprise: "HDFC Bank",
    enterpriseLegal: "HDFC Bank Limited",
    brand: "HDFC Credit Cards",
    lob: "Credit Cards",
    industry: "Banking & Finance",
    purpose: "Promotional offers, reward alerts and card upgrades",
    status: "active",
    verified: true,
    channels: ch(true, true, false, false),
    preferredTime: "10:00 AM – 7:00 PM",
    preferredDays: "Mon – Sat",
    frequency: "Up to 4 per month",
    duration: "12 months",
    expiry: "24 Oct 2026",
    acquiredOn: "24 Oct 2023",
    source: "Net banking opt-in",
    acquisitionChannel: "Web form",
    migrated: false,
    evidenceAvailable: true,
    reviewed: true,
    lastCommunication: "21 Jul 2026",
    senderIds: ["AD-HDFCBK", "VM-HDFCCC"],
    lifecycle: [
      { label: "Consent requested", date: "22 Oct 2023", actor: "Enterprise", done: true },
      { label: "You were notified", date: "22 Oct 2023", actor: "Platform", done: true },
      { label: "You approved", date: "24 Oct 2023", actor: "You", done: true },
      { label: "Channels modified", date: "12 Mar 2025", actor: "You", done: true },
    ],
  },
  {
    id: "c2",
    reference: "CNS-2026-0B77",
    enterprise: "HDFC Bank",
    enterpriseLegal: "HDFC Bank Limited",
    brand: "HDFC Loans",
    lob: "Personal Loans",
    industry: "Banking & Finance",
    purpose: "Personal loan offers and pre-approved limits",
    status: "claimed",
    verified: true,
    channels: ch(true, false, false, true),
    preferredTime: "Not specified",
    preferredDays: "All days",
    frequency: "Not specified",
    duration: "24 months",
    expiry: "15 Jan 2027",
    acquiredOn: "12 Jan 2024",
    source: "Branch onboarding (migrated)",
    acquisitionChannel: "In-person",
    migrated: true,
    evidenceAvailable: true,
    reviewed: false,
    lastCommunication: null,
    senderIds: ["AD-HDFCLN"],
    lifecycle: [
      { label: "Consent claimed", date: "02 Jul 2026", actor: "Enterprise", done: true },
      { label: "You were notified", date: "02 Jul 2026", actor: "Platform", done: true },
      { label: "Awaiting your review", date: "", actor: "You", done: false },
    ],
  },
  {
    id: "c3",
    reference: "CNS-2026-0C12",
    enterprise: "Apollo Hospitals",
    enterpriseLegal: "Apollo Hospitals Enterprise Ltd",
    brand: "Apollo 24|7",
    lob: "Pharmacy & Health",
    industry: "Healthcare",
    purpose: "Medicine reminders and seasonal health offers",
    status: "active",
    verified: true,
    channels: ch(true, true, true, false),
    preferredTime: "9:00 AM – 6:00 PM",
    preferredDays: "All days",
    frequency: "Up to 8 per month",
    duration: "6 months",
    expiry: "18 Nov 2026",
    acquiredOn: "18 May 2026",
    source: "App checkout",
    acquisitionChannel: "Mobile app",
    migrated: false,
    evidenceAvailable: true,
    reviewed: true,
    lastCommunication: "20 Jul 2026",
    senderIds: ["AD-APOLLO"],
    lifecycle: [
      { label: "Consent requested", date: "17 May 2026", actor: "Enterprise", done: true },
      { label: "You approved", date: "18 May 2026", actor: "You", done: true },
    ],
  },
  {
    id: "c4",
    reference: "CNS-2026-0D45",
    enterprise: "ICICI Bank",
    enterpriseLegal: "ICICI Bank Limited",
    brand: "ICICI Direct",
    lob: "Investments",
    industry: "Banking & Finance",
    purpose: "Market updates and investment product promotions",
    status: "pending",
    verified: true,
    channels: ch(true, true, false, true),
    preferredTime: "10:00 AM – 5:00 PM",
    preferredDays: "Mon – Fri",
    frequency: "Up to 6 per month",
    duration: "12 months",
    expiry: null,
    acquiredOn: "20 Jul 2026",
    source: "New request",
    acquisitionChannel: "SMS link",
    migrated: false,
    evidenceAvailable: false,
    reviewed: false,
    lastCommunication: null,
    senderIds: ["AD-ICICID"],
    lifecycle: [
      { label: "Consent requested", date: "20 Jul 2026", actor: "Enterprise", done: true },
      { label: "You were notified", date: "20 Jul 2026", actor: "Platform", done: true },
      { label: "Awaiting your decision", date: "", actor: "You", done: false },
    ],
  },
  {
    id: "c5",
    reference: "CNS-2026-0E90",
    enterprise: "Amazon",
    enterpriseLegal: "Amazon Seller Services Pvt Ltd",
    brand: "Amazon Pay",
    lob: "Payments & Offers",
    industry: "Retail & E-commerce",
    purpose: "Cashback campaigns and payment offers",
    status: "active",
    verified: true,
    channels: ch(true, true, false, false),
    preferredTime: "Any time",
    preferredDays: "All days",
    frequency: "Up to 10 per month",
    duration: "No expiry recorded",
    expiry: null,
    acquiredOn: "03 Feb 2025",
    source: "Account settings",
    acquisitionChannel: "Web form",
    migrated: false,
    evidenceAvailable: true,
    reviewed: true,
    lastCommunication: "19 Jul 2026",
    senderIds: ["AD-AMZPAY"],
    lifecycle: [
      { label: "Consent requested", date: "03 Feb 2025", actor: "Enterprise", done: true },
      { label: "You approved", date: "03 Feb 2025", actor: "You", done: true },
    ],
  },
  {
    id: "c6",
    reference: "CNS-2026-0F33",
    enterprise: "Swiggy",
    enterpriseLegal: "Bundl Technologies Pvt Ltd",
    brand: "Swiggy",
    lob: "Food Delivery",
    industry: "Retail & E-commerce",
    purpose: "Restaurant deals and free-delivery promotions",
    status: "revoked",
    verified: true,
    channels: ch(false, false, false, false),
    preferredTime: "—",
    preferredDays: "—",
    frequency: "—",
    duration: "—",
    expiry: null,
    acquiredOn: "11 Aug 2024",
    source: "App checkout",
    acquisitionChannel: "Mobile app",
    migrated: false,
    evidenceAvailable: true,
    reviewed: true,
    lastCommunication: "02 Jun 2026",
    senderIds: ["AD-SWIGGY"],
    reason: "Too many messages",
    lifecycle: [
      { label: "Consent approved", date: "11 Aug 2024", actor: "You", done: true },
      { label: "Consent revoked", date: "02 Jun 2026", actor: "You", done: true },
    ],
  },
  {
    id: "c7",
    reference: "CNS-2026-0G18",
    enterprise: "QuickCash Finance",
    enterpriseLegal: "QuickCash Fintech Pvt Ltd",
    brand: "QuickCash",
    lob: "Instant Loans",
    industry: "Banking & Finance",
    purpose: "Instant personal loan promotions",
    status: "reported",
    verified: false,
    channels: ch(true, false, false, true),
    preferredTime: "Not specified",
    preferredDays: "All days",
    frequency: "Not specified",
    duration: "12 months",
    expiry: "09 Apr 2027",
    acquiredOn: "09 Apr 2026",
    source: "Claimed (migrated)",
    acquisitionChannel: "Unknown",
    migrated: true,
    evidenceAvailable: false,
    reviewed: true,
    lastCommunication: "18 Jul 2026",
    senderIds: ["VM-QKCASH"],
    reason: "I do not recognise this consent",
    lifecycle: [
      { label: "Consent claimed", date: "09 Apr 2026", actor: "Enterprise", done: true },
      { label: "You reported it", date: "16 Jul 2026", actor: "You", done: true },
      { label: "Evidence requested", date: "16 Jul 2026", actor: "Platform", done: true },
      { label: "Awaiting enterprise response", date: "", actor: "Enterprise", done: false },
    ],
  },
  {
    id: "c8",
    reference: "CNS-2026-0H52",
    enterprise: "Myntra",
    enterpriseLegal: "Myntra Designs Pvt Ltd",
    brand: "Myntra",
    lob: "Fashion",
    industry: "Retail & E-commerce",
    purpose: "Sale alerts and fashion drops",
    status: "reported_response",
    verified: true,
    channels: ch(true, true, false, false),
    preferredTime: "Any time",
    preferredDays: "All days",
    frequency: "Up to 12 per month",
    duration: "12 months",
    expiry: "30 Sep 2026",
    acquiredOn: "30 Sep 2025",
    source: "App checkout",
    acquisitionChannel: "Mobile app",
    migrated: false,
    evidenceAvailable: true,
    reviewed: true,
    lastCommunication: "17 Jul 2026",
    senderIds: ["AD-MYNTRA"],
    reason: "Received calls when I only allowed messages",
    lifecycle: [
      { label: "You reported communication", date: "10 Jul 2026", actor: "You", done: true },
      { label: "Evidence requested", date: "10 Jul 2026", actor: "Platform", done: true },
      { label: "Enterprise responded", date: "15 Jul 2026", actor: "Enterprise", done: true },
      { label: "Awaiting your review", date: "", actor: "You", done: false },
    ],
  },
  {
    id: "c9",
    reference: "CNS-2026-0J74",
    enterprise: "Vodafone Idea",
    enterpriseLegal: "Vodafone Idea Limited",
    brand: "Vi",
    lob: "Recharge Offers",
    industry: "Telecom",
    purpose: "Recharge and data pack promotions",
    status: "expired",
    verified: true,
    channels: ch(true, false, false, false),
    preferredTime: "—",
    preferredDays: "—",
    frequency: "—",
    duration: "6 months",
    expiry: "01 Jun 2026",
    acquiredOn: "01 Dec 2025",
    source: "Recharge portal",
    acquisitionChannel: "Web form",
    migrated: false,
    evidenceAvailable: true,
    reviewed: true,
    lastCommunication: "28 May 2026",
    senderIds: ["AD-VIOFFR"],
    lifecycle: [
      { label: "Consent approved", date: "01 Dec 2025", actor: "You", done: true },
      { label: "Consent expired", date: "01 Jun 2026", actor: "Platform", done: true },
    ],
  },
  {
    id: "c10",
    reference: "CNS-2026-0K05",
    enterprise: "Tata AIG",
    enterpriseLegal: "Tata AIG General Insurance Co Ltd",
    brand: "Tata AIG",
    lob: "Motor Insurance",
    industry: "Insurance",
    purpose: "Policy renewal reminders and add-on offers",
    status: "resolved",
    verified: true,
    channels: ch(true, true, false, true),
    preferredTime: "10:00 AM – 6:00 PM",
    preferredDays: "Mon – Sat",
    frequency: "Up to 3 per month",
    duration: "12 months",
    expiry: "22 Feb 2027",
    acquiredOn: "22 Feb 2026",
    source: "Policy purchase",
    acquisitionChannel: "Web form",
    migrated: false,
    evidenceAvailable: true,
    reviewed: true,
    lastCommunication: "12 Jul 2026",
    senderIds: ["AD-TATAIG"],
    reason: "Contacted outside preferred time",
    lifecycle: [
      { label: "You reported communication", date: "20 Jun 2026", actor: "You", done: true },
      { label: "Enterprise responded", date: "25 Jun 2026", actor: "Enterprise", done: true },
      { label: "Report resolved", date: "05 Jul 2026", actor: "Platform", done: true },
    ],
  },
];

export interface SavedView {
  id: string;
  label: string;
  icon: string;
  predicate: (c: WalletConsent) => boolean;
}

export const savedViews: SavedView[] = [
  { id: "all", label: "All consents", icon: "LayoutGrid", predicate: () => true },
  {
    id: "callers",
    label: "Companies that can call me",
    icon: "PhoneCall",
    predicate: (c) => c.channels.voice && c.status === "active",
  },
  {
    id: "review",
    label: "Needs my review",
    icon: "Inbox",
    predicate: (c) => c.status === "pending" || c.status === "claimed",
  },
  {
    id: "active",
    label: "Active consents",
    icon: "CheckCircle2",
    predicate: (c) => c.status === "active",
  },
  {
    id: "reported",
    label: "Reported consents",
    icon: "Flag",
    predicate: (c) => c.status === "reported" || c.status === "reported_response",
  },
  {
    id: "noexpiry",
    label: "No-expiry consents",
    icon: "Infinity",
    predicate: (c) => c.expiry === null && c.status === "active",
  },
  {
    id: "wafd",
    label: "WhatsApp on, calls off",
    icon: "MessageCircle",
    predicate: (c) => c.channels.whatsapp && !c.channels.voice && c.status === "active",
  },
];

export interface ActivityEvent {
  id: string;
  action: string;
  icon: string;
  enterprise: string;
  brand: string;
  lob: string;
  date: string;
  time: string;
  actor: "You" | "Enterprise" | "Platform" | "ChatGPT";
  channel: string;
  previous: string;
  next: string;
  reference: string;
  tone: string;
}

export const activityLedger: ActivityEvent[] = [
  { id: "a1", action: "Consent reported", icon: "Flag", enterprise: "QuickCash Finance", brand: "QuickCash", lob: "Instant Loans", date: "16 Jul 2026", time: "09:14 AM", actor: "You", channel: "—", previous: "Claimed", next: "Reported", reference: "RPT-4471", tone: "text-orange-600" },
  { id: "a2", action: "Channels modified", icon: "SlidersHorizontal", enterprise: "Myntra", brand: "Myntra", lob: "Fashion", date: "15 Jul 2026", time: "07:42 PM", actor: "You", channel: "Voice removed", previous: "SMS, WhatsApp, Voice", next: "SMS, WhatsApp", reference: "RCP-9920", tone: "text-primary" },
  { id: "a3", action: "Enterprise responded", icon: "MailOpen", enterprise: "Myntra", brand: "Myntra", lob: "Fashion", date: "15 Jul 2026", time: "02:10 PM", actor: "Enterprise", channel: "—", previous: "Reported", next: "Response received", reference: "RPT-4390", tone: "text-orange-600" },
  { id: "a4", action: "Consent approved", icon: "CheckCircle2", enterprise: "Apollo Hospitals", brand: "Apollo 24|7", lob: "Pharmacy & Health", date: "18 May 2026", time: "11:05 AM", actor: "You", channel: "SMS, WhatsApp, RCS", previous: "Pending", next: "Active", reference: "RCP-8814", tone: "text-success" },
  { id: "a5", action: "AI action confirmed", icon: "Bot", enterprise: "Swiggy", brand: "Swiggy", lob: "Food Delivery", date: "02 Jun 2026", time: "08:30 PM", actor: "ChatGPT", channel: "All channels", previous: "Active", next: "Revoked", reference: "RCP-8100", tone: "text-primary" },
  { id: "a6", action: "Consent revoked", icon: "Ban", enterprise: "Swiggy", brand: "Swiggy", lob: "Food Delivery", date: "02 Jun 2026", time: "08:30 PM", actor: "You", channel: "All channels", previous: "Active", next: "Revoked", reference: "RCP-8101", tone: "text-destructive" },
  { id: "a7", action: "Consent expired", icon: "CalendarX", enterprise: "Vodafone Idea", brand: "Vi", lob: "Recharge Offers", date: "01 Jun 2026", time: "12:00 AM", actor: "Platform", channel: "SMS", previous: "Active", next: "Expired", reference: "SYS-7740", tone: "text-muted-foreground" },
  { id: "a8", action: "Report resolved", icon: "CircleCheckBig", enterprise: "Tata AIG", brand: "Tata AIG", lob: "Motor Insurance", date: "05 Jul 2026", time: "04:20 PM", actor: "Platform", channel: "—", previous: "Response received", next: "Resolved", reference: "RPT-4001", tone: "text-success" },
  { id: "a9", action: "Consent claimed", icon: "FileSearch", enterprise: "HDFC Bank", brand: "HDFC Loans", lob: "Personal Loans", date: "02 Jul 2026", time: "10:00 AM", actor: "Enterprise", channel: "—", previous: "—", next: "Claimed", reference: "SYS-7712", tone: "text-primary" },
];

export interface ReportItem {
  id: string;
  reference: string;
  kind: "Consent" | "Communication";
  enterprise: string;
  brand: string;
  reason: string;
  requestedOutcome: string;
  submitted: string;
  status: "Submitted" | "Under review" | "Response received" | "Resolved" | "Escalated";
  permission: string;
}

export const reports: ReportItem[] = [
  { id: "r1", reference: "RPT-4471", kind: "Consent", enterprise: "QuickCash Finance", brand: "QuickCash", reason: "I do not recognise this consent", requestedOutcome: "Remove the claimed consent", submitted: "16 Jul 2026", status: "Under review", permission: "Reported and revoked" },
  { id: "r2", reference: "RPT-4390", kind: "Communication", enterprise: "Myntra", brand: "Myntra", reason: "Received calls when I only allowed messages", requestedOutcome: "Stop the voice channel", submitted: "10 Jul 2026", status: "Response received", permission: "Reported without changing permission" },
  { id: "r3", reference: "RPT-4001", kind: "Communication", enterprise: "Tata AIG", brand: "Tata AIG", reason: "Contacted outside preferred time", requestedOutcome: "Explain why it was permitted", submitted: "20 Jun 2026", status: "Resolved", permission: "Reported without changing permission" },
];

export interface Complaint {
  id: string;
  reference: string;
  category: string;
  enterprise: string;
  submitted: string;
  status: "Submitted" | "Validated" | "Awaiting response" | "Response received" | "Resolved" | "Escalated";
}

export const complaints: Complaint[] = [
  { id: "cm1", reference: "CMP-2210", category: "Communication after revocation", enterprise: "Swiggy", submitted: "05 Jun 2026", status: "Awaiting response" },
  { id: "cm2", reference: "CMP-2188", category: "Frequency exceeded", enterprise: "Amazon", submitted: "28 May 2026", status: "Resolved" },
];

export interface ConnectedApp {
  id: string;
  name: string;
  status: "Connected" | "Paused";
  connectedOn: string;
  lastUsed: string;
  can: string[];
  cannot: string[];
  recent: string[];
}

export const connectedApps: ConnectedApp[] = [
  {
    id: "app1",
    name: "ChatGPT",
    status: "Connected",
    connectedOn: "02 May 2026",
    lastUsed: "24 Jul 2026, 11:45 AM",
    can: ["Read consent summary", "Search consents", "Prepare revocation actions", "Read activity"],
    cannot: ["Approve new consents", "Perform bulk actions without confirmation", "Change security information"],
    recent: ["Summarised 42 active consents", "Prepared a revoke action for Swiggy (you confirmed)"],
  },
  {
    id: "app2",
    name: "Google Assistant",
    status: "Connected",
    connectedOn: "18 Apr 2026",
    lastUsed: "22 Jul 2026, 09:12 AM",
    can: ["Read consent summary", "Read report status"],
    cannot: ["Revoke a consent", "Approve consent", "Export complete history"],
    recent: ["Read your report status for QuickCash"],
  },
  {
    id: "app3",
    name: "SpendWise Finance Bot",
    status: "Paused",
    connectedOn: "11 Mar 2026",
    lastUsed: "30 Jun 2026, 06:40 PM",
    can: ["Read consent summary", "Read preferences"],
    cannot: ["Any action permissions", "Any sensitive permissions"],
    recent: ["Access paused by you on 01 Jul 2026"],
  },
];

export interface DiscoverBrand {
  id: string;
  enterprise: string;
  brand: string;
  lob: string;
  industry: string;
  purpose: string;
  channels: string;
  frequency: string;
  duration: string;
  dataRequested: string;
  sponsored: boolean;
  benefit?: string;
}

export const discoverBrands: DiscoverBrand[] = [
  { id: "d1", enterprise: "ABC Travel Ltd", brand: "ABC Travel", lob: "Flights", industry: "Travel", purpose: "Flight offers and fare alerts", channels: "WhatsApp, SMS", frequency: "Max 4 / month", duration: "6 months", dataRequested: "Mobile number, preferred city", sponsored: true, benefit: "₹500 off first booking" },
  { id: "d2", enterprise: "GreenLeaf Organics", brand: "GreenLeaf", lob: "Groceries", industry: "Retail & E-commerce", purpose: "Weekly organic produce deals", channels: "WhatsApp", frequency: "Max 4 / month", duration: "3 months", dataRequested: "Mobile number, pincode", sponsored: false },
  { id: "d3", enterprise: "FitZone", brand: "FitZone Clubs", lob: "Fitness", industry: "Health & Wellness", purpose: "Membership offers and class alerts", channels: "SMS, RCS", frequency: "Max 6 / month", duration: "6 months", dataRequested: "Mobile number, city", sponsored: false },
  { id: "d4", enterprise: "EduSpark", brand: "EduSpark Learning", lob: "Online Courses", industry: "Education", purpose: "Course launches and scholarship alerts", channels: "WhatsApp, SMS", frequency: "Max 3 / month", duration: "12 months", dataRequested: "Mobile number, area of interest", sponsored: false },
];

export interface WalletNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  category: "Review" | "Report" | "Security" | "System" | "Connected app";
  icon: string;
}

export const notifications: WalletNotification[] = [
  { id: "n1", title: "New claimed consent to review", body: "HDFC Loans says you gave consent for Personal Loans. Review the details.", time: "2 days ago", unread: true, category: "Review", icon: "FileSearch" },
  { id: "n2", title: "New consent request", body: "ICICI Direct requested consent for investment updates.", time: "4 days ago", unread: true, category: "Review", icon: "Clock" },
  { id: "n3", title: "Enterprise responded to your report", body: "Myntra responded to your communication report RPT-4390.", time: "5 days ago", unread: true, category: "Report", icon: "MailOpen" },
  { id: "n4", title: "New sign-in on Chrome, Windows", body: "A new sign-in was detected for +91 98••• ••210.", time: "6 days ago", unread: false, category: "Security", icon: "ShieldAlert" },
  { id: "n5", title: "Report resolved", body: "Your report against Tata AIG has been resolved.", time: "1 week ago", unread: false, category: "Report", icon: "CircleCheckBig" },
  { id: "n6", title: "ChatGPT prepared a revocation", body: "ChatGPT prepared a revoke action for Swiggy and awaited your confirmation.", time: "1 week ago", unread: false, category: "Connected app", icon: "Bot" },
];

export interface MobileNumber {
  id: string;
  masked: string;
  label: string;
  active: number;
  pendingReview: number;
  openReports: number;
  verified: boolean;
}

export const mobileNumbers: MobileNumber[] = [
  { id: "m1", masked: "98••• ••210", label: "Primary", active: 42, pendingReview: 3, openReports: 2, verified: true },
  { id: "m2", masked: "99••• ••455", label: "Work", active: 18, pendingReview: 1, openReports: 0, verified: true },
];

export interface IndustryPreference {
  industry: string;
  sms: "Allowed" | "Not allowed";
  whatsapp: "Allowed" | "Not allowed";
  voice: "Allowed" | "Not allowed";
  frequency: string;
}

export const industryPreferences: IndustryPreference[] = [
  { industry: "Banking & Finance", sms: "Allowed", whatsapp: "Allowed", voice: "Not allowed", frequency: "Twice per month" },
  { industry: "Healthcare", sms: "Allowed", whatsapp: "Allowed", voice: "Allowed", frequency: "No limit" },
  { industry: "Retail & E-commerce", sms: "Allowed", whatsapp: "Allowed", voice: "Not allowed", frequency: "Weekly" },
  { industry: "Real estate", sms: "Not allowed", whatsapp: "Not allowed", voice: "Not allowed", frequency: "Blocked" },
];

/** Derived overview counts. */
export function overviewStats() {
  const active = consents.filter((c) => c.status === "active");
  return {
    active: active.length,
    sms: active.filter((c) => c.channels.sms).length,
    whatsapp: active.filter((c) => c.channels.whatsapp).length,
    voice: active.filter((c) => c.channels.voice).length,
    noExpiry: active.filter((c) => c.expiry === null).length,
    needsReview: consents.filter((c) => c.status === "pending" || c.status === "claimed").length,
    reported: consents.filter((c) => c.status === "reported" || c.status === "reported_response").length,
  };
}

export function channelList(c: ChannelSet): { label: string; on: boolean }[] {
  return [
    { label: "SMS", on: c.sms },
    { label: "WhatsApp", on: c.whatsapp },
    { label: "RCS", on: c.rcs },
    { label: "Voice", on: c.voice },
  ];
}

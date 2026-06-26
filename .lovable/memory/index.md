DB-backed consent management app. Phone number is the user key (no auth).

## Database Schema
- `enterprises` → `brands` → `lobs` (reference/hierarchy data, READ-ONLY from this app)
- `user_consents` (phone_number + lob_id → consent state, channels) — this app reads AND writes
- `consent_events` — audit trail logged by consent-webhook edge function
- Logo paths in DB map to local assets via `src/lib/logoResolver.ts`
- Consent Harmony app manages enterprises/brands/lobs creation. This app only manages consent state & channels.

## Webhook Integration
- Edge function: `consent-webhook` receives POST from Consent Harmony
- Payload: `{ event_type, phone_number, brand_name, lob_name, channels }`
- Supports: granted, revoked, updated event types
- Looks up lob_id by joining brands.name + lobs.name
- Logs all events to consent_events table
- Updates user_consents accordingly
- Realtime subscription on user_consents auto-refreshes UI

## Key Architecture
- `PhoneContext` stores logged-in phone number
- `useConsents(phoneNumber)` hook fetches all data + provides revoke/grant/updateChannels + realtime subscription
- `EnterpriseContext` wraps useConsents and provides to all pages
- Login page captures phone number input (default: 9876543210)
- Demo data seeded for phone 9876543210

## Fixed UUIDs
- Enterprises: e0000001-...-00000000000{1,3,4,5,6,7}
- Brands: b0000001-...-00000000000{1,2,4,5,6,7,8}  
- LOBs: 10000001-...-00000000000{1,2,3,5,6,7,8,9}

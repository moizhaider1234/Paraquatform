# Paraquat Legal Intake Form

A production-grade lead intake form for the BSM Paraquat LT Five9 campaign, built with Next.js and deployable to Vercel in minutes.

## Tech Stack

- **Frontend**: Next.js 14 (React), inline styles with CSS variables
- **Backend**: Next.js API Routes (`/api/submit-lead`) — proxies to LeadProsper
- **Deployment**: Vercel (zero-config)

## Campaign Credentials (pre-configured)

| Field | Value |
|---|---|
| `lp_campaign_id` | 34866 |
| `lp_supplier_id` | 114935 |
| `lp_key` | mw0hjvvqhl136 |
| Endpoint | `https://api.leadprosper.io/direct_post` |

## Features

- ✅ 4-step multi-page form with progress indicator
- ✅ Client-side validation with inline error messages
- ✅ Phone number auto-formatting `(XXX) XXX-XXXX`
- ✅ IP address auto-detection
- ✅ Inquiry date auto-populated
- ✅ Test Mode toggle (sets `lp_action=test`)
- ✅ All LeadProsper fields covered
- ✅ ACCEPTED / DUPLICATED / ERROR response handling
- ✅ Review screen before final submission

## Deploy to Vercel

### Option 1 — Vercel CLI (fastest)

```bash
npm i -g vercel
cd paraquat-form
npm install
vercel --prod
```

### Option 2 — GitHub + Vercel Dashboard

1. Push this folder to a GitHub repo
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import the repo — Vercel auto-detects Next.js
4. Click **Deploy**

That's it. No environment variables needed (credentials are hardcoded per the spec).

## Local Development

```bash
npm install
npm run dev
# Open http://localhost:3000
```

## Form Steps

| Step | Fields |
|---|---|
| 1 — Personal Info | Name, email, phones, DOB, address, Publisher ID, tracking |
| 2 — Medical Details | Diagnosis date, symptoms, medications, diagnosis/treatment facilities |
| 3 — Legal & Case | Attorney status, SSN last 4, TrustedForm ID, Jornaya ID, Plaid ID |
| 4 — Documentation | Proof of cancer URL, medication URL, photo ID URL + review |

## API Route

`POST /api/submit-lead` accepts JSON with all form fields, injects the fixed campaign credentials, forwards to LeadProsper, and returns the raw response.

### Response shape

```json
{ "status": "ACCEPTED" | "DUPLICATED" | "ERROR", "lead_id": "...", "code": 0, "message": "" }
```

## Questions

Contact: michael.b@thelegalleads.com

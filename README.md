# LeadCapture - Realtor Missed Call Lead Platform

A multi-tenant SaaS platform that automatically captures leads from missed calls for real estate agents. The system screens for spam/robocalls, sends personalized SMS responses to legitimate callers, and integrates with CRMs.

## Features

- **Automated SMS Responses**: Instantly respond to missed calls with personalized messages
- **Spam Filtering**: Advanced spam detection using Twilio Lookup API and Nomorobo
- **Business Hours**: Different messages for business hours and after-hours
- **CRM Integration**: Sync leads to HubSpot, Salesforce, GoHighLevel, or Google Sheets
- **Analytics Dashboard**: Track response rates, lead quality, and ROI
- **Multi-tenant**: Each realtor has their own settings and data

## Tech Stack

- **Frontend**: Next.js 14, React, TailwindCSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with HTTP-only cookies
- **SMS**: Twilio API
- **Payments**: Stripe (ready for integration)

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Twilio account
- (Optional) Stripe account for payments

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd realtor-proj
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `ENCRYPTION_KEY`: Key for encrypting API credentials
- `STRIPE_*`: Stripe API keys (optional)

4. Generate Prisma client and run migrations:
```bash
npx prisma generate
npx prisma db push
```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Project Structure

```
src/
├── app/
│   ├── (auth)/          # Authentication pages (login, signup, etc.)
│   ├── (dashboard)/     # Protected dashboard pages
│   └── api/             # API routes
├── components/
│   ├── layout/          # Layout components (sidebar, header)
│   ├── settings/        # Settings tab components
│   └── ui/              # Reusable UI components
├── lib/                 # Utility functions
└── types/               # TypeScript type definitions
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Sign in
- `POST /api/auth/logout` - Sign out
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Settings
- `GET /api/settings` - Get all settings
- `PUT /api/settings/phone` - Update phone/Twilio settings
- `PUT /api/settings/sms` - Update SMS templates
- `PUT /api/settings/hours` - Update business hours
- `PUT /api/settings/crm` - Update CRM integration
- `PUT /api/settings/spam` - Update spam settings
- `POST /api/settings/test-twilio` - Test Twilio connection
- `POST /api/settings/test-crm` - Test CRM connection

### Calls
- `GET /api/calls` - Get call history (paginated)
- `PUT /api/calls/:id/mark-spam` - Mark call as spam
- `POST /api/calls/:id/retry-sms` - Retry sending SMS
- `GET /api/calls/export` - Export calls to CSV

### Webhooks
- `POST /api/webhooks/missed-call` - Receive missed call notifications

## Webhook Integration

Configure your phone system to send webhooks to `/api/webhooks/missed-call` with the following payload:

```json
{
  "phone_number": "+12345678901",
  "caller_id": "+19876543210",
  "timestamp": "2024-01-15T14:30:00Z",
  "call_duration": 0,
  "call_status": "no-answer"
}
```

## Pricing Plans

- **Basic** ($29/mo): 1 phone number, 100 SMS/month, basic spam filtering
- **Pro** ($79/mo): 3 phone numbers, 500 SMS/month, all CRM integrations
- **Enterprise** ($199/mo): Unlimited phone numbers and SMS, dedicated support

## Development

```bash
# Run development server
npm run dev

# Type check
npx tsc --noEmit

# Lint
npm run lint

# Build for production
npm run build
```

## Deployment

The app is ready to deploy on Vercel, Railway, or any platform that supports Next.js.

1. Set up a PostgreSQL database (e.g., Supabase, Neon, Railway)
2. Configure environment variables
3. Deploy the application

## License

MIT

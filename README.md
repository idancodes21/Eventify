# Eventify

Eventify helps developers build, launch, and run a working event ticketing platform where attendees can discover events, buy tickets, and show a personal ticket code at the door, and organizers can manage everything from one dashboard. It handles the hard parts teams usually stitch together themselves, including ticket inventory, checkout, payment verification, and sales tracking, so a small team can ship a complete product without building those pieces from scratch.

## System Architecture

```mermaid
flowchart LR
  Client["Web Client"]
  Server["Next.js Server"]
  Postgres[("PostgreSQL Database")]
  Paystack["Paystack Payments"]
  Cloudinary["Cloudinary Images"]
  Maps["OpenStreetMap"]

  Client --> Server
  Server --> Postgres
  Server -- "Phase 1: Payments, JSON only" --> Paystack
  Server --> Cloudinary
  Server --> Maps

  style Client fill:#1e1b4b,stroke:#6366f1,stroke-width:2px,color:#fff
  style Server fill:#2e1065,stroke:#8b5cf6,stroke-width:2px,color:#fff
  style Postgres fill:#0f172a,stroke:#3b82f6,stroke-width:2px,color:#fff
  style Paystack fill:#451a03,stroke:#f59e0b,stroke-width:2px,color:#fff
  style Cloudinary fill:#022c22,stroke:#10b981,stroke-width:2px,color:#fff
  style Maps fill:#022c22,stroke:#10b981,stroke-width:2px,color:#fff
```

The split matters in practice. Browsing, searching, and checkout are small JSON requests plus normal page loads. Banner uploads are the heavy payload, capped by a 10mb server action limit, and payment redirect traffic goes straight between the browser and Paystack. Keeping those flows separate means a busy checkout never has to carry image traffic with it, and a failed image upload never blocks someone who already paid.

## Features

- **Discover events that fit:** Search by keyword, filter by category, price, date, and city, sort results, then open a full event page with venue, map, organizer, tags, and ticket prices.
- **Create an event in five steps:** Edit details, upload a banner, set ticket types, connect payments, then review and publish or save as a draft.
- **Buy tickets without trusting the browser:** Ticket prices and availability are checked again on the server when an order is created, so a tampered client price does not carry through.
- **Pay organizers directly:** Ticketed events require a connected Paystack subaccount, and payment is initialized against that organizer's account instead of a shared platform account.
- **Get tickets fast:** Confirmed orders produce individual purchased tickets with unique ticket codes, viewable and printable from My Tickets.
- **Track sales like an organizer:** My Events shows tickets sold, tickets remaining, revenue in Naira, and per ticket type sales progress.
- **Save events for later:** Signed in users can star events into an Interested list, split into upcoming and past events.
- **Stay in control of your account:** Credentials sign up and login, owned events are scoped to their organizer, and other people's tickets return a not found response instead of leaking access.

### Ticket Purchase and Payment Verification

Checkout has three distinct phases because a browser redirect alone is not proof of payment. Phase 1 is order creation, about 1 KB of JSON, where the server rechecks price and stock. Phase 2 is the Paystack hosted payment page, where card details never touch this app. Phase 3 is confirmation, where both the browser callback and the Paystack webhook can race to fulfill the same order, so fulfillment is idempotent and the second call returns already processed instead of selling the same ticket twice.

```mermaid
sequenceDiagram
  actor Buyer
  participant Server as Backend
  participant Paystack as Paystack
  participant DB as Database

  Buyer->>Server: Select tickets and details
  Server->>DB: Create pending order
  Server->>Paystack: Initialize payment
  Paystack-->>Buyer: Hosted payment page
  Buyer->>Server: Return from payment
  Server->>Paystack: Verify payment
  Server->>DB: Confirm order, issue tickets
  Server-->>Buyer: Redirect to ticket
```

Payment amount, reference, and status are all checked server to server before any ticket is issued. If the browser closes mid payment, the signed webhook still fulfills the order, and the ticket appears under My Tickets once it lands.

### Organizer Event Creation

Event creation is split into named lifecycle phases so a half finished listing never goes public by accident. Phase 1: Edit details, sessions, and location. Phase 2: Banner upload. Phase 3: Ticketing, free or paid. Phase 4: Payment setup, skipped for free events. Phase 5: Review, then publish or save for later. Each step loads the existing draft from the database, and publishing only happens at review.

```mermaid
sequenceDiagram
  actor Organizer
  participant Server as Backend
  participant DB as Database

  Organizer->>Server: Save event details
  Server->>DB: Create draft event
  Organizer->>Server: Upload banner and tickets
  Server->>DB: Save banner and ticket types
  Organizer->>Server: Publish from review
  Server->>DB: Mark event published
  Server-->>Organizer: Event is live
```

## Getting Started

You will need Node.js 20 or later, a PostgreSQL database, a Paystack account with a secret key, and a Cloudinary account for banner images.

### Clone the repository

```bash
git clone https://github.com/idancodes21/Eventify.git
cd Eventify
```

### Install dependencies

```bash
npm install
```

### Set up environment variables

Create a `.env` file in the project root:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/eventify"
AUTH_SECRET="replace_with_a_long_random_secret"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
PAYSTACK_SECRET_KEY="sk_test_your_paystack_secret_key"
NEXT_PUBLIC_SUPPORT_EMAIL="support@example.com"
```

For local development, `PAYSTACK_SECRET_KEY` should be a Paystack test key. Organizers also connect their own Paystack account during event creation before a paid event can be published.

If you set API keys at the operating system level instead of in `.env`, use the commands for your system.

Windows PowerShell:

```powershell
setx GEMINI_COMMIT_MESSAGE_API_KEY "your_api_key_here"
```

macOS, Linux, and Termux:

```bash
echo 'export GEMINI_COMMIT_MESSAGE_API_KEY="your_api_key_here"' >> ~/.bashrc
source ~/.bashrc
```

### Prepare the database

```bash
npx prisma migrate dev
npx prisma db seed
npm run build
```

The build script runs `prisma generate` before `next build`, so the Prisma client is always generated from the current schema.

### Run the app

```bash
npm run dev
```

Open http://localhost:3000 in a browser. Create an account at `/signup`, then try creating an event from `/create-event` or browsing events at `/events`.

### Other scripts

```bash
npm run lint
npm run start
```

## Usage

### Attendee flow

1. Browse `/` or `/events` and search by keyword, city, category, price, or date.
2. Open an event to see the venue map, organizer, remaining tickets, and ticket prices.
3. Choose ticket quantities on the ticket selection step. Quantities are capped at what is actually available.
4. Confirm attendee name, email, and phone, review the total, then pay on the Paystack hosted page.
5. After payment is verified, the ticket opens automatically, and every purchased ticket stays in `/my-tickets` with its unique ticket code.

### Organizer flow

1. Sign up and sign in.
2. Go to `/create-event` and complete Edit, Banner, Ticketing, Payment, and Review.
3. For a paid event, connect a Paystack account in the payment step before publishing.
4. Publish the event from Review, or choose Save for Later to keep it as a draft.
5. Track performance in `/my-events`, where each event shows sold, remaining, revenue, and a sales progress bar.

### Maps and location search

Venue search asks for at least 3 characters, then returns up to 5 matching places with coordinates. Those coordinates power the Leaflet map on event pages, so attendees see where to go without leaving the listing.

## API Documentation

All authenticated endpoints use the NextAuth session cookie from credentials login. Unauthenticated calls return `401` with a `success: false` body.

#### GET /api/auth/[...nextauth]

**Description**: NextAuth handler for credentials sign in, sign out, and session lookup.

**Request**: No JSON body. Credentials are submitted by the login form.

**Response**:
```json
{
  "user": {
    "id": "user-id",
    "email": "ada@example.com",
    "name": "Ada Lovelace"
  },
  "expires": "2026-12-31T00:00:00.000Z"
}
```

**Errors**:
- 401: Invalid email or password on sign in

#### POST /api/events/[eventId]/tickets

**Description**: Validates a ticket selection against the database and returns live prices, availability, and a total. Prices sent by the client are ignored.

**Request**:
```json
{
  "tickets": [
    { "ticketId": "ticket-id", "quantity": 2 }
  ]
}
```

**Response**:
```json
{
  "success": true,
  "event": { "id": "event-id", "slug": "tech-summit", "title": "Tech Summit" },
  "tickets": [
    { "id": "ticket-id", "name": "General Admission", "price": 5000, "quantity": 2, "subtotal": 10000, "available": 98 }
  ],
  "total": 10000
}
```

**Errors**:
- 400: No tickets selected, invalid selection, event not published, or sales window has not opened or has ended
- 404: Event or ticket not found
- 409: Requested quantity exceeds tickets remaining

#### GET /api/locations/search?q=Lagos

**Description**: Searches OpenStreetMap Nominatim and returns up to 5 places. Queries under 3 characters return an empty array.

**Request**: Query string `q` is required, for example `?q=Lagos`.

**Response**:
```json
[
  {
    "id": 12345,
    "name": "Lagos",
    "address": "Lagos, Nigeria",
    "city": "Lagos",
    "state": "Lagos",
    "country": "Nigeria",
    "latitude": 6.5244,
    "longitude": 3.3792
  }
]
```

**Errors**:
- 500: Location search failed

#### POST /api/orders

**Description**: Creates a pending order for the signed in user. Ticket prices are read from the database, never from the request.

**Request**:
```json
{
  "eventId": "event-id",
  "items": [
    { "ticketId": "ticket-id", "quantity": 2 }
  ]
}
```

**Response**:
```json
{
  "success": true,
  "order": {
    "id": "order-id",
    "reference": "EVT-550e8400-e29b-41d4-a716-446655440000",
    "totalAmount": 10000,
    "status": "PENDING",
    "items": [
      { "id": "item-id", "ticketId": "ticket-id", "ticketName": "General Admission", "quantity": 2, "unitPrice": 5000, "subtotal": 10000 }
    ]
  }
}
```

**Errors**:
- 400: Invalid order data or invalid ticket quantity
- 401: You must be logged in
- 404: Ticket not found
- 409: Not enough tickets available

#### POST /api/orders/[orderId]/payment

**Description**: Initializes a Paystack transaction for an existing pending order, paying the event organizer through their connected subaccount. Reuses the stored authorization URL if one already exists.

**Request**: No JSON body. The order id is in the path.

**Response**:
```json
{
  "success": true,
  "authorizationUrl": "https://checkout.paystack.com/example",
  "accessCode": "example-access-code",
  "reference": "EVT-550e8400-e29b-41d4-a716-446655440000"
}
```

**Errors**:
- 400: Order already paid, or organizer has not connected a Paystack account
- 401: You must be logged in
- 404: Order not found

#### POST /api/payments/verify

**Description**: Verifies a payment with Paystack, checks reference and amount against the order, then fulfills the order and issues purchased tickets. Safe to call more than once.

**Request**:
```json
{
  "reference": "EVT-550e8400-e29b-41d4-a716-446655440000"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Payment verified successfully.",
  "order": { "id": "order-id", "reference": "EVT-550e8400-e29b-41d4-a716-446655440000", "status": "CONFIRMED", "totalAmount": 10000 },
  "purchasedTickets": [
    { "id": "purchased-ticket-id", "ticketCode": "unique-ticket-code", "qrCode": null, "checkedIn": false, "ticketName": "General Admission" }
  ]
}
```

**Errors**:
- 400: Payment reference required, reference or amount mismatch, or payment was not successful
- 401: You must be logged in
- 404: Order or payment transaction not found

#### POST /api/payments/webhook

**Description**: Receives signed Paystack `charge.success` events. The `x-paystack-signature` header is verified with HMAC SHA-512 before the order is fulfilled.

**Request**:
```json
{
  "event": "charge.success",
  "data": {
    "reference": "EVT-550e8400-e29b-41d4-a716-446655440000",
    "amount": 1000000,
    "paid_at": "2026-09-16T10:00:00.000Z"
  }
}
```

**Response**:
```json
{
  "success": true,
  "message": "Payment processed successfully."
}
```

**Errors**:
- 400: Payment reference missing or amount does not match the order
- 401: Missing or invalid Paystack signature
- 404: Payment transaction not found
- 500: Payment configuration error

#### GET /api/organizer/events

**Description**: Lists events owned by the signed in organizer with venue, next session, ticket totals, sold count, remaining count, and revenue.

**Request**: No body.

**Response**:
```json
{
  "success": true,
  "events": [
    {
      "id": "event-id",
      "title": "Tech Summit",
      "slug": "tech-summit",
      "bannerUrl": "https://res.cloudinary.com/example/banner.jpg",
      "status": "PUBLISHED",
      "totalTickets": 100,
      "ticketsSold": 42,
      "ticketsRemaining": 58,
      "revenue": 210000
    }
  ]
}
```

**Errors**:
- 401: You must be logged in
- 500: Failed to load your events

#### GET /api/tickets/my-tickets

**Description**: Returns confirmed purchased tickets for the signed in user, newest first, with ticket code and event summary.

**Request**: No body.

**Response**:
```json
{
  "success": true,
  "tickets": [
    {
      "id": "purchased-ticket-id",
      "ticketCode": "unique-ticket-code",
      "qrCode": null,
      "checkedIn": false,
      "ticket": { "id": "ticket-id", "name": "General Admission", "price": 5000 },
      "event": { "id": "event-id", "title": "Tech Summit", "slug": "tech-summit", "bannerUrl": null }
    }
  ]
}
```

**Errors**:
- 401: You must be logged in
- 500: Failed to load your tickets

### Environment Variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string used by Prisma |
| `AUTH_SECRET` | Yes | Secret used by NextAuth to sign session tokens |
| `NEXTAUTH_URL` | Recommended | Public base URL for auth callbacks |
| `NEXT_PUBLIC_APP_URL` | Yes for payments | Base URL used for Paystack callback and payout calls |
| `PAYSTACK_SECRET_KEY` | Yes for payments | Server secret key for initializing and verifying payments, and signing webhooks |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | No | Support email shown on the contact page |

## Project Structure

```bash
app/                  Next.js routes, pages, and API handlers
app/(dashboard)/      Public pages, checkout, organizer, and ticket pages
app/api/              Orders, payments, tickets, locations, and organizer endpoints
components/           UI, auth forms, checkout steps, and event components
components/ui/        Shared button, input, select, and form controls
constants/            Categories and sample event data
prisma/models/        User, event, ticket, payment, and social models
prisma/seed.ts        Category seed data
auth.ts               NextAuth credentials configuration
```

## Technologies Used

| Technology | Purpose |
|---|---|
| [Next.js](https://nextjs.org) | App framework, routing, and API routes |
| [React](https://react.dev) | Component based user interface |
| [TypeScript](https://www.typescriptlang.org) | Typed application code |
| [Prisma](https://www.prisma.io) | Database schema, migrations, and queries |
| [PostgreSQL](https://www.postgresql.org) | Main application database |
| [Tailwind CSS](https://tailwindcss.com) | Styling |
| [NextAuth.js](https://next-auth.js.org) | Credentials authentication and sessions |
| [Paystack](https://paystack.com) | Payment initialization, verification, webhooks, and organizer subaccounts |
| [Cloudinary](https://cloudinary.com) | Event banner image storage |
| [Leaflet](https://leafletjs.com) | Interactive venue maps |
| [shadcn/ui](https://ui.shadcn.com) | Accessible UI components |
| [React Hook Form](https://react-hook-form.com) | Form state for event creation, ticketing, and contact |
| [Zod](https://zod.dev) | Form and request validation schemas |
| [Vitest](https://vitest.dev) | Component testing setup |

## Author

- GitHub: https://github.com/idancodes21/Eventify

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

[![Readme was generated by Dokugen](https://img.shields.io/badge/Readme%20was%20generated%20by-Dokugen-brightgreen)](https://dokugen.samueltuoyo.com)
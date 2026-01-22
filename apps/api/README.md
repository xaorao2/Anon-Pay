# AnonPay Express API

Privacy-focused payment link backend built with Express.js, TypeScript, and Prisma.

## Features

- Wallet-based authentication with challenge-response
- Private payment link creation with username system
- Payment processing with on-chain verification
- AES-256-GCM encryption for sensitive data
- Type-safe with TypeScript and Zod validation
- PostgreSQL database with Prisma ORM
- Production-ready error handling and logging

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Validation**: Zod
- **Authentication**: JWT with wallet signatures
- **Encryption**: AES-256-GCM
- **Security**: Helmet, CORS

## Project Structure

```
src/
├── config/          # Configuration (env, database)
├── controllers/     # Route handlers
├── middleware/      # Auth, validation, error handling
├── routes/          # API routes
├── services/        # Business logic
│   ├── auth.service.ts
│   ├── links.service.ts
│   ├── payments.service.ts
│   ├── aleo.service.ts
│   └── encryption.service.ts
├── types/           # TypeScript types
├── app.ts           # Express app setup
└── index.ts         # Entry point
```

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

1. Clone and install dependencies:

```bash
cd C:/Users/prate/aleo-privacy-suite/apps/anonpay-api
npm install
```

2. Set up environment variables:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/anonpay_db
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
ENCRYPTION_KEY=your-32-byte-encryption-key-here
ALEO_RPC_URL=https://api.explorer.aleo.org/v1
```

3. Run database migrations:

```bash
npm run prisma:migrate
npm run prisma:generate
```

4. Start the server:

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

## API Endpoints

### Authentication

```
POST /api/v1/auth/challenge
POST /api/v1/auth/verify
POST /api/v1/auth/refresh
```

### Payment Links

```
GET    /api/v1/links
POST   /api/v1/links
GET    /api/v1/links/:username/public
PATCH  /api/v1/links/:id/confirm
PATCH  /api/v1/links/:id
DELETE /api/v1/links/:id
GET    /api/v1/links/:id/stats
```

### Payments

```
POST /api/v1/payments/initiate
POST /api/v1/payments/confirm
GET  /api/v1/payments/history/:linkId
GET  /api/v1/payments/stats
```

### Username

```
GET  /api/v1/username/check/:username
POST /api/v1/username/reserve
```

## Example Usage

### 1. Authentication Flow

```typescript
// Step 1: Request challenge
const challengeRes = await fetch('/api/v1/auth/challenge', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    walletAddress: 'aleo1...'
  })
});

const { challenge, message } = await challengeRes.json();

// Step 2: Sign message with wallet
const signature = await wallet.signMessage(message);

// Step 3: Verify and get token
const authRes = await fetch('/api/v1/auth/verify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    walletAddress: 'aleo1...',
    challenge,
    signature
  })
});

const { token, user } = await authRes.json();
```

### 2. Create Payment Link

```typescript
const linkRes = await fetch('/api/v1/links', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    username: 'alice',
    displayName: 'Alice',
    bio: 'Send me credits!',
    commitmentHash: '0x...'
  })
});

const { id, linkIdOnChain, transaction } = await linkRes.json();
```

### 3. Initiate Payment

```typescript
const paymentRes = await fetch('/api/v1/payments/initiate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    linkId: '...',
    amount: '1000000',
    senderAddressHash: '0x...',
    encryptedNote: 'Thanks!'
  })
});

const { paymentId, transaction, expiresAt } = await paymentRes.json();
```

## Database Schema

### User
- Wallet address and encrypted backup
- Created timestamp

### PaymentLink
- Username (unique)
- Display name and bio
- On-chain link ID
- Commitment hash
- Encrypted recipient address
- Secret key
- Status and statistics

### Payment
- Payment ID (unique)
- Amount in microcredits
- Sender address hash
- Transaction ID
- Status tracking
- Timestamps

### AuthChallenge
- Challenge string
- Expiry and usage tracking

## Security Features

1. **Wallet-based Authentication**: Challenge-response with signature verification
2. **AES-256-GCM Encryption**: Sensitive data encrypted at rest
3. **JWT Tokens**: Secure session management
4. **Input Validation**: Zod schemas for all inputs
5. **Rate Limiting**: Configurable request limits
6. **CORS Protection**: Whitelist-based origin control
7. **Helmet Security**: Standard HTTP headers
8. **SQL Injection Prevention**: Prisma ORM parameterization

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `JWT_SECRET` | Secret for JWT signing (32+ chars) | Yes |
| `ENCRYPTION_KEY` | AES encryption key (32 chars) | Yes |
| `ALEO_RPC_URL` | Aleo network RPC endpoint | Yes |
| `PORT` | Server port | No (default: 3001) |
| `NODE_ENV` | Environment mode | No (default: development) |

## Development

```bash
# Run with hot reload
npm run dev

# Generate Prisma client
npm run prisma:generate

# Create migration
npm run prisma:migrate

# Open Prisma Studio
npm run prisma:studio

# Lint code
npm run lint

# Build for production
npm run build
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Use strong secrets (32+ characters)
3. Enable SSL/TLS
4. Set up database backups
5. Configure rate limiting
6. Use process manager (PM2, systemd)
7. Set up monitoring and logging
8. Run migrations: `npm run prisma:deploy`

## License

MIT

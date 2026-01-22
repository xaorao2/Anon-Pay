# AnonPay - Private Payment Links on Aleo

Get paid in crypto without revealing your wallet address. Built on Aleo blockchain with zero-knowledge proofs.

## Features

- **Privacy-First**: Your wallet address is never exposed on-chain
- **Zero-Knowledge Proofs**: Powered by Aleo's zk-SNARKs
- **Custom Payment Links**: Create personalized payment pages (e.g., /pay/yourname)
- **No Platform Fees**: Free to use, no middlemen
- **Beautiful UI**: Cyberpunk-themed responsive design

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, Framer Motion
- **Blockchain**: Aleo Network
- **Wallet**: Aleo Wallet Adapter
- **State**: Zustand
- **API Client**: Axios

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Aleo wallet (Leo Wallet, Puzzle Wallet, etc.)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/aleo-privacy-suite.git
cd aleo-privacy-suite/apps/anonpay-web
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
```

3. Create environment file:
```bash
cp .env.local.example .env.local
```

4. Update `.env.local` with your configuration:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_ALEO_NETWORK=testnet3
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

5. Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
anonpay-web/
├── src/
│   ├── app/                    # Next.js 14 App Router
│   │   ├── page.tsx           # Landing page
│   │   ├── dashboard/         # User dashboard
│   │   ├── create/            # Create payment link
│   │   └── pay/[username]/    # Payment page
│   ├── components/            # React components
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── ConnectButton.tsx
│   │   ├── PaymentForm.tsx
│   │   ├── LinkCard.tsx
│   │   └── CreateLinkForm.tsx
│   ├── hooks/                 # Custom React hooks
│   │   ├── useWallet.ts
│   │   ├── useAuth.ts
│   │   ├── usePaymentLinks.ts
│   │   └── useSendPayment.ts
│   ├── lib/                   # Utilities
│   │   ├── api.ts            # API client
│   │   └── aleo.ts           # Aleo utilities
│   └── stores/                # Zustand stores
│       └── walletStore.ts
├── public/                    # Static assets
├── package.json
├── next.config.js
├── tailwind.config.js
└── tsconfig.json
```

## Usage

### Creating a Payment Link

1. Connect your Aleo wallet
2. Navigate to "Create Link"
3. Choose a unique username
4. Optionally add display name and bio
5. Sign the message with your wallet
6. Share your link: `yoursite.com/pay/username`

### Receiving Payments

1. Share your payment link
2. Users visit your link and send payments
3. View your earnings in the Dashboard
4. All transactions are private via zk-SNARKs

### Sending Payments

1. Visit a payment link (e.g., `/pay/username`)
2. Enter the amount to send
3. Optionally add a note
4. Connect wallet and confirm
5. Payment is sent privately

## Key Components

### ConnectButton
Wallet connection with dropdown showing address and disconnect option.

### PaymentForm
Form for sending private payments with amount input, note field, and privacy badge.

### LinkCard
Displays payment link with stats, QR code, and copy functionality.

### CreateLinkForm
Form with username availability check, display name, and bio fields.

## Hooks

### useWallet
Manages wallet connection and signing.

### usePaymentLinks
CRUD operations for payment links.

### useSendPayment
Handles private payment transactions.

## Styling

The app uses a cyberpunk theme with:
- Dark backgrounds (#0a0a0f)
- Purple/pink gradients
- Glow effects and animations
- Glass morphism
- Mobile-first responsive design

## Privacy Features

1. **Zero-Knowledge Proofs**: Wallet addresses hidden using Aleo's zk-SNARKs
2. **No Tracking**: No analytics or user tracking
3. **No KYC**: No personal information required
4. **Decentralized**: No centralized servers storing sensitive data
5. **Open Source**: Fully auditable code

## Performance Optimizations

- Code splitting with Next.js
- Lazy loading components
- Optimized images
- Minimal bundle size
- Fast initial page load

## Accessibility

- ARIA labels on interactive elements
- Keyboard navigation support
- Screen reader friendly
- Color contrast compliance (WCAG AA)
- Focus indicators

## Testing

```bash
# Run tests (when implemented)
npm test

# Type checking
npm run type-check

# Linting
npm run lint
```

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Configure environment variables
4. Deploy

### Other Platforms

Build the production bundle:
```bash
npm run build
npm run start
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:3001/api` |
| `NEXT_PUBLIC_ALEO_NETWORK` | Aleo network | `testnet3` |
| `NEXT_PUBLIC_APP_URL` | Frontend URL | `http://localhost:3000` |

## Contributing

Contributions welcome! Please read our contributing guidelines first.

## License

MIT License - see LICENSE file for details

## Support

- GitHub Issues: [Report a bug](https://github.com/yourusername/aleo-privacy-suite/issues)
- Discord: [Join our community](https://discord.gg/yourserver)
- Twitter: [@YourTwitter](https://twitter.com/yourhandle)

## Roadmap

- [ ] Multi-currency support
- [ ] Recurring payments
- [ ] Payment requests
- [ ] Analytics dashboard
- [ ] Mobile app
- [ ] Browser extension

## Security

This is experimental software. Use at your own risk. Always verify transactions before confirming.

Report security vulnerabilities to: security@yourproject.com

---

Built with ❤️ on Aleo

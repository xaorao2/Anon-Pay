# AnonPay - Demo Recording Script
## Aleo Privacy Buildathon Submission

**Target Time: 3-5 minutes**

---

## 🎯 **Opening Hook (15 seconds)**

**[Screen: Show AnonPay homepage]**

> "Every payment link on the internet today forces you to choose: either expose your wallet address publicly, or use a centralized service. AnonPay solves this with zero-knowledge cryptography on Aleo."

**WHY THIS WORKS**: Immediately states the problem and solution. Judges see the value instantly.

---

## 🔐 **Part 1: The Privacy Problem (30 seconds)**

**[Screen: Open a note/whiteboard OR show diagram]**

> "Traditional crypto payment links have a fatal flaw..."

**Explain with examples:**
1. "PayPal/Venmo work because centralized servers hide your account details"
2. "On transparent blockchains like Ethereum, `paypal.com/pay/alice` would expose Alice's wallet address permanently on-chain"
3. "Every payment to that link becomes part of Alice's public financial history"

**[Screen: Show the problem visually]**
- Draw: `payment_link → wallet_address (PUBLIC) → transaction history (PUBLIC)`

**WHY THIS WORKS**:
- Shows you understand the privacy gap (40% of judging is Privacy Usage)
- Sets up why Aleo is the ONLY blockchain that can solve this

---

## 💡 **Part 2: The AnonPay Solution (45 seconds)**

**[Screen: Back to AnonPay app]**

> "Here's how AnonPay uses Aleo's zero-knowledge proofs to solve this..."

### Show the Flow:

1. **Create a Payment Link**
   - Click "Create Link"
   - Enter username (e.g., "alice")
   - Show the form

**Explain while filling:**
> "When Alice creates a link, we generate a cryptographic commitment. The blockchain NEVER sees her wallet address - only a hash that proves ownership."

2. **Show the Generated Link**
   - Display: `anonpay.com/pay/alice`

> "Now Alice can share this publicly. Anyone can send her crypto, but her wallet address stays private on-chain."

**WHY THIS WORKS**:
- Demonstrates the core privacy mechanism (40% Privacy Usage)
- Shows practical UX (20% User Experience)

---

## 🔬 **Part 3: The Zero-Knowledge Magic (60 seconds)**

**[Screen: Navigate to payment page - `/pay/alice`]**

> "Here's where the zero-knowledge proof magic happens..."

### Demonstrate Payment Flow:

1. **Show Payment Page**
   - Clean UI showing Alice's profile
   - Amount input field

2. **Open Developer Console OR Show Smart Contract Code**

**Explain the privacy architecture:**

> "Let me show you what happens on-chain..."

**[Screen: Show the Leo smart contract - contracts/src/main.leo]**

**Point to the code:**
```leo
// Line ~67-68: Commitment generation
let addr_as_field: field = BHP256::hash_to_field(self.caller);
let commitment: field = BHP256::hash_to_field(addr_as_field + secret);
```

> "The contract stores only this commitment hash - NOT the actual wallet address."

**[Scroll to payment verification - Line ~107-108]**
```leo
let addr_as_field: field = BHP256::hash_to_field(recipient);
let expected_commitment: field = BHP256::hash_to_field(addr_as_field + secret);
```

> "When someone pays, the contract verifies the commitment matches WITHOUT revealing the address. That's zero-knowledge proof in action."

**WHY THIS WORKS**:
- Shows deep technical implementation (20% Technical Implementation)
- Proves you understand ZK cryptography, not just using it
- Demonstrates actual Aleo/Leo programming

---

## 🎨 **Part 4: The User Experience (45 seconds)**

**[Screen: Complete a full payment flow]**

> "But privacy means nothing if it's hard to use. Watch how simple this is..."

### Live Demo:

1. **Connect Wallet**
   - Click "Connect Wallet"
   - Show Leo Wallet connection
   - "Just like any Web3 app - familiar UX"

2. **Send Payment**
   - Enter amount (e.g., 100 Aleo credits)
   - Click "Send Payment"
   - Show transaction confirmation

3. **Show Dashboard**
   - Navigate to dashboard
   - "Alice sees her payments, stats, total received - all without exposing her address publicly"

**WHY THIS WORKS**:
- Demonstrates smooth UX (20% User Experience)
- Shows it's production-ready, not just a prototype
- Proves you can make privacy accessible

---

## 🌍 **Part 5: Real-World Use Cases (30 seconds)**

**[Screen: Back to homepage or create simple slide]**

> "This isn't just a demo - here are real use cases..."

**Rapid-fire examples:**

1. **Content Creators**:
   - "Streamers put `anonpay.com/pay/username` in their bio - accept tips without doxxing their wallet"

2. **Freelancers**:
   - "Developers add payment links to email signatures - clients pay without exposing financial history"

3. **Merchants**:
   - "Online stores accept crypto payments privately - no competitor can analyze their revenue on-chain"

4. **Privacy Advocates**:
   - "Activists accept donations without government tracking their supporters"

**WHY THIS WORKS**:
- Shows practicality (10% Practicality)
- Demonstrates market understanding
- Proves you thought beyond the hackathon

---

## 🚀 **Part 6: Technical Highlights (30 seconds)**

**[Screen: Show GitHub repo or architecture diagram]**

> "Under the hood, this is production-grade engineering..."

**Quick tour:**
1. **Smart Contract**: "Written in Leo with proper async/await, BHP256 hashing"
2. **Backend API**: "Express.js with Prisma, encrypted data storage with AES-256-GCM"
3. **Frontend**: "Next.js 14 with Leo Wallet Adapter integration"
4. **Security**: "Wallet-based authentication, rate limiting, input validation"

**[Show project structure briefly]**
```
contracts/     → Leo smart contracts
apps/api/      → Express.js backend
apps/web/      → Next.js frontend
packages/sdk/  → Shared Aleo helpers
```

> "This is a full monorepo - not just a smart contract demo."

**WHY THIS WORKS**:
- Reinforces technical implementation score (20%)
- Shows you can build complete applications
- Demonstrates software engineering maturity

---

## 💎 **Part 7: Why This Only Works on Aleo (20 seconds)**

**[Screen: Face camera or show comparison slide]**

> "This application is IMPOSSIBLE on Ethereum, Solana, or any other blockchain..."

**Key points:**
- "Other chains are transparent - every address is public"
- "Aleo's programmable privacy lets us hide addresses while proving correctness"
- "The commitment model only works with zero-knowledge proofs"

> "AnonPay isn't just using Aleo - it requires Aleo to exist."

**WHY THIS WORKS**:
- Shows novelty (10% Novelty/Creativity)
- Proves you understand Aleo's unique value
- Demonstrates this isn't a port - it's Aleo-native

---

## 🎬 **Closing (15 seconds)**

**[Screen: Back to homepage or show final slide]**

> "Privacy shouldn't be optional. AnonPay proves that with zero-knowledge cryptography, we can have both privacy AND usability. This is the future of payments on Aleo."

**[End screen: Show]**
- GitHub repo URL
- Demo link (if deployed)
- Project name: **AnonPay**

**WHY THIS WORKS**:
- Strong, memorable closing
- Reinforces the vision
- Professional presentation

---

## 📋 **Critical Do's and Don'ts**

### ✅ **DO:**
1. **Show actual code** - Judges want to see you can program Leo
2. **Explain the cryptography** - BHP256 commitments, zero-knowledge verification
3. **Demonstrate live** - Don't use slides for everything, show the working app
4. **Speak confidently** - You built something real, own it
5. **Focus on PRIVACY first** - It's 40% of the score
6. **Test the demo beforehand** - Record 2-3 practice runs

### ❌ **DON'T:**
1. **Don't spend 2 minutes on team intros** - Judges care about the product
2. **Don't show bugs** - Test everything before recording
3. **Don't read a script robotically** - Sound natural and excited
4. **Don't skip the smart contract** - Show you actually wrote Leo code
5. **Don't ignore UX** - It's 20% of the score, demo the interface
6. **Don't forget real-world use cases** - Shows you understand market fit

---

## 🎥 **Technical Recording Tips**

### Setup:
- **Clean desktop** - Close unnecessary tabs/apps
- **Browser in focus mode** - Hide bookmarks bar, use clean profile
- **Good audio** - Use a decent mic or quiet environment
- **Screen resolution** - 1920x1080 for clarity
- **Cursor highlighting** - Enable if showing interactions

### Recording Tools:
- **OBS Studio** (Free, professional)
- **Loom** (Easy, web-based)
- **Windows Game Bar** (Built-in: Win+G)

### Structure:
1. **Start with app open** - Don't waste time showing you opening it
2. **Pre-load pages** - Have tabs ready to switch between
3. **Rehearse transitions** - Know exactly what you'll click
4. **Keep moving** - Don't pause or hesitate
5. **End strong** - Last impression matters

---

## 🏆 **Judging Criteria Checklist**

Use this to ensure you hit all points:

- [ ] **Privacy Usage (40%)**
  - [ ] Explained cryptographic commitments
  - [ ] Showed on-chain privacy (no address exposure)
  - [ ] Demonstrated zero-knowledge verification
  - [ ] Proved only Aleo can do this

- [ ] **Technical Implementation (20%)**
  - [ ] Showed Leo smart contract code
  - [ ] Explained BHP256 hashing
  - [ ] Demonstrated full-stack architecture
  - [ ] Proved production-ready quality

- [ ] **User Experience (20%)**
  - [ ] Smooth wallet connection
  - [ ] Clean, intuitive UI
  - [ ] Complete payment flow demo
  - [ ] Dashboard functionality

- [ ] **Practicality (10%)**
  - [ ] Real-world use cases explained
  - [ ] Market understanding shown
  - [ ] Solves actual problems

- [ ] **Novelty (10%)**
  - [ ] Explained uniqueness to Aleo
  - [ ] Showed innovation in privacy
  - [ ] Demonstrated creative approach

---

## 💪 **Power Phrases to Use**

These make you sound authoritative and knowledgeable:

- "Zero-knowledge proof verification"
- "Cryptographic commitment scheme"
- "On-chain privacy without trusted setup"
- "BHP256 hash commitments"
- "Programmable privacy by default"
- "Selective disclosure model"
- "Production-grade architecture"
- "Privacy-preserving payment rails"

---

## 🎯 **Final Pre-Recording Checklist**

1. [ ] Both servers running (API on 3001, Web on 3003)
2. [ ] Browser cleared of personal data
3. [ ] Demo wallet with test funds ready
4. [ ] All pages load without errors
5. [ ] Audio/video recording tested
6. [ ] Script practiced at least twice
7. [ ] Timer ready (aim for 3-5 minutes)
8. [ ] Confident and energized!

---

## 🚀 **You've Got This!**

Remember: You built something that's IMPOSSIBLE on 99% of blockchains. The judges are looking for:
- Deep understanding of privacy tech
- Real engineering skills
- Practical solutions to real problems

**AnonPay checks all those boxes. Now go show them!**

Good luck! 🎬

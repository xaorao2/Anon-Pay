// AnonPay - Private Payment Links on Aleo
// Version: 1.0.0
// "Get paid in crypto without revealing your wallet"
// Updated for Leo 3.4+ async/await model

program anonpay_v1.aleo {

    // ========================================
    // CONSTRUCTOR (Required for deployment)
    // ========================================

    @noupgrade
    async constructor() {
        // Program is immutable once deployed
    }

    // ========================================
    // RECORDS (Private State)
    // ========================================

    // Payment received - only recipient can decrypt
    record PaymentReceived {
        owner: address,           // Recipient (can view this record)
        amount: u64,              // Amount in microcredits
        sender_hash: field,       // Hash of sender address (privacy)
        payment_id: field,        // Unique payment identifier
        link_id: field,           // Which payment link was used
        timestamp: u32,           // Block height when paid
    }

    // Payment link ownership proof
    record PaymentLink {
        owner: address,           // Link owner
        link_id: field,           // Unique link identifier
        secret: field,            // Secret used in commitment
        is_active: bool,          // Whether link accepts payments
        created_at: u32,          // Block height when created
    }

    // ========================================
    // MAPPINGS (Public State)
    // ========================================

    // link_id -> commitment (hash of recipient address + secret)
    mapping link_commitments: field => field;

    // link_id -> is_active (public flag)
    mapping link_active: field => bool;

    // link_id -> total_received (public counter)
    mapping link_stats: field => u64;

    // link_id -> payment_count
    mapping link_payment_count: field => u32;

    // ========================================
    // TRANSITIONS
    // ========================================

    // Create a new payment link
    // Called by: Recipient
    async transition create_link(
        link_id: field,
        secret: field
    ) -> (PaymentLink, Future) {
        // Compute commitment: hash(self.caller + secret)
        let addr_as_field: field = BHP256::hash_to_field(self.caller);
        let commitment: field = BHP256::hash_to_field(addr_as_field + secret);

        // Return ownership record
        let link: PaymentLink = PaymentLink {
            owner: self.caller,
            link_id: link_id,
            secret: secret,
            is_active: true,
            created_at: 0u32,
        };

        return (link, finalize_create_link(link_id, commitment));
    }

    async function finalize_create_link(link_id: field, commitment: field) {
        // Ensure link doesn't already exist
        let exists: bool = link_commitments.contains(link_id);
        assert(!exists);

        // Store commitment publicly
        link_commitments.set(link_id, commitment);
        link_active.set(link_id, true);
        link_stats.set(link_id, 0u64);
        link_payment_count.set(link_id, 0u32);
    }

    // Send payment to a link
    // Called by: Sender
    async transition send_payment(
        link_id: field,
        amount: u64,
        recipient: address,
        secret: field,
        payment_id: field
    ) -> (PaymentReceived, Future) {
        // Verify amount is positive
        assert(amount > 0u64);

        // Compute expected commitment
        let addr_as_field: field = BHP256::hash_to_field(recipient);
        let expected_commitment: field = BHP256::hash_to_field(addr_as_field + secret);

        // Hash sender for privacy
        let sender_hash: field = BHP256::hash_to_field(self.caller);

        // Create payment record for recipient
        let payment: PaymentReceived = PaymentReceived {
            owner: recipient,
            amount: amount,
            sender_hash: sender_hash,
            payment_id: payment_id,
            link_id: link_id,
            timestamp: 0u32,
        };

        return (payment, finalize_send_payment(
            link_id,
            expected_commitment,
            amount
        ));
    }

    async function finalize_send_payment(
        link_id: field,
        expected_commitment: field,
        amount: u64
    ) {
        // Verify link exists and is active
        let exists: bool = link_commitments.contains(link_id);
        assert(exists);

        let is_active: bool = link_active.get(link_id);
        assert(is_active);

        // Verify commitment matches
        let stored_commitment: field = link_commitments.get(link_id);
        assert_eq(stored_commitment, expected_commitment);

        // Update stats
        let current_total: u64 = link_stats.get(link_id);
        link_stats.set(link_id, current_total + amount);

        let current_count: u32 = link_payment_count.get(link_id);
        link_payment_count.set(link_id, current_count + 1u32);
    }

    // Deactivate a payment link
    // Called by: Recipient (link owner)
    async transition deactivate_link(
        link: PaymentLink
    ) -> (PaymentLink, Future) {
        // Only owner can deactivate
        assert_eq(link.owner, self.caller);

        let updated_link: PaymentLink = PaymentLink {
            owner: link.owner,
            link_id: link.link_id,
            secret: link.secret,
            is_active: false,
            created_at: link.created_at,
        };

        return (updated_link, finalize_deactivate_link(link.link_id));
    }

    async function finalize_deactivate_link(link_id: field) {
        link_active.set(link_id, false);
    }

    // Reactivate a payment link
    // Called by: Recipient (link owner)
    async transition reactivate_link(
        link: PaymentLink
    ) -> (PaymentLink, Future) {
        assert_eq(link.owner, self.caller);

        let updated_link: PaymentLink = PaymentLink {
            owner: link.owner,
            link_id: link.link_id,
            secret: link.secret,
            is_active: true,
            created_at: link.created_at,
        };

        return (updated_link, finalize_reactivate_link(link.link_id));
    }

    async function finalize_reactivate_link(link_id: field) {
        link_active.set(link_id, true);
    }
}

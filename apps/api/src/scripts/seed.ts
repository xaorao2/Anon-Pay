import { PrismaClient } from '@prisma/client';
import { EncryptionService } from '../services/encryption.service';

const prisma = new PrismaClient();

async function seed() {
  console.log('Starting database seed...');

  try {
    // Create test user
    const testWalletAddress = 'aleo1test1234567890abcdefghijklmnopqrstuvwxyz1234567890abcd';
    const encryptedAddress = EncryptionService.encryptToString(testWalletAddress);

    const user = await prisma.user.upsert({
      where: { walletAddress: testWalletAddress },
      update: {},
      create: {
        walletAddress: testWalletAddress,
        encryptedAddress,
      },
    });

    console.log('Created test user:', user.id);

    // Create test payment link
    const secret = EncryptionService.generateLinkSecret();
    const commitmentHash = EncryptionService.generateCommitment(secret, testWalletAddress);
    const linkIdOnChain = EncryptionService.hash(`testuser:${Date.now()}`);

    const paymentLink = await prisma.paymentLink.upsert({
      where: { username: 'testuser' },
      update: {},
      create: {
        userId: user.id,
        username: 'testuser',
        displayName: 'Test User',
        bio: 'This is a test payment link',
        linkIdOnChain,
        commitmentHash,
        encryptedRecipientAddress: encryptedAddress,
        secret,
        isActive: true,
      },
    });

    console.log('Created test payment link:', paymentLink.id);

    console.log('Seed completed successfully!');
  } catch (error) {
    console.error('Seed failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seed();

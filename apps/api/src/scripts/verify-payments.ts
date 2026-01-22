import { PrismaClient } from '@prisma/client';
import { PaymentsService } from '../services/payments.service';

const prisma = new PrismaClient();

async function verifyPendingPayments() {
  console.log('Starting payment verification job...');

  try {
    await PaymentsService.verifyPendingPayments();
    console.log('Payment verification completed');
  } catch (error) {
    console.error('Payment verification failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

async function markExpiredPayments() {
  console.log('Marking expired payments...');

  try {
    const count = await PaymentsService.markExpiredPayments();
    console.log(`Marked ${count} payments as expired`);
  } catch (error) {
    console.error('Failed to mark expired payments:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

async function runJobs() {
  await verifyPendingPayments();
  await markExpiredPayments();
}

runJobs();

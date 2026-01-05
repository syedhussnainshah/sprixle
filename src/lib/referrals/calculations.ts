// src/lib/referrals/calculations.ts

export const COMMISSION_RATE = 0.15; // 15%

export interface CommissionCalculation {
  amount: number;
  rate: number;
  commission: number;
}

/**
 * Calculates referral commission for an invoice
 * Only applies to the first paid month
 */
export function calculateReferralCommission(
  invoiceAmountCents: number,
  commissionRate: number = COMMISSION_RATE
): CommissionCalculation {
  const amount = invoiceAmountCents / 100; // Convert from cents to dollars
  const commission = Math.round((amount * commissionRate) * 100) / 100; // Round to 2 decimals
  
  return {
    amount,
    rate: commissionRate,
    commission
  };
}

/**
 * Validates if a referral is eligible for commission
 */
export function isReferralEligibleForCommission(referral: {
  status: string;
  plan_type: string | null;
  is_self_referral: boolean;
}): boolean {
  return (
    referral.status === 'qualified' &&
    referral.plan_type === 'paid' &&
    !referral.is_self_referral
  );
}
// src/lib/referrals/generator.ts
import { createClient } from '@/utils/supabase/server';
import { nanoid } from 'nanoid';

/**
 * Generates a secure, unique referral code for a therapist
 * Format: therapist-username + random string (e.g., "drsmith-xyz123")
 */
export async function generateReferralCode(therapistId: string): Promise<string> {
  const supabase = await createClient();
  
  // Get therapist profile for username
  console.log("therapistID in GenerateRefferalCode", therapistId)
  const { data: therapist } = await supabase
    .from('therapist_intake')
    .select('full_name')
    .eq('user_id', therapistId)
    .single();
console.log("Therapist Intkae", therapist)
  // Create base from username or fallback
  const username = therapist?.full_name?.toLowerCase().replace(/[^a-z0-9]/g, '') ||
    'therapist';
  
  let attempts = 0;
  const maxAttempts = 5;

  while (attempts < maxAttempts) {
    // Generate code: username + random suffix
    const suffix = nanoid(6).toLowerCase();
    const referralCode = `${username}-${suffix}`;

    // Check if code already exists
    const { data: existing } = await supabase
      .from('referrals')
      .select('id')
      .eq('referral_code', referralCode)
      .single();
console.log(existing)
    if (!existing) {
      // Code is unique, create referral record
      const { error } = await supabase
        .from('referrals')
        .insert({
          referral_code: referralCode,
          referrer_therapist_id: therapistId,
          status: 'pending'
        });
console.log("Inserting", referralCode, therapistId)
      if (!error) {

        return referralCode;
      }
    }

    attempts++;
  }

  throw new Error('Failed to generate unique referral code');
}

/**
 * Gets or creates a referral link for a therapist
 */
export async function getReferralLink(therapistId: string): Promise<string> {
  const supabase = await createClient();
console.log("Enter in Refrelas Link Generator", therapistId)
  // Check if therapist already has an active referral code
  const { data: existingReferral } = await supabase
    .from('referrals')
    .select('referral_code')
    .eq('referrer_therapist_id', therapistId)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  let referralCode: string;

  if (existingReferral) {
    referralCode = existingReferral.referral_code;
  } else {
      referralCode = await generateReferralCode(therapistId);
      console.log("genrate Refferal Code 2", referralCode)
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return `${baseUrl}/signup?ref=${referralCode}`;
}
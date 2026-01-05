// src/app/api/referrals/generate/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { getReferralLink } from '@/lib/referrals/generator';

export async function POST() {
  try {
    const supabase = await createClient();
    
    // Verify user is authenticated and is a therapist
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    console.log("============================>",user);
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify user is a therapist
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('user_id', user.id)
      .single();

    if (profile?.role !== 'therapist') {
      return NextResponse.json({ error: 'Only therapists can generate referral links' }, { status: 403 });
    }

    const referralLink = await getReferralLink(user.id);

    return NextResponse.json({ referralLink });
  } catch (error) {
    console.error('Error generating referral link:', error);
    return NextResponse.json({ error: 'Failed to generate referral link' }, { status: 500 });
  }
}
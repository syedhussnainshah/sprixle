// src/app/api/referrals/track-click/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/client';

export async function POST(request: NextRequest) {
  try {
    const { referralCode } = await request.json();
    
    if (!referralCode) {
      return NextResponse.json({ error: 'Referral code required' }, { status: 400 });
    }

    // Get IP and user agent for tracking
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0] : request.headers.get('x-real-ip') || 'unknown';
    const userAgent = request.headers.get('user-agent') || '';
    const referer = request.headers.get('referer') || '';

    // Find the referrer therapist
    const { data: referral } = await supabaseAdmin
      .from('referrals')
      .select('referrer_therapist_id')
      .eq('referral_code', referralCode)
      .single();

    // Track the click (optional but useful for analytics)
    await supabaseAdmin
      .from('referral_clicks')
      .insert({
        referral_code: referralCode,
        referrer_therapist_id: referral?.referrer_therapist_id || null,
        ip_address: ip,
        user_agent: userAgent,
        referer: referer
      });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error tracking referral click:', error);
    return NextResponse.json({ error: 'Failed to track click' }, { status: 500 });
  }
}
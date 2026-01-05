"use client";

import React, { useState, useMemo, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";

interface ReferralData {
  id: string;
  referral_code: string;
  referred_email: string | null;
  status: string;
  plan_type: string | null;
  commission_amount: number;
  created_at: string;
  qualified_at: string | null;
  paid_at: string | null;
  is_self_referral: boolean;
}

interface CommissionSummary {
  totalEarned: number;
  pendingCommissions: number;
  totalReferrals: number;
  paidReferrals: number;
}

const ReferralsPage = () => {
  const { user } = useAuth();
  const [referrals, setReferrals] = useState<ReferralData[]>([]);
  const [commissionSummary, setCommissionSummary] = useState<CommissionSummary>({
    totalEarned: 0,
    pendingCommissions: 0,
    totalReferrals: 0,
    paidReferrals: 0
  });
  const [loading, setLoading] = useState(true);
  const [referralLink, setReferralLink] = useState("");

  const supabase = useMemo(() => createClient(), []);

  // Generate referral link
  useEffect(() => {
    const generateLink = async () => {
      if (!user?.id) return;

      try {
        const response = await fetch('/api/referrals/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        
        if (response.ok) {
          const data = await response.json();
          setReferralLink(data.referralLink);
        }
      } catch (error) {
        console.error('Error generating referral link:', error);
      }
    };

    generateLink();
  }, [user?.id]);

  // Fetch referral data
  useEffect(() => {
    const fetchReferralData = async () => {
      if (!user?.id) return;

      try {
        setLoading(true);

        // Fetch referrals
        const { data: referralsData, error: referralsError } = await supabase
          .from('referrals')
          .select('*')
          .eq('referrer_therapist_id', user.id)
          .order('created_at', { ascending: false });

        if (referralsError) throw referralsError;

        // Fetch commission summary
        const { data: commissionsData, error: commissionsError } = await supabase
          .from('referral_commissions')
          .select('amount, status')
          .eq('therapist_id', user.id);

        if (commissionsError) throw commissionsError;

        setReferrals(referralsData || []);

        // Calculate summary
        const totalEarned = commissionsData
          ?.filter(c => c.status === 'paid')
          .reduce((sum, c) => sum + (c.amount || 0), 0) || 0;

        const pendingCommissions = commissionsData
          ?.filter(c => c.status === 'pending')
          .reduce((sum, c) => sum + (c.amount || 0), 0) || 0;

        const totalReferrals = referralsData?.length || 0;
        const paidReferrals = referralsData?.filter(r => r.status === 'paid').length || 0;

        setCommissionSummary({
          totalEarned,
          pendingCommissions,
          totalReferrals,
          paidReferrals
        });
      } catch (error) {
        console.error('Error fetching referral data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReferralData();
  }, [user?.id, supabase]);

  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const getStatusBadge = (referral: ReferralData) => {
    if (referral.is_self_referral) {
      return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">Self-Referral</span>;
    }

    switch (referral.status) {
      case 'pending':
        return <span className="inline-flex items-center py-1 px-2 rounded-[80px] text-xs bg-[#D8DADD] text-[#273445] font-['Inter']">Pending</span>;
      case 'qualified':
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">Qualified</span>;
      case 'paid':
        return <span className="inline-flex items-center px-2 py-1 rounded-[80px] text-xs bg-[#29BE66] text-white">Paid</span>;
      case 'void':
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">Void</span>;
      default:
        return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">{referral.status}</span>;
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#F7F9FC] md:px-8 py-4">
        <div className="px-6 py-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col gap-4">
            <h1 className="font-bold text-[30px] lg:text-3xl text-gray-900 font-['Inter']">
              Referrals
            </h1>

            {/* Commission Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-[20px] border border-[#D9D9D9] border-[0.88px] p-4">
              <div className="text-sm font-medium text-gray-500">Total Earned</div>
              <div className="text-2xl font-bold text-green-600">${commissionSummary.totalEarned.toFixed(2)}</div>
            </div>
            <div className="bg-white rounded-[20px] border border-[#D9D9D9] border-[0.88px] p-4">
              <div className="text-sm font-medium text-gray-500">Pending</div>
              <div className="text-2xl font-bold text-yellow-600">${commissionSummary.pendingCommissions.toFixed(2)}</div>
            </div>
            <div className="bg-white rounded-[20px] border border-[#D9D9D9] border-[0.88px] p-4">
              <div className="text-sm font-medium text-gray-500">Total Referrals</div>
              <div className="text-2xl font-bold text-blue-600">{commissionSummary.totalReferrals}</div>
            </div>
            <div className="bg-white rounded-[20px] border border-[#D9D9D9] border-[0.88px] p-4">
              <div className="text-sm font-medium text-gray-500">Paid Referrals</div>
              <div className="text-2xl font-bold text-green-600">{commissionSummary.paidReferrals}</div>
            </div>
          </div>

          {/* Referral Link Card */}
          <div className="bg-white rounded-[20px] border border-[#D9D9D9] border-[0.88px] p-6">
            <h2 className="font-bold text-xl flex items-center gap-2 text-[#273445] font-['Inter']">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10 13C10.4295 13.5741 10.9774 14.0491 11.6066 14.3929C12.2357 14.7367 12.9315 14.9411 13.6467 14.9923C14.3618 15.0435 15.0796 14.9403 15.7513 14.6897C16.4231 14.4392 17.0331 14.047 17.54 13.54L20.54 10.54C21.4508 9.59695 21.9548 8.33394 21.9434 7.02296C21.932 5.71198 21.4061 4.45791 20.4791 3.53087C19.5521 2.60383 18.298 2.07799 16.987 2.0666C15.676 2.0552 14.413 2.55918 13.47 3.47L11.75 5.18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M14 11C13.5705 10.4259 13.0226 9.95086 12.3934 9.60712C11.7643 9.26339 11.0685 9.05895 10.3533 9.00775C9.63819 8.95655 8.92037 9.05973 8.24864 9.31028C7.5769 9.56083 6.9669 9.95303 6.46 10.46L3.46 13.46C2.54918 14.403 2.04520 15.6661 2.05660 16.977C2.068 18.288 2.59384 19.5421 3.52088 20.4691C4.44792 21.3962 5.70199 21.922 7.01297 21.9334C8.32395 21.9448 9.58696 21.4408 10.53 20.53L12.24 18.82" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Your Referral Link
            </h2>
            <p className="text-gray-600 mb-4">
              Share this link to <span className="font-bold">earn 15%</span> of the first month subscription for each successful referral.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="flex-1 rounded-lg bg-[#7591B0] px-4 py-2.5 min-w-0">
                <input
                  type="text"
                  value={referralLink}
                  readOnly
                  className="w-full bg-transparent text-white text-sm outline-none border-none focus:outline-none focus:ring-0 truncate"
                />
              </div>

              <button
                onClick={handleCopy}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#7591B0] px-4 py-2.5 text-white font-medium text-sm whitespace-nowrap">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M13.3333 6H7.33333C6.59695 6 6 6.59695 6 7.33333V13.3333C6 14.0697 6.59695 14.6667 7.33333 14.6667H13.3333C14.0697 14.6667 14.6667 14.0697 14.6667 13.3333V7.33333C14.6667 6.59695 14.0697 6 13.3333 6Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M3.33333 10H2.66667C2.31304 10 1.97391 9.85952 1.72386 9.60948C1.47381 9.35943 1.33333 9.0203 1.33333 8.66667V2.66667C1.33333 2.31304 1.47381 1.97391 1.72386 1.72386C1.97391 1.47381 2.31304 1.33333 2.66667 1.33333H8.66667C9.0203 1.33333 9.35943 1.47381 9.60948 1.72386C9.85952 1.97391 10 2.31304 10 2.66667V3.33333" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {copied ? "Copied!" : "Copy"}
              </button>

              <button
                className="flex items-center justify-center gap-2 rounded-lg bg-[#D9D9D933] px-4 py-2.5 text-black font-medium text-sm whitespace-nowrap border border-[#EDEFF2] border-[0.88px]">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2 4.66667C2 4.29848 2.29848 4 2.66667 4H13.3333C13.7015 4 14 4.29848 14 4.66667V11.3333C14 11.7015 13.7015 12 13.3333 12H2.66667C2.29848 12 2 11.7015 2 11.3333V4.66667Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M14 4.66667L8 8.66667L2 4.66667" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {"Email"}
              </button>
            </div>
            </div>
          </div>

          {/* Referrals List */}
          <div className="bg-white rounded-[20px] border border-[#D9D9D9] border-[0.88px]">
            <div className="p-6">
              <h2 className="font-bold text-xl text-[#273445] font-['Inter']">Your Referrals</h2>
              <p className="text-gray-600 text-sm mt-1 font-['Inter']">Track the status and earnings of your referrals</p>
            </div>

            {referrals.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <div className="text-4xl mb-4">🔗</div>
                <h3 className="text-lg font-medium mb-2">No referrals yet</h3>
                <p>Share your referral link to start earning commissions!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                {/* Table Header - Hidden on mobile */}
                <div className="hidden md:grid md:grid-cols-[minmax(200px,2fr)_minmax(100px,1fr)_minmax(100px,1fr)_minmax(120px,1fr)] gap-4 px-6 py-3 bg-gray-50 border-b border-[#EDEFF2]">
                  <div className="font-semibold text-sm text-[#273445] font-['Inter']">Referral</div>
                  <div className="font-semibold text-sm text-[#273445] font-['Inter']">Date</div>
                  <div className="font-semibold text-sm text-[#273445] font-['Inter']">Status</div>
                  <div className="font-semibold text-sm text-[#273445] font-['Inter']">Earned</div>
                </div>

                {/* Table Rows */}
                {referrals.map((referral) => (
                  <div key={referral.id} className="p-4 md:p-0 mx-0 md:mx-6 mb-4 md:mb-0 md:border-b md:border-[#EDEFF2] bg-[#D9D9D933] md:bg-transparent border-b border-[#EDEFF2] md:border-0 rounded-[8.76px] md:rounded-none last:mb-0">
                    {/* Mobile Layout */}
                    <div className="md:hidden space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-gray-900 truncate">
                            {referral.referral_code || referral.referred_email}
                          </div>
                          <div className="text-sm text-gray-500 truncate">
                            {referral.referred_email || referral.referral_code}
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 pt-2">
                        <div>
                          <div className="text-xs font-medium text-[#7591B0] font-['Inter'] mb-1">Date</div>
                          <div className="text-sm font-medium text-gray-900">
                            {new Date(referral.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-[#7591B0] font-['Inter'] mb-1">Status</div>
                          {getStatusBadge(referral)}
                        </div>
                        <div>
                          <div className="text-xs font-medium text-[#7591B0] font-['Inter'] mb-1">Earned</div>
                          <div className="text-lg font-bold text-[#273445] font-['Inter']">
                            ${referral.commission_amount?.toFixed(2) || '0.00'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Desktop Layout */}
                    <div className="hidden md:grid md:grid-cols-[minmax(200px,2fr)_minmax(100px,1fr)_minmax(100px,1fr)_minmax(120px,1fr)] gap-4 items-center py-4">
                      {/* Referral Column */}
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900 truncate">
                            {referral.referral_code || referral.referred_email}
                          </div>
                          <div className="text-sm text-gray-500 truncate">
                            {referral.referred_email || referral.referral_code}
                          </div>
                        </div>
                      </div>

                      {/* Date Column */}
                      <div className="text-sm font-medium text-gray-900">
                        {new Date(referral.created_at).toLocaleDateString()}
                      </div>

                      {/* Status Column */}
                      <div>
                        {getStatusBadge(referral)}
                      </div>

                      {/* Earned Column */}
                      <div className="text-[22px] font-bold text-[#273445] font-['Inter']">
                        ${referral.commission_amount?.toFixed(2) || '0.00'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReferralsPage;

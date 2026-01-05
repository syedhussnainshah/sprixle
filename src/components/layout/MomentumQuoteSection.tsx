"use client";
import React from "react";

export function MomentumQuoteSection() {
  return (
    <section className="w-full bg-white py-16 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <blockquote className="w-full  min-h-[120px] text-center text-[48px] font-medium leading-[60px] tracking-[-0.02em] text-[#181D27] opacity-100 mx-auto">
          “Join people from all walks of life building real momentum with
          Sprixle.”
        </blockquote>
        <p className="mt-2 max-w-[807px] min-h-[60px] text-center text-xl font-semibold italic leading-[30px] tracking-[0em] text-gray-500 opacity-100 mx-auto">
          Start your journey today and experience support that adapts to you,
          whether you’re partnered with a therapist or going it alone.
        </p>
      </div>
    </section>
  );
}

export default MomentumQuoteSection;

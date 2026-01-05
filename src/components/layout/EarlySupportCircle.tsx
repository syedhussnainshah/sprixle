import React from "react";
import Image from "next/image";

export function EarlySupportCircle() {
  return (
    <section className="w-full bg-[#F7F9FC] py-16 px-4">
      <div className="max-w-4xl mx-auto flex flex-col items-center text-center gap-4">
        {/* Logo */}
        <div className="mb-4">
          <div className="w-[110px] h-[110px] mx-auto rounded-2xl shadow-md bg-white flex items-center justify-center">
            <Image
              src="/images/favicon.svg"
              alt="Sprixle logo"
              width={60}
              height={60}
            />
          </div>
        </div>

        {/* Heading */}
        <h2 className=" min-h-[44px] text-center text-[45px] font-bold leading-[60px] tracking-[-0.02em] text-gray-900 opacity-100 font-['Abhaya_Libre']">
          Join the Early Support Circle
        </h2>

        {/* Description */}
        <p className="max-w-[726px] min-h-[60px] text-center text-[22px] font-normal leading-[30px] tracking-[0em] text-[#535862] opacity-100">
          Experience support, reflection, and real growth. Crafted for everyone,
          whether you&apos;re guided by a professional or going solo.
        </p>

        {/* CTA Button */}
        <button
          className="w-[234px] h-[48px] px-[38px] py-4 bg-[#7591B0] text-white font-semibold rounded-[8px] border-2 border-[#7591B0]  opacity-100 hover:bg-[#6B8FBF] transition-colors duration-200 text-lg flex items-center justify-center"
          type="button">
          Get Early Access
        </button>
      </div>
    </section>
  );
}

export default EarlySupportCircle;

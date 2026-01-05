import Image from "next/image";
import React from "react";

const AuthMarketingSection = () => (
  <div className="hidden md:flex flex-col justify-between flex-1 px-12 py-10 text-white bg-[#273445] ">
    <div className="mb-10">
      <Image
        src="/images/Logo.svg"
        alt="Sprixle Logo"
        width={120}
        height={40}
      />
    </div>
    <div className="flex flex-col justify-center h-full">
      <h1
        className="font-bold text-[49.67px] leading-[41.33px] tracking-[-0.02em] text-white mb-4 max-w-[568px] opacity-100"
        style={{ fontFamily: "Abhaya Libre, serif" }}>
        Join the early support circle
      </h1>
      <p className="mt-2 text-lg text-blue-100/90 mb-6 max-w-[550px] opacity-80 font-normal text-[18px] leading-[25px] tracking-[-0.04em]">
        Sprixle is your daily safe space for reflection, growth, and authentic
        support. More than just journaling, Sprixle Companion is your smart
        accountability partner, always there to help you reflect, track
        progress, and thrive on your own terms.
      </p>
      <div className="mb-6 mt-4">
        <div className="font-semibold text-white mb-2 opacity-100 text-[20px] leading-[28px] tracking-[0%]">
          What&apos;s included
        </div>
        <ul className="space-y-2 text-base">
          <li className="flex items-start gap-2 max-w-[487px] opacity-80 font-normal text-[16px] leading-[22px] tracking-[-0.04em] ">
            <span className="mt-1  min-w-[15px] ">
              <Image
                src="/images/icons/tick.svg"
                alt="Checkmark"
                width={11}
                height={9}
              />
            </span>
            Sprixle is your daily safe space for reflection, growth, and
            authentic journaling, Sprixle Companion is your smart accountability
          </li>
          <li className="flex items-start gap-2 max-w-[543px] opacity-80 font-normal text-[16px] leading-[22px] tracking-[-0.04em]">
            <span className="mt-1  min-w-[15px] ">
              <Image
                src="/images/icons/tick.svg"
                alt="Checkmark"
                width={11}
                height={9}
              />
            </span>
            Sprixle is your daily safe space for reflection, growth, and
            authentic support.
          </li>
          <li className="flex items-start gap-2 max-w-[543px] opacity-80 font-normal text-[16px] leading-[22px] tracking-[-0.04em]">
            <span className="mt-1 min-w-[15px]">
              <Image
                src="/images/icons/tick.svg"
                alt="Checkmark"
                width={11}
                height={9}
              />
            </span>
            Sprixle is your daily safe space for reflection, growth, and
            authentic support.
          </li>
        </ul>
        <div className="grid grid-cols-2 gap-4 mt-5 text-sm">
          <div className="flex items-center gap-2">
            <span role="img" aria-label="prompt">
              <Image
                src="/images/icons/magic.svg"
                alt="Prompt"
                width={31}
                height={28}
              />
            </span>{" "}
            <span className="max-w-[168px] opacity-80 font-normal text-[16px] leading-[19px] tracking-[-0.03em]">
              Personalized prompts for your unique journey
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span role="img" aria-label="prompt">
              <Image
                src="/images/icons/partner.svg"
                alt="Prompt"
                width={31}
                height={28}
              />
            </span>{" "}
            <span className="max-w-[168px] opacity-80 font-normal text-[16px] leading-[19px] tracking-[-0.03em]">
              Real accountability and encouragement
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span role="img" aria-label="prompt">
              <Image
                src="/images/icons/secure.svg"
                alt="Prompt"
                width={31}
                height={28}
              />
            </span>{" "}
            <span className="max-w-[168px] opacity-80 font-normal text-[16px] leading-[19px] tracking-[-0.03em]">
              Journaling that’s always private and secure
            </span>
          </div>
        </div>
      </div>
      <div className=" bottom-10 left-0 mt-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-white/20 text-[#1A232E] text-[18px] font-semibold leading-[20.04px] tracking-[-0.02em] max-w-[321px] opacity-100 align-middle">
          <span className="w-[22px] h-[22px] opacity-100 flex items-center justify-center">
            <Image
              src="/images/icons/Vector.svg"
              alt="Lock"
              width={18}
              height={18}
            />
          </span>
          <span className="text-[18px] leading-[20.04px] tracking-[-0.02em] align-middle">
            Privacy-first. HIPAA-aligned.
          </span>
        </div>
      </div>
    </div>
  </div>
);

export default AuthMarketingSection;

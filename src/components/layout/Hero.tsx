// components/layout/Hero.tsx
import Image from "next/image";
import { Button } from "@/components/ui";

function EarlyAdopterBadge() {
  return (
    <div className="inline-flex items-center gap-3 px-4 py-1 rounded-[19px] bg-[#E7F3FF] text-sm font-medium mb-6 shadow-sm max-w-[370px] min-h-[38px]">
      <span role="img" aria-label="heart">
        <Image
          src="/images/icons/health.svg"
          alt="broken_heart"
          width={18}
          height={18}
        />
      </span>
      <span className="max-w-[328.43px] min-h-[21px] text-[14px] text-[#000000]">
        Join early adopters shaping the future of wellness
      </span>
    </div>
  );
}

function FeatureList() {
  return (
    <div className=" flex flex-wrap gap-4 sm:gap-6  text-sm">
      <div className="flex items-start gap-2 sm:gap-3">
        <span role="img" className="flex-shrink-0" aria-label="prompt">
          <Image
            src="/images/icons/magic.svg"
            alt="Prompt"
            width={24}
            height={24}
            className="sm:w-7 sm:h-7"
          />
        </span>
        <span className="opacity-80 font-normal text-[14px] sm:text-[16px] leading-[17px] sm:leading-[19px] tracking-[-0.03em] w-[150px] sm:max-w-[145px]">
          Personalized prompts for your unique journey
        </span>
      </div>
      <div className="flex items-start gap-2 sm:gap-3">
        <span role="img" className="flex-shrink-0" aria-label="prompt">
          <Image
            src="/images/icons/partner.svg"
            alt="Prompt"
            width={24}
            height={24}
            className="sm:w-7 sm:h-7"
          />
        </span>
        <span className="opacity-80 font-normal text-[14px] sm:text-[16px] leading-[17px] sm:leading-[19px] tracking-[-0.03em] w-[164px] sm:max-w-[168px]">
          Real accountability and encouragement
        </span>
      </div>
      <div className="flex items-start gap-2 sm:gap-3 sm:col-span-2 lg:col-span-1">
        <span role="img" className="flex-shrink-0" aria-label="prompt">
          <Image
            src="/images/icons/secure.svg"
            alt="Prompt"
            width={24}
            height={24}
            className="sm:w-7 sm:h-7"
          />
        </span>
        <span className="opacity-80 font-normal text-[14px] sm:text-[16px] leading-[17px] sm:leading-[19px] tracking-[-0.03em] w-[200px] ">
          Journaling that&apos;s always private and secure
        </span>
      </div>
    </div>
  );
}

function PrivacyBadge() {
  return (
    <div className="max-w-[321px] min-h-[51px] opacity-100  mt-3">
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-white/20 text-[#1A232E] text-[18px] font-semibold leading-[20.04px] tracking-[-0.02em] max-w-[321px] min-h-[51px] opacity-100 align-middle">
        <span className="max-w-[22px] min-h-[22px] opacity-100 flex items-center justify-center">
          <Image
            src="/images/icons/Vector.svg"
            alt="Lock"
            width={14.68}
            height={18.33}
          />
        </span>
        <span className="text-[18px] font-semibold leading-[20.04px] tracking-[-0.02em] align-middle">
          Privacy-first. HIPAA-aligned.
        </span>
      </div>
    </div>
  );
}

// function ExpertTherapistsCard() {
//   return (
//     <div
//       className="absolute left-[-60px] bottom-16 bg-white rounded-xl shadow-lg px-4 py-3 flex items-center gap-3 w-[220px] border border-gray-100"
//       style={{ zIndex: 2 }}>
//       <div className="flex-shrink-0">
//         <div className="bg-blue-100 rounded-full p-2">
//           <svg
//             width="24"
//             height="24"
//             fill="none"
//             viewBox="0 0 24 24"
//             aria-hidden="true">
//             <circle cx="12" cy="12" r="12" fill="#6B8FBF" />
//             <path
//               d="M8 10.5C8 9.11929 9.11929 8 10.5 8H13.5C14.8807 8 16 9.11929 16 10.5V13.5C16 14.8807 14.8807 16 13.5 16H10.5C9.11929 16 8 14.8807 8 13.5V10.5Z"
//               fill="#fff"
//             />
//           </svg>
//         </div>
//       </div>
//       <div>
//         <div className="text-xs text-gray-500 font-medium">
//           Expert Therapists
//         </div>
//         <div className="text-xs text-gray-700">
//           500+ early adopters shaping the future of wellness
//         </div>
//         <div className="flex mt-2">
//           {[1, 2, 3, 4].map((i) => (
//             <Image
//               key={i}
//               src="/placeholder.jpg"
//               alt="Avatar"
//               width={28}
//               height={28}
//               className="rounded-full border-2 border-white -ml-2 first:ml-0"
//             />
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

// function MoodCard() {
//   return (
//     <div
//       className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white rounded-2xl shadow-lg px-4 py-3 w-[220px] border border-gray-100 flex flex-col items-start"
//       style={{ zIndex: 2 }}>
//       <div className="flex items-center gap-2 mb-2">
//         <span className="text-base font-semibold text-gray-900">
//           Log Your Mood
//         </span>
//         <span className="ml-1 text-xs text-gray-400">
//           Most frequent emotion
//         </span>
//       </div>
//       <div className="flex flex-col gap-1 w-full">
//         {["😀", "🥳", "😐", "😔", "😡"].map((emoji, i) => (
//           <div key={i} className="flex items-center gap-2 w-full">
//             <div
//               className="h-2 rounded bg-gradient-to-r from-green-300 to-green-500"
//               style={{ width: `${99 - 12 * i}%` }}></div>
//             <span className="ml-auto text-lg">{emoji}</span>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// function JournalStatsCard() {
//   return (
//     <div
//       className="absolute right-[-60px] bottom-8 bg-white rounded-xl shadow-lg px-4 py-3 w-[180px] border border-gray-100 flex flex-col items-start"
//       style={{ zIndex: 2 }}>
//       <div className="text-xs text-gray-500 font-medium mb-1">
//         Recent Journal Entries
//       </div>
//       <div className="text-xl font-bold text-gray-900 mb-1">12.3K</div>
//       <div className="flex flex-col gap-1 text-xs">
//         <div className="text-green-600">
//           + POSITIVE <span className="ml-1 font-semibold">2.3K</span>
//         </div>
//         <div className="text-gray-500">
//           NEUTRAL <span className="ml-1 font-semibold">1.6K</span>
//         </div>
//         <div className="text-red-500">
//           - NEGATIVE <span className="ml-1 font-semibold">1.1K</span>
//         </div>
//       </div>
//       <div className="w-full mt-2 flex gap-1">
//         {[1, 2, 3, 4, 5].map((i) => (
//           <div
//             key={i}
//             className="w-3 h-8 rounded bg-gradient-to-t from-blue-200 to-purple-300"></div>
//         ))}
//       </div>
//     </div>
//   );
// }

export function Hero() {
  return (
    <section className="relative bg-[#273445]  min-h-[700px] flex flex-col justify-center items-center px-4 pt-10 pb-8 ">
      <div className="lg:max-w-4/5  px-4 w-full mx-auto flex flex-col md:flex-row items-center justify-between gap-8 -400 ">
        {/* Left: Text Content */}
        <div className=" flex flex-col items-start md:items-start text-left text-white max-w-full ">
          <EarlyAdopterBadge />
          <h1 className="font-bold mb-6 text-[#FFFFFF] leading-[40px] sm:leading-[50px] md:leading-[62px] tracking-[-0.02em] max-w-[671px] min-h-[120px] sm:min-h-[150px] md:min-h-[186px] text-[40px] sm:text-[50px] md:text-[60px] lg:text-[70px] font-['Abhaya_Libre']">
            Wellness, Growth, and Accountability. Your Way, Every Day!
          </h1>
          <p className="mb-6 text-[#E1EAEC] leading-[27px] tracking-[-0.03em] max-w-[602px] min-h-[108px] text-[20px] font-[400] opacity-80">
            Sprixle is your daily safe space for reflection, growth, and
            authentic support. More than just journaling, Sprixle Companion is
            your smart accountability partner, always there to help you reflect,
            track progress, and thrive on your own terms.
          </p>
          <FeatureList />
          <Button
            variant="primary"
            size="lg"
            className=" mt-7 w-[228px] h-[48px] px-[18px] py-4 bg-[#7591B0] rounded-md gap-[6px] opacity-100">
            Join Early Access
          </Button>
          <div className=" max-w-[332px] min-h-[33px] text-start text-[18px] font-normal leading-[33px] tracking-[-0.03em] text-white/70 opacity-100">
            Spots are limited. No credit card required.
          </div>
          <div className="mt-3 max-w-[98px] min-h-[24px] flex items-center gap-1 text-yellow-400 text-base mb-2 opacity-100">
            <Image
              src="/images/icons/ratings.svg"
              alt="star"
              width={98}
              height={24}
            />
          </div>
          <div className="max-w-[430px] min-h-[40px] text-[16px] font-normal leading-[20px] tracking-[-0.03em] text-white/70 opacity-100">
            Sprixle supports you, whether you&apos;re working with a
            professional or going solo.
          </div>
          <PrivacyBadge />
        </div>
        {/* Right: Phone Mockup & Cards */}
        <div className="flex-1 flex justify-center items-center w-full   h-full">
          {/* Phone mockup */}
        </div>
      </div>
      <Image
        src="/images/header-grp.png"
        alt="Hero Phone"
        className="absolute bottom-[-12.6%] right-[8%] w-[650px] hidden md:h-[700px] lg:h-[855px] object-fill hero-image"
        width={650}
        height={955}
      />
      {/* Decorative background shapes */}
    </section>
  );
}

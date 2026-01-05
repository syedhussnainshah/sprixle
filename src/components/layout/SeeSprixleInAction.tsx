import React from "react";
import Image from "next/image";

// function ChatBubble({
//   text,
//   time,
//   isUser,
//   avatar,
//   status,
// }: {
//   text: string;
//   time: string;
//   isUser?: boolean;
//   avatar?: string;
//   status?: string;
// }) {
//   return (
//     <div
//       className={`flex items-end gap-2 ${
//         isUser ? "justify-end" : "justify-start"
//       }`}>
//       {!isUser && (
//         <span className="inline-block w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
//           <Image
//             src="/placeholder.jpg"
//             alt="Companion"
//             width={24}
//             height={24}
//             className="rounded-full"
//           />
//         </span>
//       )}
//       <div
//         className={`rounded-xl px-4 py-2 text-base max-w-xs ${
//           isUser ? "bg-green-100 text-gray-900" : "bg-gray-50 text-gray-900"
//         } shadow-sm`}>
//         {text}
//         <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
//           <span>{time}</span>
//           {status && <span className="text-green-500">{status}</span>}
//           {isUser && avatar && (
//             <Image
//               src={avatar}
//               alt="User"
//               width={18}
//               height={18}
//               className="rounded-full ml-1 inline-block"
//             />
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

function MoodChart() {
  // Placeholder chart with emoji and dots
  return (
    <div className="w-full  flex justify-center items-center">
      <Image
        src="/images/progress-chart.svg"
        alt="progress-chart"
        width={460}
        height={343}
      />
    </div>
  );
}

export function SeeSprixleInAction() {
  return (
    <section
      className="w-full bg-white py-16 px-4"
      aria-labelledby="see-sprixle-in-action">
      <div className="lg:max-w-4/5 mx-auto">
        <h2
          id="see-sprixle-in-action"
          className=" min-h-[44px] text-center text-[50px] font-bold leading-[60px] tracking-[-0.02em] text-gray-900 opacity-100 font-['Abhaya_Libre']">
          See Sprixle in Action
        </h2>
        <p className="mt-3 max-w-[759px] min-h-[30px] text-center text-xl font-normal leading-[30px] tracking-[0em] text-[#535862] opacity-100 mx-auto">
          Experience daily support, instant insight, and smarter journaling, all
          in one place.
        </p>
        <div className="flex justify-center  flex-wrap gap-8 mt-10">
          {/* Left Card: Chat */}
          <div className=" bg-[#232e3e] rounded-2xl shadow p-0 overflow-hidden w-[587px]">
            <div className="flex items-center gap-2 bg-[#273445] px-6 py-4 flex-wrap">
              <span className="inline-flex items-center justify-center w-[50px] md:w-[70px] h-[50px] md:h-[70px] rounded-[10px] bg-[#63D3FF] opacity-100">
                <Image
                  src="/images/icons/magic-1.svg"
                  alt="chat"
                  width={40}
                  height={40}
                />
              </span>
              <div>
                <h3 className=" min-h-[28px] text-[26px] font-semibold leading-[28px] tracking-[-0.04em] text-white opacity-100">
                  Reflect Daily with Sprixle
                </h3>
                <p className="mt-2  min-h-[23px] text-[20px] font-normal leading-[23px] tracking-[-0.03em] text-blue-100 opacity-80">
                  Personalized Reflection, Every Day
                </p>
              </div>
            </div>
            <div className="bg-white px-6 py-6">
              <p className="max-w-[464px] min-h-[52px] text-[16px] font-normal leading-[26px] tracking-[-0.03em] text-gray-600 opacity-100 mb-4">
                Start each session with thoughtful questions and reflections,
                tailored to how you&apos;re feeling and what matters most to
                you.
              </p>
              <div className="space-y-4  max-h-[344px] md:min-h-[344px] w-full flex justify-center items-center">
                <Image
                  src="/images/sprixle-chat.png"
                  alt="chat"
                  width={460}
                  height={343}
                />
              </div>
              <div className="mt-6">
                <h4 className=" min-h-[28px] text-[20px] font-semibold leading-[28px] tracking-[-0.02em] text-gray-900 opacity-100 text-start">
                  Want deeper insight?
                </h4>
                <p className="max-w-[475px] min-h-[72px] text-[16px] font-normal leading-[24px] tracking-[-0.03em] text-gray-600 opacity-100 mb-4">
                  After you write, get real, uplifting feedback right away.
                  Sprixle Companion helps you process your thoughts, encourages
                  your growth and keeps you motivated
                </p>
                <button className="w-full min-h-[48px]  py-0 md:py-4 bg-[#7591B0] text-white font-semibold rounded-md gap-[6px] opacity-100 hover:bg-[#6B8FBF] transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2">
                  Chat with Sprixle Companion
                </button>
              </div>
            </div>
          </div>
          {/* Right Card: Mood Chart */}
          <div className=" bg-white rounded-2xl shadow p-0 overflow-hidden w-[587px] ">
            <div className="flex items-center gap-2 bg-[#6E9CD0] px-6 py-4 flex-wrap">
              <span className="inline-flex items-center justify-center w-[50px] md:w-[70px] h-[50px] md:h-[70px] rounded-[10px] bg-[#EC866C] opacity-100">
                <Image
                  src="/images/icons/stats.svg"
                  alt="chat"
                  width={40}
                  height={40}
                />
              </span>
              <div>
                <h3 className="max-w-[300px] min-h-[28px] text-[26px] font-semibold leading-[28px] tracking-[-0.04em] text-white opacity-100">
                  Your Progress at a Glance
                </h3>
                <p className="mt-2 max-w-[309px] min-h-[23px] text-[20px] font-normal leading-[23px] tracking-[-0.03em] text-blue-100 opacity-80">
                  Journaling Overview
                </p>
              </div>
            </div>
            <div className="px-6 py-6">
              <p className=" min-h-[52px] text-[16px] font-normal leading-[26px] tracking-[-0.03em] text-gray-600 opacity-100 mb-4">
                See today’s reflection, review your past entries, and check in
                with how you’re feeling, all in one easy dashboard.
              </p>
              <MoodChart />
              <div className="mt-6">
                <h4 className=" max-w-[199px] min-h-[28px] text-[20px] font-semibold leading-[28px] tracking-[-0.02em] text-gray-900 opacity-100 text-start">
                  Track Your Growth
                </h4>
                <p className=" max-w-[475px] min-h-[72px] text-[16px] font-normal leading-[24px] tracking-[-0.03em] text-gray-600 opacity-100 mb-4">
                  See your progress every week and celebrate your small wins.
                </p>
                <button className="w-full  min-h-[48px] px-[48px] py-0 md:py-4 bg-[#7591B0] text-white font-semibold rounded-md gap-[6px] opacity-100 hover:bg-[#6B8FBF] transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2">
                  How are you feeling right now?
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SeeSprixleInAction;

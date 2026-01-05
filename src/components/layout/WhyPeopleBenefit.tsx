import React from "react";
import Image from "next/image";

function FeatureItem({
  icon,
  title,
  description,
  text = "text-gray-900",
}: {
  icon: React.ReactNode | string;
  title: string;
  description: string;
  bg?: string;
  text?: string;
}) {
  return (
    <div
      className={`flex items-start gap-3 max-w-[576px] min-h-[123] rounded-lg p-4 flex-wrap bg-[#F5F5F5]`}>
      <span className="flex items-center justify-center w-10 h-10 rounded-full bg-[#7591B0] text-blue-600 mt-1">
        {typeof icon === "string" ? (
          <Image
            src={icon}
            alt={title}
            width={20}
            height={20}
            className="w-5 h-5"
          />
        ) : (
          icon
        )}
      </span>
      <div>
        <h4 className={`font-semibold ${text} text-base mb-1`}>{title}</h4>
        <p className="max-w-[394px] min-h-[46px] text-[18px] font-normal leading-[23px] tracking-[-0.03em] text-gray-600 opacity-100">
          {description}
        </p>
      </div>
    </div>
  );
}

export function WhyPeopleBenefit() {
  return (
    <section
      className="w-full bg-white py-16 px-4"
      aria-labelledby="why-benefit">
      <div className="lg:max-w-4/5 mx-auto">
        <div className="flex flex-col md:flex-row gap-10 justify-around items-center for-individuals-section">
          {/* For Individuals */}
          <div>
            <h2 className="max-w-[495.97308349609375px] min-h-[44px] text-[46px] font-medium leading-[60px] tracking-[-0.02em] text-gray-900 opacity-100 font-['Abhaya_Libre'] capitalize">
              For Individuals
            </h2>
            <div className="space-y-4 mt-10 ">
              <FeatureItem
                icon="/images/icons/stats.svg"
                title="Real accountability, real results"
                description="Choose your coaching style and get support that truly fits your needs."
                bg="bg-white"
              />
              <FeatureItem
                icon="/images/icons/clip.svg"
                title="Daily prompts and check-ins"
                description="Personalized questions, mood check-ins, and reflection tracks tailored to your growth."
                bg="bg-white"
              />
              <FeatureItem
                icon="/images/icons/share.svg"
                title="Connect with others"
                description="Join peer pods or group sessions to share your journey, or just listen for inspiration."
                bg="bg-white"
              />
            </div>
          </div>
          <div className="flex justify-center items-center  h-full ">
            <Image
              src="/images/ForIndivisual.svg"
              alt="Person at desk with analytics dashboard"
              width={550}
              height={516}
              priority={false}
            />
          </div>
        </div>
        <div className="flex flex-col md:flex-row gap-10 justify-around items-center mt-12">
          <div className="flex justify-center items-center  h-full">
            <Image
              src="/images/ForTherapist.svg"
              alt="Person at desk with analytics dashboard"
              width={550}
              height={516}
              priority={false}
            />
          </div>
          <div className="order-1 md:order-2">
            <h2 className="max-w-[495.97308349609375px] min-h-[44px] text-[46px] font-medium leading-[60px] tracking-[-0.02em] text-gray-900 opacity-100 font-['Abhaya_Libre'] capitalize">
              For Therapists
            </h2>
            <div className="space-y-4 mt-10">
              <FeatureItem
                icon="/images/icons/support.svg"
                title="Support client growth between sessions"
                description="Assign prompts, journaling homework, or exercises to keep clients engaged."
                bg="bg-white"
              />
              <FeatureItem
                icon="/images/icons/timer.svg"
                title="Streamline your practice"
                description="Access ready-to-use SOAP/DAP summaries, spot trends, and save time on prep."
                bg="bg-white"
              />
              <FeatureItem
                icon="/images/icons/lock-1.svg"
                title="Prioritize your own wellness"
                description="Use your own encrypted journal and therapist-only pods to stay balanced."
                bg="bg-white"
              />
            </div>
          </div>
        </div>
        <div className="max-w-[900px] min-h-[30px] text-center text-xl font-semibold italic leading-[30px] tracking-[0em] text-gray-500 opacity-100 mx-auto mt-10">
          Sprixle is more than journaling. It&apos;s a partnership for growth,
          on your terms, in your own voice.
        </div>
      </div>
    </section>
  );
}

export default WhyPeopleBenefit;

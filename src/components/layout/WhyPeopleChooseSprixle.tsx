import React from "react";
import Image from "next/image";

interface FeatureCardProps {
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  tags: string[];
  reversed?: boolean;
  backgroundColor?: string;
}

function FeatureCard({
  title,
  description,
  imageSrc,
  imageAlt,
  tags,
  reversed = false,
  backgroundColor = "bg-white",
}: FeatureCardProps) {
  return (
    <div
      className={`${backgroundColor} rounded-2xl p-8 md:p-10 shadow-sm border border-gray-100 min-h-[429px] flex justify-center items-center`}>
      <div
        className={`flex flex-col ${
          reversed ? "md:flex-row-reverse" : "md:flex-row"
        } items-center gap-8 md:gap-12 `}>
        <div className="flex-1 space-y-4">
          <h3 className="text-2xl md:text-3xl font-bold text-gray-900">
            {title}
          </h3>
          <p className="text-gray-600 text-base md:text-lg leading-relaxed">
            {description}
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {tags.map((tag, index) => (
              <span
                key={index}
                className="px-4 py-2 bg-transparent text-[#273445] text-sm font-[600] rounded-full border border-gray-200"
                role="button"
                tabIndex={0}>
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div className="flex-1 flex justify-center ">
          <Image
            src={imageSrc}
            alt={imageAlt}
            width={493}
            height={376}
            className="rounded-xl object-cover shadow-lg"
            priority={false}
          />
        </div>
      </div>
    </div>
  );
}

export function WhyPeopleChooseSprixle() {
  const features = [
    {
      title: "Designed for Real, Everyday Growth",
      description:
        "Sprixle was created by wellness experts to help anyone, whether you're working with a therapist or simply wanting to feel better each day. You'll find steady support to explore your feelings, notice patterns in your thoughts, and celebrate progress you might have missed on your own.",
      imageSrc: "/images/chose-sprixle-1.svg",
      imageAlt: "Person working at desk with plants and books",
      tags: ["Weekly Progress", "Personal Insights", "Friendly Suggestions"],
      backgroundColor: "bg-white",
    },
    {
      title: "Your Progress, Always Within Reach",
      description:
        "Sprixle fits your lifestyle wherever you are. Easily check in on your growth, past reflections, and personal milestones whether you're at home or at work. Every achievement and insight is stored safely and is just a click away.",
      imageSrc: "/images/chose-sprixle-2.svg",
      imageAlt: "Woman smiling while using laptop",
      tags: ["Progress Chart", "Personal Dashboard", "Reflection History"],
      backgroundColor: "bg-green-50",
      reversed: true,
    },
    {
      title: "Support That Grows With You",
      description:
        "Sprixle is there for you, between sessions or on your solo journey. Track how you've been feeling and keep up with journaling habits. Over time, you'll see your mood lift, your consistency improve, and your sense of well-being grow. You don't need a therapist to benefit from Sprixle, but therapists are always welcome.",
      imageSrc: "/images/chose-sprixle-3.svg",
      imageAlt: "Hands holding a small plant against tree bark",
      tags: [
        "How You've Been Feeling",
        "Days You Checked In",
        "This Week's Highlights",
      ],
      backgroundColor: "bg-white",
    },
  ];

  return (
    <section
      className="w-full bg-gray-50 py-16 px-4"
      aria-labelledby="why-choose-sprixle">
      <div className="lg:max-w-4/5 mx-auto">
        <h2
          id="why-choose-sprixle"
          className="min-h-[44px] text-center text-[50px] font-bold leading-[60px] tracking-[-0.02em] text-gray-900 opacity-100 font-['Abhaya_Libre']">
          Why People Choose Sprixle
        </h2>
        <div className="space-y-8 mt-5">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              title={feature.title}
              description={feature.description}
              imageSrc={feature.imageSrc}
              imageAlt={feature.imageAlt}
              tags={feature.tags}
              backgroundColor={feature.backgroundColor}
              reversed={feature.reversed}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default WhyPeopleChooseSprixle;

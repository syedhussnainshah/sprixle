// components/layout/Features.tsx
import { FeatureCard } from "@/components/ui";

const features = [
  {
    icon: "/images/icons/heart.svg",
    title: "Stay Supported between Sessions",
    description:
      "Never feel alone in your journey. Sprixle Companion checks in regularly, so you always have a place to reflect, vent, and feel understood, even between therapy or coaching sessions.",
    iconBgColor: "bg-[#F5F5F5] group-hover:bg-blue-100",
  },
  {
    icon: "/images/icons/feedback.svg",
    title: "Receive Authentic Feedback",
    description:
      "Get personalized prompts, actionable encouragement, and feedback based on your unique style. Sprixle Companion adapts to you, whether you want encouraging support, direct advice, or simply space to process.",
    iconBgColor: "bg-[#F5F5F5] group-hover:bg-blue-100",
  },
  {
    icon: "/images/icons/pencil.svg",
    title: "AI Reflection Assistant",
    description:
      "Experience instant support with Sprixle’s AI. Track how you’re feeling each day, set goals, and discover new insights. Your progress is visualized, and your next step is always clear.",
    iconBgColor: "bg-[#F5F5F5] group-hover:bg-purple-100",
  },
];

export function Features() {
  return (
    <section className="py-24 px-6 bg-white" id="services">
      <div className="lg:max-w-4/5 mx-auto">
        <div className="text-center mb-16">
          <h2 className="min-h-[44px] text-center text-[50px] font-bold leading-[60px] tracking-[-0.02em] text-[#273445] opacity-100 font-['Abhaya_Libre']">
            How Sprixle Works
          </h2>
          <p className="max-w-[798px] min-h-[60px] text-center text-xl font-normal leading-[30px] tracking-[0em] text-gray-600 opacity-100 mx-auto mt-3">
            Find support, real insight, and growth at every step, whether you’re
            here for yourself or guiding others.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-12">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
              iconBgColor={feature.iconBgColor}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

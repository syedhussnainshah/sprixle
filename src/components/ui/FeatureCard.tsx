// components/ui/FeatureCard.tsx
import Image from "next/image";

interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
  iconBgColor?: string;
}

export function FeatureCard({ icon, title, description, iconBgColor = "bg-blue-50" }: FeatureCardProps) {
  return (
    <div className="flex flex-col items-center text-center group">
      <div className={`w-16 h-16 mb-8 relative flex items-center justify-center ${iconBgColor} rounded-2xl group-hover:bg-opacity-80 transition-colors`}>
        <Image 
          src={icon}
          alt={title}
          width={32}
          height={32}
        />
      </div>
      <h3 className="font-bold text-xl mb-4 text-gray-900">{title}</h3>
      <p className="text-gray-600 leading-relaxed">
        {description}
      </p>
    </div>
  );
}

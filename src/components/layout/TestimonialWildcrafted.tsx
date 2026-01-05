"use client";
import { useEffect, useState } from "react";
import Image from "next/image";

const testimonials = [
  {
    avatar: "/images/profile.svg",
    name: "Amélie Laurent",
    title: "Finance Manager, Sisyphus",
    text: "Sprixle has been a game-changer for my mental wellness, easy to use, and truly supportive every step of the way.",
  },
  {
    avatar: "/images/profile.svg",
    name: "Jasper Kim",
    title: "Product Designer, MindfulTech",
    text: "The support and features are unmatched. I recommend Sprixle to all my friends.",
  },
  {
    avatar: "/images/profile.svg",
    name: "Priya Patel",
    title: "Therapist, CalmSpace",
    text: "Sprixle's approach to wellness is refreshing and effective.",
  },
];

export function TestimonialWildcrafted() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % testimonials.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const testimonial = testimonials[index];

  return (
    <section className="bg-white py-16 px-4 w-full">
      <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
        {/* Logo and Brand */}
        <div className="flex flex-col items-center mb-8">
          <Image
            src="/images/wild-craft.svg"
            alt="Wildcrafted logo"
            width={164}
            height={40}
          />
        </div>
        {/* Testimonial Text */}
        <blockquote className="max-w-[1216px] min-h-[180px] text-center text-[48px] font-medium leading-[60px] tracking-[-0.02em] text-gray-900 opacity-100">
        Sprixle has been a game changer for my mental wellness. It’s easy to use and truly supportive every step of the way.
        </blockquote>
        {/* User Info */}
        <div className="flex flex-col items-center gap-2 mt-10 mb-6">
          <Image
            src={testimonial.avatar}
            alt={testimonial.name + " avatar"}
            width={72}
            height={72}
            className="rounded-full mx-auto"
          />
          <span className="font-semibold text-lg text-gray-900">
            {testimonial.name}
          </span>
          <span className="text-gray-500 text-base">{testimonial.title}</span>
        </div>
        {/* Dots */}
        <div className="flex items-center justify-center gap-2 mt-2">
          {testimonials.map((_, i) => (
            <span
              key={i}
              className={`w-3 h-3 rounded-full transition-colors duration-300 ${
                i === index ? "bg-gray-400" : "bg-gray-300"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default TestimonialWildcrafted;

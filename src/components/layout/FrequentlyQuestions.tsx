"use client";
import React, { useState } from "react";

const faqs = [
  {
    question: "What is Sprixle?",
    answer:
      "Sprixle is a wellness and journaling platform designed for everyone. You get a safe, private space to reflect, track your growth, and receive support—whether you work with a therapist, coach, or on your own.",
  },
  {
    question: "Do I need a therapist to use Sprixle?",
    answer:
      "No. Sprixle is for anyone who wants support, structure, or a partner in personal growth. You can use it on your own, with a therapist, or alongside a coach.",
  },
  {
    question: "Is my information private and secure?",
    answer:
      "Yes, your reflections and data are always private and securely stored. You control what you share and with whom.",
  },
  {
    question: "What does 'early access' mean?",
    answer:
      "As an early access member, you get to try Sprixle before anyone else, give feedback, and help shape the platform. You also get an extended free trial and special perks.",
  },
  {
    question: "Can I cancel at any time?",
    answer:
      "Yes. You can cancel whenever you want. There's no commitment or hidden fees.",
  },
  {
    question: "How do I get started?",
    answer:
      "Just click 'Get Started,' create your free account, and follow the simple prompts to begin your journey.",
  },
  {
    question: "How can therapists use Sprixle with their clients?",
    answer:
      "Therapists can invite clients to join Sprixle, assign journaling reflections or exercises, and track client engagement and progress between sessions—all in a secure, easy-to-use platform.",
  },
  {
    question: "Is Sprixle HIPAA-compliant or privacy-focused?",
    answer:
      "Sprixle is built with privacy and security in mind. While not a full electronic health record (EHR), all personal reflections and messages are encrypted and stored securely. Therapists control what information is shared or kept private.",
  },
  {
    question: "Can I assign 'homework' or prompts to clients?",
    answer:
      "Yes, therapists can assign specific prompts or journaling exercises, view client reflections (if shared), and receive summaries to help guide future sessions.",
  },
  {
    question: "Does Sprixle replace therapy or coaching?",
    answer:
      "No. Sprixle is a supportive tool designed to enhance the work you do in sessions and help clients build habits and reflect between meetings. It's not a replacement for therapy or professional coaching.",
  },
  {
    question: "How do I get started as a therapist or coach?",
    answer:
      "Sign up for early access, and you'll receive onboarding instructions and priority support to help you invite clients and set up your dashboard.",
  },
];

export function FrequentlyQuestions() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="bg-white py-16 px-4">
      <div className="max-w-3xl mx-auto">
        <h2 className=" min-h-[44px] text-center text-[50px] font-bold leading-[60px] tracking-[-0.02em] text-gray-900 opacity-100 font-['Abhaya_Libre']">
          Frequently Asked Questions
        </h2>
        <p className="text-lg text-center text-gray-500 mb-10 mt-6">
          Find the answers you need to get started with Sprixle.
        </p>
        <div className="space-y-5">
          {faqs.map((faq, idx) => (
            <div key={faq.question} className="bg-gray-50 rounded-xl p-6">
              <button
                className="flex w-full items-center justify-between text-left focus:outline-none"
                aria-expanded={openIndex === idx}
                onClick={() => setOpenIndex(idx === openIndex ? -1 : idx)}>
                <span className="font-semibold text-lg text-gray-900">
                  {faq.question}
                </span>
                <svg
                  className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${
                    openIndex === idx ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              {faq.answer && openIndex === idx && (
                <div className="mt-3 text-gray-500 text-base">{faq.answer}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

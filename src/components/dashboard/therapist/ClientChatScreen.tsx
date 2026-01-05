"use client";

import { formatFullDate, formatRelativeTime } from "@/utils/helper";
import Image from "next/image";
import { useState, useEffect } from "react";
const defaultAvatar = "/images/dummy1.png";
const Avatar = "/images/dummy1.png";

type Message = {
  id?: string | number;
  sender?: {
    user_id?: string;
    full_name?: string;
    email?: string;
    role?: string;
  } | null;
  receiver?:
    | {
        user_id?: string;
        full_name?: string;
        email?: string;
        role?: string;
      }[]
    | null;
  sender_id?: string;
  receiver_id?: string;
  message?: string;
  is_read?: boolean;
  created_at?: string;
  updated_at?: string;
  time?: string;
  hasLink?: boolean;
};

interface ClientChatProps {
  clientChat?: Message[];
  chatLinkOptions: {
    journaling: { id: string | null; label: string | null };
    goal: { id: string | null; label: string | null };
  };
  sendMessageToClient?: (
    message: string,
    isPrivate: boolean,
    selectedOption: string | null
  ) => void;
}

export default function ClientChatScreen({
  clientChat,
  chatLinkOptions,
  sendMessageToClient,
}: ClientChatProps) {
  console.log("chatLinkOptions", chatLinkOptions);
  const [messages, setMessages] = useState<Message[]>(clientChat || []);

  useEffect(() => {
    setMessages(clientChat || []);
  }, [clientChat]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState("None");
  const [message, setMessage] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);

  console.log("Messages =!=!=!=!=!>", messages);
  const handleSendMessage = () => {
    console.log("IS Private Or Not", isPrivate);
    // Safely call the optional callback only if it's provided
    sendMessageToClient?.(message, isPrivate, selectedOption);
    setMessage("");
  };

  return (
    <main className="min-h-screen w-full px-4 sm:px-6 py-6 bg-[#F7F9FC] overflow-x-hidden">
      {/* Client Info */}
      <div className="w-full flex flex-col sm:flex-row items-center justify-start gap-4 px-6 sm:px-8 py-4 rounded-[20px] border border-[#D9D9D9] bg-white">
        <div className="flex items-center gap-4">
          <Image
            src={defaultAvatar}
            alt="Explorer123"
            width={56}
            height={56}
            className="w-[56px] h-[56px] rounded-full object-cover"
          />
          <div>
            <h3 className="font-inter font-semibold text-[18px] sm:text-[20px] text-[#273445]">
              Explorer123
            </h3>
            <p className="font-inter text-[14px] sm:text-[16px] text-[#7591B0]">
              Active · 2 days ago
            </p>
          </div>
        </div>
      </div>

      {/* Chat Section */}
      <div className="w-full mt-6 rounded-[20px] border border-[#D9D9D9] bg-white p-4 sm:p-6 overflow-y-auto max-h-[85vh]">
        {messages?.length > 0 ? (
          <section className="space-y-6">
            {messages?.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  msg.sender?.role === "client" ? "justify-end" : ""
                }`}>
                {msg.sender?.role === "therapist" && (
                  <Image
                    src={Avatar}
                    width={56}
                    height={56}
                    alt="Therapist"
                    className="w-10 h-10 rounded-full object-cover"
                  />
                )}

                <div
                  className={`flex-1 ${
                    msg.sender?.role === "client" ? "text-right" : ""
                  }`}>
                  {/* Therapist Header */}
                  {msg.sender?.role === "therapist" && (
                    <>
                      <div className="flex flex-col gap-[4px] mb-[8px] mt-[4px] ml-[2px]">
                        <div className="flex items-center gap-2">
                          <span className="font-inter font-semibold text-[18px] text-[#273445]">
                            {msg?.sender?.full_name || "Therapist"}
                          </span>
                          <span className="font-inter text-[16px] text-[#7591B0]">
                            {formatFullDate(msg?.created_at || "")} ·{" "}
                            {formatRelativeTime(msg?.created_at || "")}
                          </span>
                        </div>

                        {msg.hasLink && (
                          <div className="flex items-center gap-2 mt-[2px]">
                            {/* Link SVG */}
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 16 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg">
                              <path
                                d="M13.8 5.59995C13.8 6.53328 13.4666 7.33328 12.8 7.99995L11.3333 9.39995C11.2 9.53328 11.0666 9.59995 10.8666 9.59995C10.6666 9.59995 10.5333 9.53328 10.4 9.39995C10.1333 9.13329 10.1333 8.73328 10.4 8.46662L11.8666 6.99995C12.2666 6.59995 12.4666 6.06662 12.4666 5.53328C12.4666 4.99995 12.2666 4.46662 11.8666 4.06662C11.0666 3.26662 9.73328 3.26662 8.93328 4.06662L7.46662 5.53328C7.19995 5.79995 6.79995 5.79995 6.53328 5.53328C6.33328 5.33328 6.33328 4.86662 6.53328 4.66662L7.99995 3.19995C8.66662 2.53328 9.46662 2.19995 10.4 2.19995C11.3333 2.19995 12.1333 2.53328 12.8 3.19995C13.4666 3.86662 13.8 4.66662 13.8 5.59995ZM9.46662 11.3333L7.99995 12.8C7.33328 13.4666 6.53328 13.8 5.59995 13.8C4.66662 13.8 3.86662 13.4666 3.19995 12.8C2.59995 12.2 2.19995 11.3333 2.19995 10.4C2.19995 9.46662 2.53328 8.59995 3.19995 7.99995L4.66662 6.53328C4.93328 6.26662 5.33328 6.26662 5.59995 6.53328C5.86662 6.79995 5.86662 7.19995 5.59995 7.46662L4.13328 8.93328C3.73328 9.33328 3.53328 9.86662 3.53328 10.4C3.53328 10.9333 3.73328 11.4666 4.13328 11.8666C4.93328 12.6666 6.26662 12.6666 7.06662 11.8666L8.53328 10.4C8.79995 10.1333 9.19995 10.1333 9.46662 10.4C9.66662 10.6666 9.66662 11.0666 9.46662 11.3333Z"
                                fill="#7591B0"
                              />
                              <path
                                d="M9.93335 7.00003L7.06668 9.8667C6.93335 10 6.80002 10.0667 6.60002 10.0667C6.40002 10.0667 6.26668 10 6.13335 9.8667C5.86668 9.60003 5.86668 9.20003 6.13335 8.93337L9.00002 6.0667C9.26668 5.80003 9.66668 5.80003 9.93335 6.0667C10.2 6.33337 10.2 6.73337 9.93335 7.00003Z"
                                fill="#7591B0"
                              />
                              <path
                                opacity="0.1"
                                d="M9.46662 10.4C9.73328 10.6666 9.73328 11.0666 9.46662 11.3333L7.99995 12.8C7.33328 13.4666 6.53328 13.8 5.59995 13.8C4.66662 13.8 3.86662 13.4666 3.19995 12.8L4.13328 11.8666C4.93328 12.6666 6.26662 12.6666 7.06662 11.8666L8.53328 10.4C8.73328 10.1333 9.19995 10.1333 9.46662 10.4ZM9.93328 6.06663C10.2 6.3333 10.2 6.7333 9.93328 6.99997L7.06662 9.86663C6.93328 9.99997 6.79995 10.0666 6.59995 10.0666C6.39995 10.0666 6.26662 9.99997 6.13328 9.86663L9.93328 6.06663ZM13.8 5.59997C13.8 6.5333 13.4666 7.3333 12.8 7.99997L11.3333 9.39997C11.2 9.5333 11.0666 9.59997 10.8666 9.59997C10.6666 9.59997 10.5333 9.5333 10.4 9.39997C10.1333 9.1333 10.1333 8.7333 10.4 8.46663L11.8666 6.99997C12.2666 6.59997 12.4666 6.06663 12.4666 5.5333C12.4666 4.99997 12.2666 4.46663 11.8666 4.06663L12.8 3.1333C13.4666 3.86663 13.8 4.66663 13.8 5.59997Z"
                                fill="black"
                              />
                            </svg>

                            <span className="text-[#7591B0] bg-[#EDEFF2] text-[12px] rounded-[4px] px-2 py-[2px]">
                              Entry
                            </span>
                            <span className="text-[#7591B0] text-[12px]">
                              Grief Track–Day 4 Reflection
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Private Note (only for last therapist message) */}
                      {msg?.id === 3 && (
                        <div className="w-full max-w-[859px] bg-[#F7F9FC] rounded-[17px] p-[20px_28px] mb-[20px]">
                          <div className="flex items-center gap-2 mb-[8px]">
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 16 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg">
                              <path
                                d="M8.00008 8.66658C7.82327 8.66658 7.6537 8.73682 7.52868 8.86185C7.40365 8.98687 7.33342 9.15644 7.33342 9.33325V11.3333C7.33342 11.5101 7.40365 11.6796 7.52868 11.8047C7.6537 11.9297 7.82327 11.9999 8.00008 11.9999C8.17689 11.9999 8.34646 11.9297 8.47149 11.8047C8.59651 11.6796 8.66675 11.5101 8.66675 11.3333V9.33325C8.66675 9.15644 8.59651 8.98687 8.47149 8.86185C8.34646 8.73682 8.17689 8.66658 8.00008 8.66658ZM11.3334 5.99992V4.66658C11.3334 3.78253 10.9822 2.93468 10.3571 2.30956C9.73198 1.68444 8.88414 1.33325 8.00008 1.33325C7.11603 1.33325 6.26818 1.68444 5.64306 2.30956C5.01794 2.93468 4.66675 3.78253 4.66675 4.66658V5.99992C4.13632 5.99992 3.62761 6.21063 3.25253 6.5857C2.87746 6.96078 2.66675 7.46949 2.66675 7.99992V12.6666C2.66675 13.197 2.87746 13.7057 3.25253 14.0808C3.62761 14.4559 4.13632 14.6666 4.66675 14.6666H11.3334C11.8638 14.6666 12.3726 14.4559 12.7476 14.0808C13.1227 13.7057 13.3334 13.197 13.3334 12.6666V7.99992C13.3334 7.46949 13.1227 6.96078 12.7476 6.5857C12.3726 6.21063 11.8638 5.99992 11.3334 5.99992ZM6.00008 4.66658C6.00008 4.13615 6.21079 3.62744 6.58587 3.25237C6.96094 2.8773 7.46965 2.66659 8.00008 2.66659C8.53051 2.66659 9.03922 2.8773 9.4143 3.25237C9.78937 3.62744 10.0001 4.13615 10.0001 4.66658V5.99992H6.00008V4.66658ZM12.0001 12.6666C12.0001 12.8434 11.9298 13.013 11.8048 13.138C11.6798 13.263 11.5102 13.3333 11.3334 13.3333H4.66675C4.48994 13.3333 4.32037 13.263 4.19534 13.138C4.07032 13.013 4.00008 12.8434 4.00008 12.6666V7.99992C4.00008 7.82311 4.07032 7.65354 4.19534 7.52851C4.32037 7.40349 4.48994 7.33325 4.66675 7.33325H11.3334C11.5102 7.33325 11.6798 7.40349 11.8048 7.52851C11.9298 7.65354 12.0001 7.82311 12.0001 7.99992V12.6666Z"
                                fill="#7591B0"
                              />
                            </svg>

                            <span className="font-inter font-semibold text-[18px] text-[#273445]">
                              Private Note
                            </span>
                          </div>
                          <div className="border-b border-[#D9D9D9] w-[802px] ml-[6px] mb-[10px]" />
                          <p className="text-[#273445] text-[18px] ml-[6px]">
                            Client shows good progress with emotional
                            processing. Consider introducing mindfulness
                            techniques in next session.
                          </p>
                        </div>
                      )}

                      <div className="w-full max-w-[859px] rounded-[17px] bg-[#7591B0] p-[16px_20px]">
                        <p className="text-white text-[18px]">{msg.message}</p>
                      </div>
                    </>
                  )}

                  {/* Client Bubble */}
                  {msg.sender?.role === "client" && (
                    <div className="flex justify-end items-start gap-2 mb-[4px] mr-[8px]">
                      <div className="flex flex-col items-end">
                        <div className="flex items-center gap-[6px] mb-[4px]">
                          <span className="font-inter font-semibold text-[18px] text-[#273445]">
                            {msg?.sender?.full_name || "Client"}
                          </span>
                          <span className="font-inter text-[16px] text-[#7591B0]">
                            {msg.time}
                          </span>
                        </div>
                        <div className="max-w-[698px] bg-[#F1F5F9] rounded-[17px] p-[20px_24px]">
                          <p className="text-[#1D2026] text-[18px] text-right">
                            {msg.message}
                          </p>
                        </div>
                      </div>

                      <Image
                        src={Avatar}
                        width={10}
                        height={10}
                        alt="Client"
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Divider */}
            <div className="w-full border-b border-[#D9D9D9] my-6"></div>

            {/* Linked To */}
            <div className="flex flex-wrap items-center gap-3 ">
              <svg
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M18.9749 7.6999C18.9749 8.98324 18.5166 10.0832 17.5999 10.9999L15.5832 12.9249C15.3999 13.1082 15.2166 13.1999 14.9416 13.1999C14.6666 13.1999 14.4832 13.1082 14.2999 12.9249C13.9332 12.5582 13.9332 12.0082 14.2999 11.6416L16.3166 9.6249C16.8666 9.0749 17.1416 8.34157 17.1416 7.60824C17.1416 6.8749 16.8666 6.14157 16.3166 5.59157C15.2166 4.49157 13.3832 4.49157 12.2832 5.59157L10.2666 7.60824C9.8999 7.9749 9.3499 7.9749 8.98324 7.60824C8.70824 7.33324 8.70824 6.69157 8.98324 6.41657L10.9999 4.3999C11.9166 3.48324 13.0166 3.0249 14.2999 3.0249C15.5832 3.0249 16.6832 3.48324 17.5999 4.3999C18.5166 5.31657 18.9749 6.41657 18.9749 7.6999ZM13.0166 15.5832L10.9999 17.5999C10.0832 18.5166 8.98324 18.9749 7.6999 18.9749C6.41657 18.9749 5.31657 18.5166 4.3999 17.5999C3.5749 16.7749 3.0249 15.5832 3.0249 14.2999C3.0249 13.0166 3.48324 11.8249 4.3999 10.9999L6.41657 8.98324C6.78324 8.61657 7.33324 8.61657 7.6999 8.98324C8.06657 9.3499 8.06657 9.8999 7.6999 10.2666L5.68324 12.2832C5.13324 12.8332 4.85824 13.5666 4.85824 14.2999C4.85824 15.0332 5.13324 15.7666 5.68324 16.3166C6.78324 17.4166 8.61657 17.4166 9.71657 16.3166L11.7332 14.2999C12.0999 13.9332 12.6499 13.9332 13.0166 14.2999C13.2916 14.6666 13.2916 15.2166 13.0166 15.5832Z"
                  fill="#7591B0"
                />
                <path
                  d="M13.6582 9.62474L9.71654 13.5664C9.5332 13.7497 9.34987 13.8414 9.07487 13.8414C8.79987 13.8414 8.61654 13.7497 8.4332 13.5664C8.06654 13.1997 8.06654 12.6497 8.4332 12.2831L12.3749 8.34141C12.7415 7.97474 13.2915 7.97474 13.6582 8.34141C14.0249 8.70807 14.0249 9.25807 13.6582 9.62474Z"
                  fill="#7591B0"
                />
                <path
                  opacity="0.1"
                  d="M13.0166 14.2998C13.3832 14.6664 13.3832 15.2164 13.0166 15.5831L10.9999 17.5998C10.0832 18.5164 8.98324 18.9748 7.6999 18.9748C6.41657 18.9748 5.31657 18.5164 4.3999 17.5998L5.68324 16.3164C6.78324 17.4164 8.61657 17.4164 9.71657 16.3164L11.7332 14.2998C12.0082 13.9331 12.6499 13.9331 13.0166 14.2998ZM13.6582 8.34144C14.0249 8.70811 14.0249 9.25811 13.6582 9.62477L9.71657 13.5664C9.53324 13.7498 9.3499 13.8414 9.0749 13.8414C8.7999 13.8414 8.61657 13.7498 8.43324 13.5664L13.6582 8.34144ZM18.9749 7.69977C18.9749 8.98311 18.5166 10.0831 17.5999 10.9998L15.5832 12.9248C15.3999 13.1081 15.2166 13.1998 14.9416 13.1998C14.6666 13.1998 14.4832 13.1081 14.2999 12.9248C13.9332 12.5581 13.9332 12.0081 14.2999 11.6414L16.3166 9.62477C16.8666 9.07477 17.1416 8.34144 17.1416 7.60811C17.1416 6.87477 16.8666 6.14144 16.3166 5.59144L17.5999 4.30811C18.5166 5.31644 18.9749 6.41644 18.9749 7.69977Z"
                  fill="black"
                />
              </svg>

              <span className="font-inter text-[16px] text-[#414F62] font-medium">
                Linked To:
              </span>

              <div className="relative w-full sm:w-[320px]">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="w-full flex items-center justify-between rounded-md border border-[#D9D9D9] px-3 py-2 text-[#414F62] bg-white">
                  {selectedOption}
                  <svg
                    width="16"
                    height="10"
                    viewBox="0 0 16 10"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className={`transition-transform ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}>
                    <path
                      d="M1 1L8 8L15 1"
                      stroke="#414F62"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>

                {dropdownOpen && (
                  <div className="absolute bottom-[40px] left-0 w-full border border-[#D9D9D9] rounded-md overflow-hidden z-10 shadow-lg bg-white">
                    {[
                      { tag: "None", label: "None", value: "None" },
                      {
                        tag: "Entry",
                        label: "Grief Track–Day 4 Reflection",
                        value: "journaling",
                      },
                      {
                        tag: "Goal",
                        label: "Anxiety Management Techniques",
                        value: "goal",
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        onClick={() => {
                          setSelectedOption(
                            item.tag === "None" ? "None" : item.value
                          );
                          setDropdownOpen(false);
                        }}
                        className={`flex items-center gap-2 px-3 py-2 cursor-pointer ${
                          selectedOption === item.label
                            ? "bg-[#7591B0] text-white"
                            : "hover:bg-[#F1F5F9] text-[#273445]"
                        }`}>
                        {item.tag !== "None" && (
                          <span
                            className={`px-2 py-[2px] text-[12px] rounded-[4px] ${
                              item.tag === "Entry"
                                ? "bg-[#EDEFF2] text-[#7591B0]"
                                : "bg-[#7591B0] text-white"
                            }`}>
                            {item.tag}
                          </span>
                        )}
                        <span className="font-inter font-medium text-[14px]">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Message Box */}
            <div className="w-full border border-[#D9D9D9] bg-[#F7F9FC] rounded-[10px] p-4 relative">
              {!message && (
                <div className="absolute left-6 top-1/2 -translate-y-1/2 flex items-center gap-3 text-[#8C94A3] pointer-events-none">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M7.33176 16.4961H3.66591C3.50387 16.4961 3.34846 16.4318 3.23388 16.3172C3.1193 16.2026 3.05493 16.0472 3.05493 15.8852V12.4724C3.05493 12.3922 3.07073 12.3127 3.10144 12.2386C3.13214 12.1645 3.17715 12.0971 3.23388 12.0404L12.3985 2.87573C12.5131 2.76115 12.6685 2.69678 12.8305 2.69678C12.9926 2.69678 13.148 2.76115 13.2626 2.87573L16.6753 6.28851C16.7899 6.40309 16.8543 6.55849 16.8543 6.72053C16.8543 6.88257 16.7899 7.03798 16.6753 7.15256L7.33176 16.4961Z"
                      stroke="#7591B0"
                      stroke-width="1.22195"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M10.3865 4.8877L14.6633 9.16452"
                      stroke="#7591B0"
                      stroke-width="1.22195"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M16.4963 16.4963H7.33171L3.09375 12.2583"
                      stroke="#7591B0"
                      stroke-width="1.22195"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>

                  <span className="font-inter text-[16px]">
                    Type your message
                  </span>
                </div>
              )}
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full h-[80px] bg-transparent border-none outline-none resize-none font-inter text-[16px] text-[#1D2026]"
              />
            </div>

            {/* Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between w-full mt-4 gap-4">
              <div className="flex items-center gap-2">
                {/* Toggle */}
                <div
                  onClick={() => setIsPrivate(!isPrivate)}
                  className="w-[42px] h-[24px] rounded-[12px] cursor-pointer relative transition-colors duration-300"
                  style={{
                    background: isPrivate ? "#7591B0" : "#E5E7EB",
                  }}>
                  <div
                    className="absolute top-[2px] w-[20px] h-[20px] bg-white rounded-full transition-all duration-300"
                    style={{
                      left: isPrivate ? "20px" : "2px",
                    }}></div>
                </div>

                {/* Label */}
                <div className="flex items-center gap-2 text-[#273445]">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M8.00008 8.66683C7.82327 8.66683 7.6537 8.73707 7.52868 8.86209C7.40365 8.98712 7.33342 9.15668 7.33342 9.3335V11.3335C7.33342 11.5103 7.40365 11.6799 7.52868 11.8049C7.6537 11.9299 7.82327 12.0002 8.00008 12.0002C8.17689 12.0002 8.34646 11.9299 8.47149 11.8049C8.59651 11.6799 8.66675 11.5103 8.66675 11.3335V9.3335C8.66675 9.15668 8.59651 8.98712 8.47149 8.86209C8.34646 8.73707 8.17689 8.66683 8.00008 8.66683ZM11.3334 6.00016V4.66683C11.3334 3.78277 10.9822 2.93493 10.3571 2.30981C9.73198 1.68469 8.88414 1.3335 8.00008 1.3335C7.11603 1.3335 6.26818 1.68469 5.64306 2.30981C5.01794 2.93493 4.66675 3.78277 4.66675 4.66683V6.00016C4.13632 6.00016 3.62761 6.21088 3.25253 6.58595C2.87746 6.96102 2.66675 7.46973 2.66675 8.00016V12.6668C2.66675 13.1973 2.87746 13.706 3.25253 14.081C3.62761 14.4561 4.13632 14.6668 4.66675 14.6668H11.3334C11.8638 14.6668 12.3726 14.4561 12.7476 14.081C13.1227 13.706 13.3334 13.1973 13.3334 12.6668V8.00016C13.3334 7.46973 13.1227 6.96102 12.7476 6.58595C12.3726 6.21088 11.8638 6.00016 11.3334 6.00016ZM6.00008 4.66683C6.00008 4.1364 6.21079 3.62769 6.58587 3.25262C6.96094 2.87754 7.46965 2.66683 8.00008 2.66683C8.53051 2.66683 9.03922 2.87754 9.4143 3.25262C9.78937 3.62769 10.0001 4.1364 10.0001 4.66683V6.00016H6.00008V4.66683ZM12.0001 12.6668C12.0001 12.8436 11.9298 13.0132 11.8048 13.1382C11.6798 13.2633 11.5102 13.3335 11.3334 13.3335H4.66675C4.48994 13.3335 4.32037 13.2633 4.19534 13.1382C4.07032 13.0132 4.00008 12.8436 4.00008 12.6668V8.00016C4.00008 7.82335 4.07032 7.65378 4.19534 7.52876C4.32037 7.40373 4.48994 7.3335 4.66675 7.3335H11.3334C11.5102 7.3335 11.6798 7.40373 11.8048 7.52876C11.9298 7.65378 12.0001 7.82335 12.0001 8.00016V12.6668Z"
                      fill="#7591B0"
                    />
                  </svg>

                  <span className="font-inter font-semibold text-[18px] text-[#273445]">
                    Mark as Private Note{" "}
                    <span className="opacity-70">(client won’t see this)</span>
                  </span>
                </div>
              </div>

              <button
                className="bg-[#7591B0] text-white w-[90px] h-[38px] rounded-md flex items-center justify-center gap-2 font-inter text-[16px]"
                onClick={handleSendMessage}>
                Send
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M16.7664 9.24253L3.86604 2.01833C3.75751 1.95755 3.63302 1.93135 3.5092 1.94322C3.38539 1.95509 3.26814 2.00447 3.17314 2.08476C3.07814 2.16505 3.0099 2.27243 2.97756 2.39253C2.94522 2.51264 2.9503 2.63976 2.99214 2.7569L5.42543 9.57012C5.47289 9.703 5.47289 9.84822 5.42543 9.9811L2.99214 16.7943C2.9503 16.9115 2.94522 17.0386 2.97756 17.1587C3.0099 17.2788 3.07814 17.3862 3.17314 17.4665C3.26814 17.5467 3.38539 17.5961 3.50921 17.608C3.63302 17.6199 3.75752 17.5937 3.86604 17.5329L16.7664 10.3087C16.8612 10.2556 16.9401 10.1783 16.995 10.0846C17.0499 9.99086 17.0789 9.88421 17.0789 9.77561C17.0789 9.667 17.0499 9.56036 16.995 9.46666C16.9401 9.37296 16.8612 9.2956 16.7664 9.24253Z"
                    fill="white"
                  />
                  <path
                    d="M5.49902 9.77539H10.3868"
                    stroke="#DD1F25"
                    stroke-width="1.22195"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
            </div>
          </section>
        ) : (
          <div className=" h-[400px] w-full mt-6 rounded-[20px] border border-[#D9D9D9] bg-white p-4 sm:p-6 overflow-y-auto max-h-[85vh]">
            {/* Divider */}
            <div className="w-full border-b border-[#D9D9D9] my-6"></div>

            {/* Linked To */}
            <div className="flex flex-wrap items-center gap-3 ">
              <svg
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M18.9749 7.6999C18.9749 8.98324 18.5166 10.0832 17.5999 10.9999L15.5832 12.9249C15.3999 13.1082 15.2166 13.1999 14.9416 13.1999C14.6666 13.1999 14.4832 13.1082 14.2999 12.9249C13.9332 12.5582 13.9332 12.0082 14.2999 11.6416L16.3166 9.6249C16.8666 9.0749 17.1416 8.34157 17.1416 7.60824C17.1416 6.8749 16.8666 6.14157 16.3166 5.59157C15.2166 4.49157 13.3832 4.49157 12.2832 5.59157L10.2666 7.60824C9.8999 7.9749 9.3499 7.9749 8.98324 7.60824C8.70824 7.33324 8.70824 6.69157 8.98324 6.41657L10.9999 4.3999C11.9166 3.48324 13.0166 3.0249 14.2999 3.0249C15.5832 3.0249 16.6832 3.48324 17.5999 4.3999C18.5166 5.31657 18.9749 6.41657 18.9749 7.6999ZM13.0166 15.5832L10.9999 17.5999C10.0832 18.5166 8.98324 18.9749 7.6999 18.9749C6.41657 18.9749 5.31657 18.5166 4.3999 17.5999C3.5749 16.7749 3.0249 15.5832 3.0249 14.2999C3.0249 13.0166 3.48324 11.8249 4.3999 10.9999L6.41657 8.98324C6.78324 8.61657 7.33324 8.61657 7.6999 8.98324C8.06657 9.3499 8.06657 9.8999 7.6999 10.2666L5.68324 12.2832C5.13324 12.8332 4.85824 13.5666 4.85824 14.2999C4.85824 15.0332 5.13324 15.7666 5.68324 16.3166C6.78324 17.4166 8.61657 17.4166 9.71657 16.3166L11.7332 14.2999C12.0999 13.9332 12.6499 13.9332 13.0166 14.2999C13.2916 14.6666 13.2916 15.2166 13.0166 15.5832Z"
                  fill="#7591B0"
                />
                <path
                  d="M13.6582 9.62474L9.71654 13.5664C9.5332 13.7497 9.34987 13.8414 9.07487 13.8414C8.79987 13.8414 8.61654 13.7497 8.4332 13.5664C8.06654 13.1997 8.06654 12.6497 8.4332 12.2831L12.3749 8.34141C12.7415 7.97474 13.2915 7.97474 13.6582 8.34141C14.0249 8.70807 14.0249 9.25807 13.6582 9.62474Z"
                  fill="#7591B0"
                />
                <path
                  opacity="0.1"
                  d="M13.0166 14.2998C13.3832 14.6664 13.3832 15.2164 13.0166 15.5831L10.9999 17.5998C10.0832 18.5164 8.98324 18.9748 7.6999 18.9748C6.41657 18.9748 5.31657 18.5164 4.3999 17.5998L5.68324 16.3164C6.78324 17.4164 8.61657 17.4164 9.71657 16.3164L11.7332 14.2998C12.0082 13.9331 12.6499 13.9331 13.0166 14.2998ZM13.6582 8.34144C14.0249 8.70811 14.0249 9.25811 13.6582 9.62477L9.71657 13.5664C9.53324 13.7498 9.3499 13.8414 9.0749 13.8414C8.7999 13.8414 8.61657 13.7498 8.43324 13.5664L13.6582 8.34144ZM18.9749 7.69977C18.9749 8.98311 18.5166 10.0831 17.5999 10.9998L15.5832 12.9248C15.3999 13.1081 15.2166 13.1998 14.9416 13.1998C14.6666 13.1998 14.4832 13.1081 14.2999 12.9248C13.9332 12.5581 13.9332 12.0081 14.2999 11.6414L16.3166 9.62477C16.8666 9.07477 17.1416 8.34144 17.1416 7.60811C17.1416 6.87477 16.8666 6.14144 16.3166 5.59144L17.5999 4.30811C18.5166 5.31644 18.9749 6.41644 18.9749 7.69977Z"
                  fill="black"
                />
              </svg>

              <span className="font-inter text-[16px] text-[#414F62] font-medium">
                Linked To:
              </span>

              <div className="relative w-full sm:w-[320px]">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="w-full flex items-center justify-between rounded-md border border-[#D9D9D9] px-3 py-2 text-[#414F62] bg-white">
                  {selectedOption}
                  <svg
                    width="16"
                    height="10"
                    viewBox="0 0 16 10"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className={`transition-transform ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}>
                    <path
                      d="M1 1L8 8L15 1"
                      stroke="#414F62"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>

                {dropdownOpen && (
                  <div className="absolute bottom-[40px] left-0 w-full border border-[#D9D9D9] rounded-md overflow-hidden z-10 shadow-lg bg-white">
                    {[
                      { tag: "None", label: "None", value: "None" },
                      {
                        tag: "Entry",
                        label: "Grief Track–Day 4 Reflection",
                        value: "journaling",
                      },
                      {
                        tag: "Goal",
                        label: "Anxiety Management Techniques",
                        value: "goal",
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        onClick={() => {
                          setSelectedOption(
                            item.tag === "None" ? "None" : item.value
                          );
                          setDropdownOpen(false);
                        }}
                        className={`flex items-center gap-2 px-3 py-2 cursor-pointer ${
                          selectedOption === item.label
                            ? "bg-[#7591B0] text-white"
                            : "hover:bg-[#F1F5F9] text-[#273445]"
                        }`}>
                        {item.tag !== "None" && (
                          <span
                            className={`px-2 py-[2px] text-[12px] rounded-[4px] ${
                              item.tag === "Entry"
                                ? "bg-[#EDEFF2] text-[#7591B0]"
                                : "bg-[#7591B0] text-white"
                            }`}>
                            {item.tag}
                          </span>
                        )}
                        <span className="font-inter font-medium text-[14px]">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Message Box */}
            <div className="w-full border border-[#D9D9D9] bg-[#F7F9FC] rounded-[10px] p-4 relative">
              {!message && (
                <div className="absolute left-6 top-1/2 -translate-y-1/2 flex items-center gap-3 text-[#8C94A3] pointer-events-none">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M7.33176 16.4961H3.66591C3.50387 16.4961 3.34846 16.4318 3.23388 16.3172C3.1193 16.2026 3.05493 16.0472 3.05493 15.8852V12.4724C3.05493 12.3922 3.07073 12.3127 3.10144 12.2386C3.13214 12.1645 3.17715 12.0971 3.23388 12.0404L12.3985 2.87573C12.5131 2.76115 12.6685 2.69678 12.8305 2.69678C12.9926 2.69678 13.148 2.76115 13.2626 2.87573L16.6753 6.28851C16.7899 6.40309 16.8543 6.55849 16.8543 6.72053C16.8543 6.88257 16.7899 7.03798 16.6753 7.15256L7.33176 16.4961Z"
                      stroke="#7591B0"
                      stroke-width="1.22195"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M10.3865 4.8877L14.6633 9.16452"
                      stroke="#7591B0"
                      stroke-width="1.22195"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M16.4963 16.4963H7.33171L3.09375 12.2583"
                      stroke="#7591B0"
                      stroke-width="1.22195"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>

                  <span className="font-inter text-[16px]">
                    Type your message
                  </span>
                </div>
              )}
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full h-[80px] bg-transparent border-none outline-none resize-none font-inter text-[16px] text-[#1D2026]"
              />
            </div>

            {/* Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between w-full mt-4 gap-4">
              <div className="flex items-center gap-2">
                {/* Toggle */}
                <div
                  onClick={() => setIsPrivate(!isPrivate)}
                  className="w-[42px] h-[24px] rounded-[12px] cursor-pointer relative transition-colors duration-300"
                  style={{
                    background: isPrivate ? "#7591B0" : "#E5E7EB",
                  }}>
                  <div
                    className="absolute top-[2px] w-[20px] h-[20px] bg-white rounded-full transition-all duration-300"
                    style={{
                      left: isPrivate ? "20px" : "2px",
                    }}></div>
                </div>

                {/* Label */}
                <div className="flex items-center gap-2 text-[#273445]">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M8.00008 8.66683C7.82327 8.66683 7.6537 8.73707 7.52868 8.86209C7.40365 8.98712 7.33342 9.15668 7.33342 9.3335V11.3335C7.33342 11.5103 7.40365 11.6799 7.52868 11.8049C7.6537 11.9299 7.82327 12.0002 8.00008 12.0002C8.17689 12.0002 8.34646 11.9299 8.47149 11.8049C8.59651 11.6799 8.66675 11.5103 8.66675 11.3335V9.3335C8.66675 9.15668 8.59651 8.98712 8.47149 8.86209C8.34646 8.73707 8.17689 8.66683 8.00008 8.66683ZM11.3334 6.00016V4.66683C11.3334 3.78277 10.9822 2.93493 10.3571 2.30981C9.73198 1.68469 8.88414 1.3335 8.00008 1.3335C7.11603 1.3335 6.26818 1.68469 5.64306 2.30981C5.01794 2.93493 4.66675 3.78277 4.66675 4.66683V6.00016C4.13632 6.00016 3.62761 6.21088 3.25253 6.58595C2.87746 6.96102 2.66675 7.46973 2.66675 8.00016V12.6668C2.66675 13.1973 2.87746 13.706 3.25253 14.081C3.62761 14.4561 4.13632 14.6668 4.66675 14.6668H11.3334C11.8638 14.6668 12.3726 14.4561 12.7476 14.081C13.1227 13.706 13.3334 13.1973 13.3334 12.6668V8.00016C13.3334 7.46973 13.1227 6.96102 12.7476 6.58595C12.3726 6.21088 11.8638 6.00016 11.3334 6.00016ZM6.00008 4.66683C6.00008 4.1364 6.21079 3.62769 6.58587 3.25262C6.96094 2.87754 7.46965 2.66683 8.00008 2.66683C8.53051 2.66683 9.03922 2.87754 9.4143 3.25262C9.78937 3.62769 10.0001 4.1364 10.0001 4.66683V6.00016H6.00008V4.66683ZM12.0001 12.6668C12.0001 12.8436 11.9298 13.0132 11.8048 13.1382C11.6798 13.2633 11.5102 13.3335 11.3334 13.3335H4.66675C4.48994 13.3335 4.32037 13.2633 4.19534 13.1382C4.07032 13.0132 4.00008 12.8436 4.00008 12.6668V8.00016C4.00008 7.82335 4.07032 7.65378 4.19534 7.52876C4.32037 7.40373 4.48994 7.3335 4.66675 7.3335H11.3334C11.5102 7.3335 11.6798 7.40373 11.8048 7.52876C11.9298 7.65378 12.0001 7.82335 12.0001 8.00016V12.6668Z"
                      fill="#7591B0"
                    />
                  </svg>

                  <span className="font-inter font-semibold text-[18px] text-[#273445]">
                    Mark as Private Note{" "}
                    <span className="opacity-70">(client won’t see this)</span>
                  </span>
                </div>
              </div>

              <button
                className="bg-[#7591B0] text-white w-[90px] h-[38px] rounded-md flex items-center justify-center gap-2 font-inter text-[16px]"
                onClick={handleSendMessage}>
                Send
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M16.7664 9.24253L3.86604 2.01833C3.75751 1.95755 3.63302 1.93135 3.5092 1.94322C3.38539 1.95509 3.26814 2.00447 3.17314 2.08476C3.07814 2.16505 3.0099 2.27243 2.97756 2.39253C2.94522 2.51264 2.9503 2.63976 2.99214 2.7569L5.42543 9.57012C5.47289 9.703 5.47289 9.84822 5.42543 9.9811L2.99214 16.7943C2.9503 16.9115 2.94522 17.0386 2.97756 17.1587C3.0099 17.2788 3.07814 17.3862 3.17314 17.4665C3.26814 17.5467 3.38539 17.5961 3.50921 17.608C3.63302 17.6199 3.75752 17.5937 3.86604 17.5329L16.7664 10.3087C16.8612 10.2556 16.9401 10.1783 16.995 10.0846C17.0499 9.99086 17.0789 9.88421 17.0789 9.77561C17.0789 9.667 17.0499 9.56036 16.995 9.46666C16.9401 9.37296 16.8612 9.2956 16.7664 9.24253Z"
                    fill="white"
                  />
                  <path
                    d="M5.49902 9.77539H10.3868"
                    stroke="#DD1F25"
                    stroke-width="1.22195"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

// components/layout/Footer.tsx
import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-[#273445] border-t border-gray-400/30 pt-12 pb-6 px-6 text-gray-300">
      <div className="max-w-4/5 mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Left: Logo and description */}
        <div>
          <div className="flex items-center">
            <div className="h-20 w-30 relative">
              <Image
                src="/images/Logo.svg"
                alt="Sprixle Logo"
                fill
                style={{ objectFit: "contain" }}
                priority
              />
            </div>
          </div>
          <p className="text-gray-300 text-base mb-6 max-w-xs">
            Sprixle is your daily safe space for reflection, real progress, and
            authentic support. We’re here to build wellness partnerships that
            grow with you.
          </p>
          <div className="flex gap-6 mb-4">
            <Link href="#" className="underline text-gray-100 hover:text-white">
              Privacy Policy
            </Link>
            <Link href="#" className="underline text-gray-100 hover:text-white">
              Terms of Service
            </Link>
          </div>
        </div>
        {/* Middle: Product */}
        <div>
          <h3 className="text-white font-semibold text-lg mb-4">Product</h3>
          <ul className="space-y-2">
            <li>
              <Link href="#" className="hover:underline text-gray-300">
                Features
              </Link>
            </li>
            <li>
              <Link href="#" className="hover:underline text-gray-300">
                Pricing
              </Link>
            </li>
            <li>
              <Link href="#" className="hover:underline text-gray-300">
                For Individuals
              </Link>
            </li>
            <li>
              <Link href="#" className="hover:underline text-gray-300">
                For Therapists
              </Link>
            </li>
          </ul>
        </div>
        {/* Right: Support */}
        <div>
          <h3 className="text-white font-semibold text-lg mb-4">Support</h3>
          <ul className="space-y-2">
            <li>
              <Link href="#" className="hover:underline text-gray-300">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="#" className="hover:underline text-gray-300">
                Help Center
              </Link>
            </li>
            <li>
              <Link href="#" className="hover:underline text-gray-300">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="#" className="hover:underline text-gray-300">
                Community
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="max-w-4/5 mx-auto flex flex-col md:flex-row justify-between items-center border-t border-gray-400/30 mt-10 pt-6 text-gray-400 text-sm gap-2">
        <span>© 2025 Sprixle. All rights reserved.</span>
        <span>We will never sell your data. Your privacy is our priority.</span>
      </div>
    </footer>
  );
}

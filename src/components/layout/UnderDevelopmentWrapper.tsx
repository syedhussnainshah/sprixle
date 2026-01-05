import React from "react";
import Link from "next/link";

// interface UnderDevelopmentWrapperProps {
//   children: React.ReactNode;
//   pageName?: string;
//   progress?: number;
// }

function UnderDevelopmentPage({
  pageName = "This page",
  progress = 8,
}: {
  pageName?: string;
  progress?: number;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Icon */}
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-orange-100 rounded-full mb-4">
            <span
              className="text-4xl"
              role="img"
              aria-label="Under construction">
              🚧
            </span>
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          Under Development
        </h1>

        {/* Subheading */}
        <p className="text-lg text-gray-600 mb-8 leading-relaxed">
          {pageName} is currently under development. Please check back later for
          exciting new features!
        </p>

        {/* Progress indicator */}
        <div className="mb-8">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-orange-500 h-2 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Development progress"></div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Development Progress: {progress}%
          </p>
        </div>

        {/* Call to Action */}
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
            ← Back to Home
          </Link>

          <div className="text-sm text-gray-500">
            <p>
              Have questions? Contact us at{" "}
              <a
                href="mailto:support@sprixle.com"
                className="text-blue-600 hover:text-blue-800 underline">
                support@sprixle.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UnderDevelopmentPage;

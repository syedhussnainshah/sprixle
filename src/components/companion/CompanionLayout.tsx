import React from "react";

interface CompanionLayoutProps {
  children: React.ReactNode;
}

const CompanionLayout: React.FC<CompanionLayoutProps> = ({ children }) => {
  return <div className="w-full h-full">{children}</div>;
};

export default CompanionLayout;
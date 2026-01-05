import { AuthProvider } from "@/contexts/AuthContext";

export default function TherapistDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthProvider>{children}</AuthProvider>;
}

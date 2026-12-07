import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const metadata: Metadata = {
  title: "JOY Portal",
  robots: {
    index: false,
    follow: false,
  },
};

export default function JoyPortalPage() {
  return <AdminDashboard />;
}

import type { Metadata } from "next";

import { AdminApp } from "@/components/admin/AdminApp";
import { adminConfigured } from "@/lib/server/admin-auth";

export const metadata: Metadata = { title: "Espace vendeur", robots: { index: false, follow: false } };

export default function AdminPage() {
  return <AdminApp configured={adminConfigured()} />;
}

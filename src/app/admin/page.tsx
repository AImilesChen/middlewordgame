import type { Metadata } from "next";
import { AdminCommentsClient } from "@/components/admin/AdminCommentsClient";

export const metadata: Metadata = {
  title: "Admin Console",
  description: "Private moderation console for MiddleWordGame.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <AdminCommentsClient />
    </section>
  );
}

import type { Metadata } from "next";
import { SocialGenerator } from "@/components/social-generator";

export const metadata: Metadata = {
  title: "Generador social",
  robots: { index: false, follow: false },
};

export default function AdminSocialPage() {
  return <SocialGenerator />;
}

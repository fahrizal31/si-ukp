"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDemoSession } from "@/lib/demo-session";

export default function HomeRedirectPage() {
  const router = useRouter();
  const { ready, isLoggedIn, user } = useDemoSession();

  useEffect(() => {
    if (!ready) return;
    if (!isLoggedIn) {
      router.replace("/login");
    } else if (user.must_change_password || !user.is_profile_completed) {
      router.replace("/onboarding");
    } else {
      router.replace("/dashboard");
    }
  }, [ready, isLoggedIn, user.must_change_password, user.is_profile_completed, router]);

  return (
    <div className="min-h-[100dvh] w-full bg-[#f6f6f9] flex items-center justify-center p-6 text-center text-sm text-[#7b7889]">
      Memuat SI-UKP &amp; ASN Document Vault (Mode UI RBAC)...
    </div>
  );
}

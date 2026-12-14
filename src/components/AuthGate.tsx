"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoginScreen } from "@/components/LoginScreen";
import { VisorClient } from "@/components/VisorClient";
import type { SessionUser } from "@/lib/auth";

interface AuthGateProps {
  initialUser: SessionUser | null;
}

export function AuthGate({ initialUser }: AuthGateProps) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(initialUser);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLoginSuccess = (authenticatedUser: SessionUser) => {
    setUser(authenticatedUser);
    router.refresh();
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setIsLoggingOut(false);
      router.refresh();
    }
  };

  if (!user) {
    return <LoginScreen onSuccess={handleLoginSuccess} />;
  }

  return (
    <VisorClient
      user={user}
      onLogout={handleLogout}
      isLoggingOut={isLoggingOut}
    />
  );
}

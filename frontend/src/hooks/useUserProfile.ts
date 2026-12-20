import { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";

const API = `${import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"}/api`;
const STORAGE_PREFIX = "leadgenai_display_name_";

export const formatFallbackName = (user: any): string => {
  if (user?.given_name && !user.given_name.includes("@")) {
    return user.given_name.trim();
  }
  if (user?.name && !user.name.includes("@")) {
    return user.name.trim();
  }
  if (user?.nickname && !user.nickname.includes("@")) {
    const cleaned = user.nickname.replace(/[._-]+/g, " ").trim();
    if (cleaned) return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  if (user?.email) {
    const prefix = user.email.split("@")[0].replace(/[._-]+/g, " ").trim();
    const words = prefix.split(/\s+/).filter(Boolean);
    if (words.length > 0) {
      return words
        .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
    }
  }
  return "there";
};

export const notifyProfileUpdated = (email: string, name: string) => {
  if (!email) return;
  localStorage.setItem(`${STORAGE_PREFIX}${email.toLowerCase()}`, name);
  window.dispatchEvent(new CustomEvent("leadgenai:profile-updated", { detail: { email, name } }));
};

export function useUserProfile() {
  const { user, isAuthenticated } = useAuth0();
  const email = user?.email?.toLowerCase() || "";

  const [savedName, setSavedName] = useState<string>(() => {
    if (!email) return "";
    return localStorage.getItem(`${STORAGE_PREFIX}${email}`) || "";
  });

  useEffect(() => {
    if (!isAuthenticated || !email) return;

    const cached = localStorage.getItem(`${STORAGE_PREFIX}${email}`);
    if (cached) setSavedName(cached);

    let cancelled = false;
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API}/users/${encodeURIComponent(email)}`);
        if (!res.ok) return;
        const data = await res.json();
        const dbName = data?.user?.name;
        if (!cancelled && dbName && !dbName.includes("@")) {
          setSavedName(dbName);
          localStorage.setItem(`${STORAGE_PREFIX}${email}`, dbName);
        }
      } catch {
        // fallback gracefully
      }
    };

    fetchProfile();

    const onUpdate = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.email?.toLowerCase() === email && typeof detail?.name === "string") {
        setSavedName(detail.name);
      }
    };

    window.addEventListener("leadgenai:profile-updated", onUpdate);
    return () => {
      cancelled = true;
      window.removeEventListener("leadgenai:profile-updated", onUpdate);
    };
  }, [isAuthenticated, email]);

  const displayName = savedName.trim() || formatFallbackName(user);
  const firstName = displayName.split(/\s+/)[0] || "there";

  return {
    displayName,
    firstName,
    savedName,
    email,
  };
}

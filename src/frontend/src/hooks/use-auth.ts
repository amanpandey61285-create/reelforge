import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useMemo } from "react";

export function useAuth() {
  const { identity, loginStatus, login, clear } = useInternetIdentity();

  const isAuthenticated = loginStatus === "success" && identity !== null;
  const principal = identity?.getPrincipal();
  const principalText = principal?.toText();

  return useMemo(
    () => ({
      isAuthenticated,
      principal,
      principalText,
      loginStatus,
      login,
      logout: clear,
    }),
    [isAuthenticated, principalText, loginStatus, principal, login, clear],
  );
}

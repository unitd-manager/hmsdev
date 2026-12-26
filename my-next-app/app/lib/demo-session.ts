"use client";

import { useSyncExternalStore } from "react";

export const demoEmail = "staff@clinic.local";
export const demoPassword = "demo1234";
const sessionKey = "clinic-demo-session";

function subscribeToDemoSession(callback: () => void) {
  window.addEventListener("clinic-demo-session-change", callback);
  return () => window.removeEventListener("clinic-demo-session-change", callback);
}

function getDemoSessionSnapshot() {
  return sessionStorage.getItem(sessionKey) === "signed-in";
}

export function updateDemoSession(signedIn: boolean) {
  if (signedIn) sessionStorage.setItem(sessionKey, "signed-in");
  else sessionStorage.removeItem(sessionKey);
  window.dispatchEvent(new Event("clinic-demo-session-change"));
}

export function useDemoSession() {
  return useSyncExternalStore(subscribeToDemoSession, getDemoSessionSnapshot, () => false);
}

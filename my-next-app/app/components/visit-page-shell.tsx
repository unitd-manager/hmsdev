"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { updateDemoSession } from "@/app/lib/demo-session";

export function VisitPageShell({
  children,
  active,
  signedIn,
}: {
  children: ReactNode;
  active: "visits" | "none";
  signedIn: boolean;
}) {
  if (!signedIn) {
    return (
      <main className="standalone-page">
        <div className="access-message">
          <span className="brand-icon standalone-brand-icon">+</span>
          <h1>Sign in to continue</h1>
          <p>Use the demo sign-in to open the patient visit workspace.</p>
          <Link className="primary-button access-button" href="/">Go to sign in</Link>
        </div>
      </main>
    );
  }

  return (
    <div className="standalone-page">
      <header className="standalone-topbar">
        <Link className="brand-lockup standalone-brand" href="/" aria-label="HMS overview">
          <span className="brand-icon">+</span>
          <span>HMS<span className="brand-light"> care</span></span>
        </Link>
        <nav className="standalone-nav" aria-label="Main navigation">
          <Link className={active === "none" ? "selected" : ""} href="/">Overview</Link>
          <Link className={active === "visits" ? "selected" : ""} href="/visits">Patient visits</Link>
        </nav>
        <button className="standalone-signout" onClick={() => updateDemoSession(false)}>Sign out</button>
      </header>
      <main className="standalone-content">{children}</main>
    </div>
  );
}

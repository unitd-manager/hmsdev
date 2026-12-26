"use client";

import { type FormEvent, type ReactNode, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { getVisits, removeVisit } from "@/app/lib/visit-api";
import { demoEmail, demoPassword, updateDemoSession, useDemoSession } from "@/app/lib/demo-session";
import { type Visit } from "@/app/lib/visit-types";

function Icon({
  name,
  size = 20,
}: {
  name: "grid" | "calendar" | "users" | "search" | "plus" | "logout" | "close" | "clock" | "check" | "arrow";
  size?: number;
}) {
  const paths: Record<typeof name, ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
  };

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function displayDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function subscribeToClock(callback: () => void) {
  const interval = window.setInterval(callback, 60_000);
  return () => window.clearInterval(interval);
}

function getTodaySnapshot() {
  return new Date().toLocaleDateString("en-CA");
}

export default function Home() {
  const [email, setEmail] = useState(demoEmail);
  const [password, setPassword] = useState(demoPassword);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All visits");
  const signedIn = useDemoSession();
  const today = useSyncExternalStore(subscribeToClock, getTodaySnapshot, () => "");

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    getVisits()
      .then((records) => {
        if (active) setVisits(records);
      })
      .catch((cause: unknown) => {
        if (active) setMessage(cause instanceof Error ? cause.message : "Could not load visits from MySQL.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [signedIn]);

  const todaysVisits = visits.filter((visit) => visit.visitDate === today).length;
  const waitingVisits = visits.filter((visit) => visit.status === "Waiting").length;
  const completedVisits = visits.filter((visit) => visit.status === "Completed").length;

  const filteredVisits = useMemo(() => {
    const query = search.trim().toLowerCase();
    return visits
      .filter((visit) => statusFilter === "All visits" || visit.status === statusFilter)
      .filter((visit) => {
        if (!query) return true;
        return [visit.patientName, visit.patientId, visit.clinician, visit.reason]
          .some((value) => value.toLowerCase().includes(query));
      })
      .sort((a, b) => `${a.visitDate} ${a.visitTime}`.localeCompare(`${b.visitDate} ${b.visitTime}`));
  }, [search, statusFilter, visits]);

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (email === demoEmail && password === demoPassword) {
      updateDemoSession(true);
      setMessage("");
      setLoading(true);
    } else {
      setMessage(`For this prototype, use ${demoEmail} and ${demoPassword}.`);
    }
  }

  function signOut() {
    updateDemoSession(false);
    setVisits([]);
    setLoading(true);
    setMessage("");
  }

  async function handleDeleteVisit(visit: Visit) {
    if (!window.confirm(`Delete the visit for ${visit.patientName}? This cannot be undone.`)) return;
    try {
      await removeVisit(visit.id);
      setVisits((current) => current.filter((item) => item.id !== visit.id));
      setMessage("Visit deleted from MySQL.");
    } catch (cause: unknown) {
      setMessage(cause instanceof Error ? cause.message : "The visit could not be deleted.");
    }
  }

  if (!signedIn) {
    return (
      <main className="login-page">
        <section className="login-brand-panel">
          <div className="brand-lockup">
            <span className="brand-icon">+</span>
            <span>HMS<span className="brand-light"> care</span></span>
          </div>
          <div className="brand-copy">
            <span className="eyebrow light-eyebrow">CARE, CONNECTED</span>
            <h1>A calmer way<br />to care for people.</h1>
            <p>Keep visits, schedules, and the details that matter together in one simple workspace.</p>
          </div>
          <div className="brand-footer"><span className="online-dot" /> Your local workspace, ready when you are</div>
          <div className="brand-orb brand-orb-one" />
          <div className="brand-orb brand-orb-two" />
        </section>
        <section className="login-form-panel">
          <div className="mobile-brand brand-lockup">
            <span className="brand-icon">+</span>
            <span>HMS<span className="brand-light"> care</span></span>
          </div>
          <div className="login-form-wrap">
            <span className="eyebrow">STAFF WORKSPACE</span>
            <h2>Welcome back</h2>
            <p className="login-subtitle">Sign in to manage your patient visits.</p>
            <form className="login-form" onSubmit={signIn}>
              <label htmlFor="email">Email address</label>
              <input id="email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
              <label htmlFor="password">Password</label>
              <input id="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
              {message && <p className="form-message" role="alert">{message}</p>}
              <button className="primary-button login-button" type="submit">Sign in <Icon name="arrow" size={17} /></button>
            </form>
            <div className="demo-note">
              <span className="demo-note-icon">i</span>
              <p><strong>Prototype demo</strong><br />Use <code>{demoEmail}</code> and <code>{demoPassword}</code>. This demo sign-in is not real authentication.</p>
            </div>
            <p className="local-note">Visit records are stored in the local MySQL database.</p>
          </div>
          <span className="login-copyright">HMS · LOCAL DEMO</span>
        </section>
      </main>
    );
  }

  return (
    <main className="workspace">
      <aside className="sidebar">
        <Link className="brand-lockup sidebar-brand" href="/" aria-label="HMS home">
          <span className="brand-icon">+</span>
          <span>HMS<span className="brand-light"> care</span></span>
        </Link>
        <span className="nav-caption">WORKSPACE</span>
        <nav className="side-nav" aria-label="Main navigation">
          <Link className="nav-link active" href="/"><Icon name="grid" /> Overview</Link>
          <Link className="nav-link" href="/visits"><Icon name="calendar" /> Patient visits <span className="nav-count">{visits.length}</span></Link>
        </nav>
        <div className="sidebar-bottom">
          <div className="storage-card"><span className="storage-icon"><Icon name="check" size={16} /></span><div><strong>Stored on this device</strong><small>Local MySQL database</small></div></div>
          <button className="profile-button" onClick={signOut}>
            <span className="profile-avatar">SC</span>
            <span className="profile-copy"><strong>Clinic staff</strong><small>{demoEmail}</small></span>
            <span className="profile-logout"><Icon name="logout" size={18} /></span>
          </button>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>Patient visits</strong></div>
          <div className="topbar-right"><span className="today-label">{today && new Date(`${today}T12:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</span><span className="topbar-avatar">SC</span></div>
        </header>

        <div className="content" id="overview">
          <div className="page-heading">
            <div><span className="eyebrow">YOUR CLINIC, AT A GLANCE</span><h1>Good morning<span className="heading-period">.</span></h1><p>Here’s what’s happening with your patient visits.</p></div>
            <Link className="primary-button new-visit-button" href="/visits/new"><Icon name="plus" size={18} /> New patient visit</Link>
          </div>

          <div className="stats-grid">
            <article className="stat-card"><div className="stat-top"><span>Today’s visits</span><span className="stat-icon mint"><Icon name="calendar" size={18} /></span></div><div className="stat-value">{todaysVisits}<span className="stat-unit"> visits</span></div><div className="stat-foot">Scheduled for today</div></article>
            <article className="stat-card"><div className="stat-top"><span>Waiting now</span><span className="stat-icon amber"><Icon name="clock" size={18} /></span></div><div className="stat-value">{waitingVisits}<span className="stat-unit"> patients</span></div><div className="stat-foot">Ready to be seen</div></article>
            <article className="stat-card"><div className="stat-top"><span>Completed</span><span className="stat-icon blue"><Icon name="check" size={18} /></span></div><div className="stat-value">{completedVisits}<span className="stat-unit"> visits</span></div><div className="stat-foot">Visits marked complete</div></article>
            <article className="stat-card"><div className="stat-top"><span>All visits</span><span className="stat-icon violet"><Icon name="users" size={18} /></span></div><div className="stat-value">{visits.length}<span className="stat-unit"> total</span></div><div className="stat-foot">In your MySQL database</div></article>
          </div>

          <section className="visits-panel" id="visits">
            <div className="panel-heading"><div><h2>Patient visits</h2><p>Manage appointments stored in your local MySQL database.</p></div><span className="record-count">{visits.length} {visits.length === 1 ? "record" : "records"}</span></div>
            <div className="table-toolbar">
              <label className="search-box"><Icon name="search" size={18} /><input type="search" placeholder="Search patients, ID, clinician…" value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search patient visits" /></label>
              <label className="filter-wrap"><span className="sr-only">Filter by visit status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All visits</option><option>Scheduled</option><option>Waiting</option><option>In progress</option><option>Completed</option><option>Cancelled</option></select></label>
            </div>
            {message && <div className="toast-message" role="status"><span>{message}</span><button aria-label="Dismiss message" onClick={() => setMessage("")}><Icon name="close" size={16} /></button></div>}
            <div className="visits-table-wrap">
              <table className="visits-table">
                <thead><tr><th>Patient</th><th>Visit date &amp; time</th><th>Clinician</th><th>Visit type</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {filteredVisits.map((visit) => (
                    <tr key={visit.id}>
                      <td><div className="patient-cell"><span className="patient-avatar">{initials(visit.patientName)}</span><span className="patient-details"><strong>{visit.patientName}</strong><small>{visit.patientId}</small></span></div></td>
                      <td><span className="date-primary">{displayDate(visit.visitDate)}</span><span className="date-secondary">{visit.visitTime}</span></td>
                      <td><span className="clinician-name">{visit.clinician}</span></td>
                      <td><span className="type-label">{visit.visitType}</span></td>
                      <td><span className={`status-pill status-${visit.status.toLowerCase().replaceAll(" ", "-")}`}><span className="status-dot" />{visit.status}</span></td>
                      <td><div className="row-actions"><Link href={`/visits/${visit.id}/edit`} aria-label={`Edit visit for ${visit.patientName}`}>Edit</Link><button className="delete-action" onClick={() => handleDeleteVisit(visit)} aria-label={`Delete visit for ${visit.patientName}`}>Delete</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {loading ? <div className="empty-state"><span className="loading-mark">+</span><strong>Opening MySQL database…</strong></div> : filteredVisits.length === 0 ? (
                <div className="empty-state"><span className="empty-icon"><Icon name={search || statusFilter !== "All visits" ? "search" : "calendar"} size={22} /></span><strong>{visits.length ? "No visits match your search" : "Your visit list starts here"}</strong><p>{visits.length ? "Try another search or change the status filter." : "Add a patient visit to start organizing your clinic schedule."}</p>{!visits.length && <Link className="secondary-button" href="/visits/new"><Icon name="plus" size={17} /> Create first visit</Link>}</div>
              ) : null}
            </div>
            <div className="table-footer"><span>Showing {filteredVisits.length} of {visits.length} visits</span><span className="local-footer"><span className="online-dot" /> Saved to MySQL</span></div>
          </section>
          <p className="privacy-disclaimer">Demo only: local MySQL data is not encrypted or backed up. Do not enter real patient information.</p>
        </div>
      </section>

    </main>
  );
}

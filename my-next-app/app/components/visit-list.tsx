"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { VisitPageShell } from "@/app/components/visit-page-shell";
import { useDemoSession } from "@/app/lib/demo-session";
import { getVisits, removeVisit } from "@/app/lib/visit-api";
import { type Visit, visitStatuses } from "@/app/lib/visit-types";

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function ListContent() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All visits");
  const [message, setMessage] = useState("");

  useEffect(() => {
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
  }, []);

  const filteredVisits = useMemo(() => {
    const query = search.trim().toLowerCase();
    return visits
      .filter((visit) => statusFilter === "All visits" || visit.status === statusFilter)
      .filter((visit) => !query || [visit.patientName, visit.patientId, visit.clinician, visit.reason]
        .some((value) => value.toLowerCase().includes(query)));
  }, [search, statusFilter, visits]);

  async function deleteRecord(visit: Visit) {
    if (!window.confirm(`Delete the visit for ${visit.patientName}? This cannot be undone.`)) return;
    try {
      await removeVisit(visit.id);
      setVisits((current) => current.filter((record) => record.id !== visit.id));
      setMessage("Visit deleted from MySQL.");
    } catch (cause: unknown) {
      setMessage(cause instanceof Error ? cause.message : "Could not delete the visit.");
    }
  }

  return (
    <>
      <div className="standalone-heading">
        <div><span className="eyebrow">CLINIC SCHEDULE</span><h1>Patient visits</h1><p>Create and manage appointments stored in your local MySQL database.</p></div>
        <Link className="primary-button new-visit-button" href="/visits/new">＋ New patient visit</Link>
      </div>
      <section className="visits-panel standalone-visits-panel">
        <div className="panel-heading"><div><h2>All visits</h2><p>{visits.length} {visits.length === 1 ? "record" : "records"} in MySQL</p></div></div>
        <div className="table-toolbar">
          <label className="search-box"><span className="sr-only">Search icon</span><input type="search" placeholder="Search patients, ID, clinician…" value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search patient visits" /></label>
          <label className="filter-wrap"><span className="sr-only">Filter by visit status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All visits</option>{visitStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
        </div>
        {message && <div className="toast-message" role="status"><span>{message}</span><button aria-label="Dismiss message" onClick={() => setMessage("")}>×</button></div>}
        <div className="visits-table-wrap">
          <table className="visits-table">
            <thead><tr><th>Patient</th><th>Visit date &amp; time</th><th>Clinician</th><th>Visit type</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>{filteredVisits.map((visit) => (
              <tr key={visit.id}>
                <td><div className="patient-cell"><span className="patient-avatar">{initials(visit.patientName)}</span><span className="patient-details"><strong>{visit.patientName}</strong><small>{visit.patientId}</small></span></div></td>
                <td><span className="date-primary">{formatDate(visit.visitDate)}</span><span className="date-secondary">{visit.visitTime}</span></td>
                <td><span className="clinician-name">{visit.clinician}</span></td>
                <td><span className="type-label">{visit.visitType}</span></td>
                <td><span className={`status-pill status-${visit.status.toLowerCase().replaceAll(" ", "-")}`}><span className="status-dot" />{visit.status}</span></td>
                <td><div className="row-actions"><Link href={`/visits/${visit.id}/edit`} aria-label={`Edit visit for ${visit.patientName}`}>Edit</Link><button className="delete-action" onClick={() => deleteRecord(visit)} aria-label={`Delete visit for ${visit.patientName}`}>Delete</button></div></td>
              </tr>
            ))}</tbody>
          </table>
          {loading ? <div className="empty-state"><strong>Loading visits from MySQL…</strong></div> : filteredVisits.length === 0 ? (
            <div className="empty-state"><span className="empty-icon">✳</span><strong>{visits.length ? "No visits match your search" : "No patient visits yet"}</strong><p>{visits.length ? "Change your search or status filter." : "Create a visit to add the first record to MySQL."}</p>{!visits.length && <Link className="secondary-button" href="/visits/new">＋ Create first visit</Link>}</div>
          ) : null}
        </div>
        <div className="table-footer"><span>Showing {filteredVisits.length} of {visits.length} visits</span><span>MySQL · northstar_care</span></div>
      </section>
      <p className="privacy-disclaimer">Demo only: local MySQL data is not encrypted or backed up. Do not enter real patient information.</p>
    </>
  );
}

export function VisitListPage() {
  const signedIn = useDemoSession();
  if (!signedIn) return <VisitPageShell active="visits" signedIn={false}>{null}</VisitPageShell>;
  return <VisitPageShell active="visits" signedIn><ListContent /></VisitPageShell>;
}

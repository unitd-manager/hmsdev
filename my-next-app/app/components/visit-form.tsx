"use client";

import { type FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { VisitPageShell } from "@/app/components/visit-page-shell";
import { useDemoSession } from "@/app/lib/demo-session";
import { createVisit, getVisit, updateVisit } from "@/app/lib/visit-api";
import { type VisitInput, type VisitStatus } from "@/app/lib/visit-types";
 
const emptyVisit: VisitInput = {
  patientName: "",
  patientId: "",
  phone: "",
  clinician: "",
  visitDate: "",
  visitTime: "09:00",
  visitType: "Consultation",
  status: "Scheduled",
  reason: "",
};

function subscribeToClock(callback: () => void) {
  const interval = window.setInterval(callback, 60_000);
  return () => window.clearInterval(interval);
}

function getTodaySnapshot() {
  return new Date().toLocaleDateString("en-CA");
}

function FormContent({ visitId }: { visitId?: string }) {
  const router = useRouter();
  const today = useSyncExternalStore(subscribeToClock, getTodaySnapshot, () => "");
  const [form, setForm] = useState<VisitInput>(emptyVisit);
  const [loading, setLoading] = useState(Boolean(visitId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!visitId) return;
    let active = true;
    getVisit(visitId)
      .then((visit) => {
        if (active) {
          setForm({
            patientName: visit.patientName,
            patientId: visit.patientId,
            phone: visit.phone,
            clinician: visit.clinician,
            visitDate: visit.visitDate,
            visitTime: visit.visitTime,
            visitType: visit.visitType,
            status: visit.status,
            reason: visit.reason,
          });
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load this visit.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [visitId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = { ...form, visitDate: form.visitDate || today };
      if (visitId) await updateVisit(visitId, payload);
      else await createVisit(payload);
      router.push("/visits");
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Could not save this visit.");
      setSaving(false);
    }
  }

  return (
    <>
      <div className="standalone-heading">
        <div>
          <span className="eyebrow">{visitId ? "UPDATE YOUR RECORD" : "ADD TO YOUR SCHEDULE"}</span>
          <h1>{visitId ? "Edit patient visit" : "New patient visit"}</h1>
          <p>Enter the appointment and patient details below.</p>
        </div>
        <Link className="secondary-button" href="/visits">Back to patient visits</Link>
      </div>
      {loading ? (
        <section className="standalone-card form-loading">Loading visit from MySQL…</section>
      ) : (
        <section className="standalone-card">
          {error && <p className="standalone-error" role="alert">{error}</p>}
          <form onSubmit={submit}>
            <div className="form-grid">
              <label className="field full-field">Patient name<input autoFocus value={form.patientName} onChange={(event) => setForm({ ...form, patientName: event.target.value })} placeholder="e.g. Alex Morgan" required /></label>
              <label className="field">Patient ID<input value={form.patientId} onChange={(event) => setForm({ ...form, patientId: event.target.value })} placeholder="e.g. PT-1042" required /></label>
              <label className="field">Phone number<input type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="(555) 000-0000" /></label>
              <label className="field">Visit date<input type="date" value={form.visitDate || today} onChange={(event) => setForm({ ...form, visitDate: event.target.value })} required /></label>
              <label className="field">Visit time<input type="time" value={form.visitTime} onChange={(event) => setForm({ ...form, visitTime: event.target.value })} required /></label>
              <label className="field">Clinician<input value={form.clinician} onChange={(event) => setForm({ ...form, clinician: event.target.value })} placeholder="e.g. Dr. Taylor" required /></label>
              <label className="field">Visit type<select value={form.visitType} onChange={(event) => setForm({ ...form, visitType: event.target.value })}><option>Consultation</option><option>Follow-up</option><option>Check-up</option><option>Telehealth</option><option>Procedure</option><option>Other</option></select></label>
              <label className="field">Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as VisitStatus })}><option>Scheduled</option><option>Waiting</option><option>In progress</option><option>Completed</option><option>Cancelled</option></select></label>
              <label className="field full-field">Visit reason<textarea rows={3} value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} placeholder="Brief reason for the visit" /></label>
            </div>
            <p className="modal-local-note">Saved to the local MySQL database. Do not enter real patient information in this demo.</p>
            <div className="modal-actions"><Link className="secondary-button" href="/visits">Cancel</Link><button className="primary-button" type="submit" disabled={saving}>{saving ? "Saving…" : visitId ? "Save changes" : "Create visit"}</button></div>
          </form>
        </section>
      )}
    </>
  );
}

export function VisitFormPage({ visitId }: { visitId?: string }) {
  const signedIn = useDemoSession();
  if (!signedIn) return <VisitPageShell active="visits" signedIn={false}>{null}</VisitPageShell>;
  return <VisitPageShell active="visits" signedIn><FormContent visitId={visitId} /></VisitPageShell>;
}

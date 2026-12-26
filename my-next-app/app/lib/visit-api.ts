import type { Visit, VisitInput } from "./visit-types";

async function parseResponse<T>(response: Response): Promise<T> {
  const body: unknown = await response.json();
  if (!response.ok) {
    const message = body !== null
      && typeof body === "object"
      && "error" in body
      && typeof body.error === "string"
      ? body.error
      : "The request could not be completed.";
    throw new Error(message);
  }
  return body as T;
}

export async function getVisits(): Promise<Visit[]> {
  const response = await fetch("/api/visits", { cache: "no-store" });
  return parseResponse<Visit[]>(response);
}

export async function getVisit(id: string): Promise<Visit> {
  const response = await fetch(`/api/visits/${encodeURIComponent(id)}`, { cache: "no-store" });
  return parseResponse<Visit>(response);
}

export async function createVisit(input: VisitInput): Promise<Visit> {
  const response = await fetch("/api/visits", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseResponse<Visit>(response);
}

export async function updateVisit(id: string, input: VisitInput): Promise<Visit> {
  const response = await fetch(`/api/visits/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseResponse<Visit>(response);
}

export async function removeVisit(id: string): Promise<void> {
  const response = await fetch(`/api/visits/${encodeURIComponent(id)}`, { method: "DELETE" });
  await parseResponse<{ success: true }>(response);
}

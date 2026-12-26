export const visitStatuses = [
  "Scheduled",
  "Waiting",
  "In progress",
  "Completed",
  "Cancelled",
] as const;

export type VisitStatus = (typeof visitStatuses)[number];

export type VisitInput = {
  patientName: string;
  patientId: string;
  phone: string;
  clinician: string;
  visitDate: string;
  visitTime: string;
  visitType: string;
  status: VisitStatus;
  reason: string;
};

export type Visit = VisitInput & {
  id: string;
  createdAt: string;
  updatedAt: string;
};

export function parseVisitInput(value: unknown): VisitInput | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const fields = [
    "patientName",
    "patientId",
    "phone",
    "clinician",
    "visitDate",
    "visitTime",
    "visitType",
    "status",
    "reason",
  ] as const;
  if (fields.some((field) => typeof record[field] !== "string")) return null;

  const input = {
    patientName: (record.patientName as string).trim(),
    patientId: (record.patientId as string).trim(),
    phone: (record.phone as string).trim(),
    clinician: (record.clinician as string).trim(),
    visitDate: record.visitDate as string,
    visitTime: record.visitTime as string,
    visitType: (record.visitType as string).trim(),
    status: record.status as string,
    reason: (record.reason as string).trim(),
  };
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(input.visitDate)
    && !Number.isNaN(Date.parse(`${input.visitDate}T00:00:00Z`))
    && new Date(`${input.visitDate}T00:00:00Z`).toISOString().slice(0, 10) === input.visitDate;
  const validTime = /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(input.visitTime);

  if (
    !input.patientName
    || input.patientName.length > 150
    || !input.patientId
    || input.patientId.length > 64
    || input.phone.length > 40
    || !input.clinician
    || input.clinician.length > 150
    || !validDate
    || !validTime
    || !input.visitType
    || input.visitType.length > 60
    || !visitStatuses.includes(input.status as VisitStatus)
    || input.reason.length > 2000
  ) {
    return null;
  }

  return { ...input, status: input.status as VisitStatus };
}

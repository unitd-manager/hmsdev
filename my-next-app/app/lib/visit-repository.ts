import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { getDatabase } from "./mysql";
import type { Visit, VisitInput } from "./visit-types";

interface VisitRow extends RowDataPacket {
  id: string | number;
  patient_name: string;
  patient_id: string;
  phone: string | null;
  clinician: string;
  visit_date: string;
  visit_time: string;
  visit_type: string;
  status: Visit["status"];
  reason: string;
  created_at: string;
  updated_at: string;
}

function toVisit(row: VisitRow): Visit {
  return {
    id: String(row.id),
    patientName: row.patient_name,
    patientId: row.patient_id,
    phone: row.phone ?? "",
    clinician: row.clinician,
    visitDate: row.visit_date,
    visitTime: row.visit_time.slice(0, 5),
    visitType: row.visit_type,
    status: row.status,
    reason: row.reason,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const columns = `
  id, patient_name, patient_id, phone, clinician,
  visit_date, visit_time, visit_type, status, reason,
  created_at, updated_at
`;

export async function listVisits(): Promise<Visit[]> {
  const database = await getDatabase();
  const [rows] = await database.execute<VisitRow[]>(
    `SELECT ${columns} FROM patient_visits ORDER BY visit_date, visit_time, id`,
  );
  return rows.map(toVisit);
}

export async function findVisit(id: string): Promise<Visit | null> {
  const database = await getDatabase();
  const [rows] = await database.execute<VisitRow[]>(
    `SELECT ${columns} FROM patient_visits WHERE id = ? LIMIT 1`,
    [id],
  );
  return rows[0] ? toVisit(rows[0]) : null;
}

export async function insertVisit(input: VisitInput): Promise<Visit> {
  const database = await getDatabase();
  const [result] = await database.execute<ResultSetHeader>(
    `INSERT INTO patient_visits
      (patient_name, patient_id, phone, clinician, visit_date, visit_time, visit_type, status, reason)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.patientName,
      input.patientId,
      input.phone || null,
      input.clinician,
      input.visitDate,
      input.visitTime,
      input.visitType,
      input.status,
      input.reason,
    ],
  );
  const created = await findVisit(String(result.insertId));
  if (!created) throw new Error("The new visit was not found after inserting it.");
  return created;
}

export async function updateVisitRecord(id: string, input: VisitInput): Promise<Visit | null> {
  const database = await getDatabase();
  const existing = await findVisit(id);
  if (!existing) return null;

  await database.execute(
    `UPDATE patient_visits
     SET patient_name = ?, patient_id = ?, phone = ?, clinician = ?,
         visit_date = ?, visit_time = ?, visit_type = ?, status = ?, reason = ?
     WHERE id = ?`,
    [
      input.patientName,
      input.patientId,
      input.phone || null,
      input.clinician,
      input.visitDate,
      input.visitTime,
      input.visitType,
      input.status,
      input.reason,
      id,
    ],
  );
  return findVisit(id);
}

export async function deleteVisitRecord(id: string): Promise<boolean> {
  const database = await getDatabase();
  const [result] = await database.execute<ResultSetHeader>(
    "DELETE FROM patient_visits WHERE id = ?",
    [id],
  );
  return result.affectedRows > 0;
}

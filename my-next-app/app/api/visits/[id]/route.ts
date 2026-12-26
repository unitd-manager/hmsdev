import { deleteVisitRecord, findVisit, updateVisitRecord } from "@/app/lib/visit-repository";
import { parseVisitInput } from "@/app/lib/visit-types";

type VisitRouteContext = { params: Promise<{ id: string }> };

function isValidId(id: string) {
  return /^[1-9]\d{0,19}$/.test(id);
}

export async function GET(_request: Request, { params }: VisitRouteContext) {
  const { id } = await params;
  if (!isValidId(id)) return Response.json({ error: "Invalid visit ID." }, { status: 400 });

  try {
    const visit = await findVisit(id);
    return visit
      ? Response.json(visit)
      : Response.json({ error: "Visit not found." }, { status: 404 });
  } catch (error) {
    console.error("Could not load a patient visit from MySQL.", error);
    return Response.json({ error: "Could not load this visit from the local MySQL database." }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: VisitRouteContext) {
  const { id } = await params;
  if (!isValidId(id)) return Response.json({ error: "Invalid visit ID." }, { status: 400 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "The request body must be valid JSON." }, { status: 400 });
  }

  const input = parseVisitInput(body);
  if (!input) {
    return Response.json({ error: "Enter valid patient and visit details, then try again." }, { status: 400 });
  }

  try {
    const visit = await updateVisitRecord(id, input);
    return visit
      ? Response.json(visit)
      : Response.json({ error: "Visit not found." }, { status: 404 });
  } catch (error) {
    console.error("Could not update patient visit in MySQL.", error);
    return Response.json({ error: "Could not update this visit in the local MySQL database." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: VisitRouteContext) {
  const { id } = await params;
  if (!isValidId(id)) return Response.json({ error: "Invalid visit ID." }, { status: 400 });

  try {
    const deleted = await deleteVisitRecord(id);
    return deleted
      ? Response.json({ success: true })
      : Response.json({ error: "Visit not found." }, { status: 404 });
  } catch (error) {
    console.error("Could not delete patient visit from MySQL.", error);
    return Response.json({ error: "Could not delete this visit from the local MySQL database." }, { status: 500 });
  }
}

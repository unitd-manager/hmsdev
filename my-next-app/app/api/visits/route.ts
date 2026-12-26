import { insertVisit, listVisits } from "@/app/lib/visit-repository";
import { parseVisitInput } from "@/app/lib/visit-types";

export async function GET() {
  try {
    return Response.json(await listVisits());
  } catch (error) {
    console.error("Could not load patient visits from MySQL.", error);
    return Response.json(
      { error: "Could not load visits. Check the local MySQL service and database settings." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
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
    return Response.json(await insertVisit(input), { status: 201 });
  } catch (error) {
    console.error("Could not insert patient visit into MySQL.", error);
    return Response.json({ error: "Could not save this visit to the local MySQL database." }, { status: 500 });
  }
}

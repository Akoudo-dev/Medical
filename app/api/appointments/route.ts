import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createAppointment, listAppointmentsForUser } from "@/lib/repository";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const appointments = listAppointmentsForUser(session.user.id);
  return NextResponse.json({ appointments });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const doctorName = body?.doctorName as string | undefined;
  const specialty = body?.specialty as string | undefined;
  const date = body?.date as string | undefined;
  const doctorId = body?.doctorId as string | undefined;

  if (!doctorName || !specialty || !date) {
    return NextResponse.json(
      { error: "Médecin, spécialité et date sont requis." },
      { status: 400 },
    );
  }

  const appointment = createAppointment({
    userId: session.user.id,
    patientName: session.user.name ?? session.user.email ?? "Patient",
    patientEmail: session.user.email ?? "",
    doctorId,
    doctorName,
    specialty,
    date,
  });

  return NextResponse.json({ appointment });
}

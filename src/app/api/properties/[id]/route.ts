import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/session";

const updateSchema = z.object({
  notes: z.string().optional(),
  status: z.enum(["draft", "published"]).optional(),
  bbrData: z.unknown().optional(),
  oisData: z.unknown().optional(),
  tinglysningData: z.unknown().optional(),
});

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Ikke autoriseret" }, { status: 401 });

  const { id } = await params;
  const property = await db.property.findFirst({
    where: { id, userId: user.id },
    include: { documents: true, user: { select: { name: true, email: true, phone: true, agency: true } } },
  });

  if (!property) return NextResponse.json({ error: "Ikke fundet" }, { status: 404 });
  return NextResponse.json({ property });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Ikke autoriseret" }, { status: 401 });

  const { id } = await params;
  const property = await db.property.findFirst({ where: { id, userId: user.id } });
  if (!property) return NextResponse.json({ error: "Ikke fundet" }, { status: 404 });

  try {
    const body = await req.json();
    const data = updateSchema.parse(body);

    const updated = await db.property.update({
      where: { id },
      data: {
        ...("notes" in data ? { notes: data.notes } : {}),
        ...("status" in data ? { status: data.status } : {}),
        ...(data.bbrData !== undefined ? { bbrData: JSON.stringify(data.bbrData) } : {}),
        ...(data.oisData !== undefined ? { oisData: JSON.stringify(data.oisData) } : {}),
        ...(data.tinglysningData !== undefined ? { tinglysningData: JSON.stringify(data.tinglysningData) } : {}),
      },
      include: { documents: true },
    });

    return NextResponse.json({ property: updated });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Ugyldigt input" }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Intern fejl" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Ikke autoriseret" }, { status: 401 });

  const { id } = await params;
  const property = await db.property.findFirst({ where: { id, userId: user.id } });
  if (!property) return NextResponse.json({ error: "Ikke fundet" }, { status: 404 });

  await db.property.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/session";

const createSchema = z.object({
  address: z.string().min(1),
  streetName: z.string(),
  houseNumber: z.string(),
  zipCode: z.string(),
  city: z.string(),
  municipality: z.string().optional(),
  dawaId: z.string().optional(),
  bbrData: z.unknown().optional(),
  oisData: z.unknown().optional(),
  tinglysningData: z.unknown().optional(),
});

export async function GET() {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Ikke autoriseret" }, { status: 401 });

  const properties = await db.property.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { documents: true },
  });

  return NextResponse.json({ properties });
}

export async function POST(req: Request) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Ikke autoriseret" }, { status: 401 });

  try {
    const body = await req.json();
    const data = createSchema.parse(body);

    const property = await db.property.create({
      data: {
        ...data,
        municipality: data.municipality ?? null,
        dawaId: data.dawaId ?? null,
        bbrData: data.bbrData ? JSON.stringify(data.bbrData) : null,
        oisData: data.oisData ? JSON.stringify(data.oisData) : null,
        tinglysningData: data.tinglysningData ? JSON.stringify(data.tinglysningData) : null,
        userId: user.id,
      },
    });

    return NextResponse.json({ property }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Ugyldigt input" }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Intern fejl" }, { status: 500 });
  }
}

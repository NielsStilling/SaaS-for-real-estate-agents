import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/session";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Ikke autoriseret" }, { status: 401 });

  const { id } = await params;
  const property = await db.property.findFirst({ where: { id, userId: user.id } });
  if (!property) return NextResponse.json({ error: "Ikke fundet" }, { status: 404 });

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const name = formData.get("name") as string | null;

    if (!file) return NextResponse.json({ error: "Ingen fil vedhæftet" }, { status: 400 });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), "public", "uploads", id);
    await mkdir(uploadDir, { recursive: true });

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = path.join(uploadDir, safeName);
    await writeFile(filePath, buffer);

    const ext = safeName.split(".").pop()?.toLowerCase() ?? "";
    const type = ["jpg", "jpeg", "png", "gif", "webp"].includes(ext)
      ? "image"
      : ext === "pdf"
      ? "pdf"
      : "other";

    const document = await db.document.create({
      data: {
        name: name || file.name,
        type,
        mimeType: file.type,
        source: "manual",
        filePath: `/uploads/${id}/${safeName}`,
        sizeBytes: file.size,
        propertyId: id,
      },
    });

    return NextResponse.json({ document }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Intern fejl" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Ikke autoriseret" }, { status: 401 });

  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const docId = searchParams.get("docId");
  if (!docId) return NextResponse.json({ error: "Mangler docId" }, { status: 400 });

  const doc = await db.document.findFirst({
    where: { id: docId, propertyId: id, property: { userId: user.id } },
  });
  if (!doc) return NextResponse.json({ error: "Ikke fundet" }, { status: 404 });

  await db.document.delete({ where: { id: docId } });
  return NextResponse.json({ ok: true });
}

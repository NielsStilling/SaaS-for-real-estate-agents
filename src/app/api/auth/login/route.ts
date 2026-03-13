import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = schema.parse(body);

    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: "Forkert e-mail eller adgangskode" }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return NextResponse.json({ error: "Forkert e-mail eller adgangskode" }, { status: 401 });
    }

    const session = await getSession();
    session.user = { id: user.id, email: user.email, name: user.name };
    await session.save();

    return NextResponse.json({ ok: true, user: { id: user.id, email: user.email, name: user.name } });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Ugyldigt input" }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Intern fejl" }, { status: 500 });
  }
}

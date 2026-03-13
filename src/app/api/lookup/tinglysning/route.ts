import { NextResponse } from "next/server";
import { fetchTinglysningData } from "@/lib/api/tinglysning";
import { getAuthUser } from "@/lib/session";

export async function GET(req: Request) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Ikke autoriseret" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const bfeNummer = searchParams.get("bfeNummer");

  try {
    const data = await fetchTinglysningData(bfeNummer);
    return NextResponse.json({ data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Tinglysning-hentning mislykkedes" }, { status: 500 });
  }
}

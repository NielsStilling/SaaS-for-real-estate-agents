import { NextResponse } from "next/server";
import { fetchOisData } from "@/lib/api/ois";
import { getAuthUser } from "@/lib/session";

export async function GET(req: Request) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Ikke autoriseret" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const dawaId = searchParams.get("dawaId") ?? "";

  try {
    const data = await fetchOisData(dawaId);
    return NextResponse.json({ data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "OIS-hentning mislykkedes" }, { status: 500 });
  }
}

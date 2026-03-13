import { NextResponse } from "next/server";
import { fetchBbrData } from "@/lib/api/bbr";
import { getAuthUser } from "@/lib/session";

export async function GET(req: Request) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Ikke autoriseret" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const dawaId = searchParams.get("dawaId") ?? "";
  const address = searchParams.get("address") ?? "";

  try {
    const data = await fetchBbrData(dawaId, address);
    return NextResponse.json({ data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "BBR-hentning mislykkedes" }, { status: 500 });
  }
}

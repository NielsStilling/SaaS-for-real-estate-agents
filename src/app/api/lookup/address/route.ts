import { NextResponse } from "next/server";
import { searchAddresses } from "@/lib/api/dawa";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";
  try {
    const results = await searchAddresses(q);
    return NextResponse.json({ results });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Adresseopslagsfejl" }, { status: 500 });
  }
}

/**
 * OIS – Offentlig InformationsServer / Ejendomsoplysninger
 *
 * Real API: https://services.datafordeler.dk/DAR/ and /Ejendomsoplysninger/
 * Requires: DATAFORDELER_USERNAME + DATAFORDELER_PASSWORD
 * Register at: https://datafordeler.dk/
 *
 * Falls back to demo data when credentials are absent.
 */

export interface OisPropertyData {
  ejendomsId: string | null;
  bfeNummer: string | null;
  matrikelnummer: string | null;
  ejerlavNavn: string | null;

  // Areas
  grundAreal: number | null;             // Ground area m²

  // Valuation
  ejendomsvaerdi: number | null;         // Property value (DKK)
  ejendomsvaerdiAar: number | null;
  grundvaerdi: number | null;            // Land value (DKK)
  grundvaerdiAar: number | null;

  // Owner (public info only)
  ejerskabStartDato: string | null;

  fetchedAt: string;
  source: "live" | "demo";
}

function demoData(): OisPropertyData {
  return {
    ejendomsId: "demo-ejd-001",
    bfeNummer: "3456789",
    matrikelnummer: "42a",
    ejerlavNavn: "Lyngby By, Lyngby",
    grundAreal: 680,
    ejendomsvaerdi: 4_250_000,
    ejendomsvaerdiAar: 2023,
    grundvaerdi: 1_180_000,
    grundvaerdiAar: 2023,
    ejerskabStartDato: "2015-06-15",
    fetchedAt: new Date().toISOString(),
    source: "demo",
  };
}

export async function fetchOisData(dawaAddressId: string): Promise<OisPropertyData> {
  const username = process.env.DATAFORDELER_USERNAME;
  const password = process.env.DATAFORDELER_PASSWORD;

  if (!username || !password) {
    console.warn("[OIS] No Datafordeler credentials – returning demo data");
    return demoData();
  }

  try {
    const auth = `username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;
    // Ejendomsoplysninger via Datafordeler
    const url = `https://services.datafordeler.dk/Ejendomsoplysninger/Ejendomsoplysninger/1/rest/HentEjendomsoplysninger?AdresseIdentificerer=${dawaAddressId}&${auth}&format=JSON`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`OIS request failed: ${res.status}`);
    const data = await res.json();

    const ejd = data?.[0] ?? {};
    return {
      ejendomsId: ejd.ejendomsId ?? null,
      bfeNummer: ejd.bfeNummer ?? null,
      matrikelnummer: ejd.matrikelnummer ?? null,
      ejerlavNavn: ejd.ejerlavNavn ?? null,
      grundAreal: ejd.grundAreal ? Number(ejd.grundAreal) : null,
      ejendomsvaerdi: ejd.ejendomsvaerdi ? Number(ejd.ejendomsvaerdi) : null,
      ejendomsvaerdiAar: ejd.ejendomsvaerdiAar ? Number(ejd.ejendomsvaerdiAar) : null,
      grundvaerdi: ejd.grundvaerdi ? Number(ejd.grundvaerdi) : null,
      grundvaerdiAar: ejd.grundvaerdiAar ? Number(ejd.grundvaerdiAar) : null,
      ejerskabStartDato: ejd.ejerskabStartDato ?? null,
      fetchedAt: new Date().toISOString(),
      source: "live",
    };
  } catch (err) {
    console.error("[OIS] Live fetch failed, falling back to demo data:", err);
    return demoData();
  }
}

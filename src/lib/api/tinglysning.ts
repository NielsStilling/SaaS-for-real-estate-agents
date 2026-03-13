/**
 * Tinglysning – The Danish Land Registry
 *
 * Real API: https://services.datafordeler.dk/Tingbogsoplysninger/
 * Also available as SOAP/REST at: https://www.tinglysning.dk/tinglysning/ws/
 * Requires: DATAFORDELER_USERNAME + DATAFORDELER_PASSWORD
 * Register at: https://datafordeler.dk/
 *
 * Falls back to demo data when credentials are absent.
 */

export interface TinglysningLoan {
  type: string;           // "Realkreditlån" | "Pantebrev" | ...
  kreditor: string;
  beloeb: number | null;  // DKK
  rente: number | null;   // %
  tinglystDato: string | null;
}

export interface TinglysningEasement {
  type: string;           // "Vejret" | "Ledningsret" | ...
  beskrivelse: string;
  tinglystDato: string | null;
}

export interface TinglysningData {
  ejendomsId: string | null;
  ejerNavn: string | null;           // Current registered owner
  ejerAdresse: string | null;
  ejerskabStartDato: string | null;

  laan: TinglysningLoan[];           // Mortgages / loans
  servitutter: TinglysningEasement[]; // Easements

  pantebrevshaeftelse: number | null; // Total encumbrance DKK

  fetchedAt: string;
  source: "live" | "demo";
}

function demoData(): TinglysningData {
  return {
    ejendomsId: "demo-ting-001",
    ejerNavn: "Lars og Mette Andersen",
    ejerAdresse: "Eksempelvej 12, 2800 Kongens Lyngby",
    ejerskabStartDato: "2015-06-15",
    laan: [
      {
        type: "Realkreditlån",
        kreditor: "Nykredit Realkredit A/S",
        beloeb: 2_400_000,
        rente: 1.5,
        tinglystDato: "2015-06-15",
      },
      {
        type: "Ejerpantebrev",
        kreditor: "Danske Bank A/S",
        beloeb: 500_000,
        rente: null,
        tinglystDato: "2015-06-15",
      },
    ],
    servitutter: [
      {
        type: "Vejret",
        beskrivelse: "Vejret til naboejendommen over nordre del af grunden.",
        tinglystDato: "1964-03-22",
      },
    ],
    pantebrevshaeftelse: 2_900_000,
    fetchedAt: new Date().toISOString(),
    source: "demo",
  };
}

export async function fetchTinglysningData(bfeNummer: string | null): Promise<TinglysningData> {
  const username = process.env.DATAFORDELER_USERNAME;
  const password = process.env.DATAFORDELER_PASSWORD;

  if (!username || !password || !bfeNummer) {
    console.warn("[Tinglysning] No credentials or BFE number – returning demo data");
    return demoData();
  }

  try {
    const auth = `username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;
    const url = `https://services.datafordeler.dk/Tingbogsoplysninger/Tingbogsoplysninger/1/rest/HentTingbogsoplysninger?BFENummer=${bfeNummer}&${auth}&format=JSON`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Tinglysning request failed: ${res.status}`);
    const raw = await res.json();

    // Map the real response structure
    const data = raw?.[0] ?? {};
    return {
      ejendomsId: data.ejendomsId ?? null,
      ejerNavn: data.ejer?.navn ?? null,
      ejerAdresse: data.ejer?.adresse ?? null,
      ejerskabStartDato: data.ejer?.startDato ?? null,
      laan: (data.haeftelser ?? [])
        .filter((h: Record<string, unknown>) => h.type === "Pantebrev" || h.type === "Realkreditlaan")
        .map((h: Record<string, unknown>) => ({
          type: String(h.type ?? ""),
          kreditor: String(h.kreditorNavn ?? ""),
          beloeb: h.beloeb ? Number(h.beloeb) : null,
          rente: h.rente ? Number(h.rente) : null,
          tinglystDato: h.tinglystDato ? String(h.tinglystDato) : null,
        })),
      servitutter: (data.servitutter ?? []).map((s: Record<string, unknown>) => ({
        type: String(s.type ?? ""),
        beskrivelse: String(s.tekst ?? ""),
        tinglystDato: s.tinglystDato ? String(s.tinglystDato) : null,
      })),
      pantebrevshaeftelse: data.samletHaeftelse ? Number(data.samletHaeftelse) : null,
      fetchedAt: new Date().toISOString(),
      source: "live",
    };
  } catch (err) {
    console.error("[Tinglysning] Live fetch failed, falling back to demo data:", err);
    return demoData();
  }
}

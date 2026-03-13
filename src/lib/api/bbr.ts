/**
 * BBR – Bygnings- og Boligregisteret
 *
 * Real API: https://services.datafordeler.dk/BBR/BBRPublic/1/rest/
 * Requires: DATAFORDELER_USERNAME + DATAFORDELER_PASSWORD
 * Register at: https://datafordeler.dk/
 *
 * When credentials are not configured, returns realistic demo data
 * so the UI is fully functional during development.
 */

export interface BbrBuilding {
  id: string;
  bygningensAnvendelse: string;           // Building use code (e.g. "120" = residential)
  bygningensAnvendelseKlartext: string;
  bebyggetAreal: number | null;           // Footprint m²
  samletBygningsareal: number | null;     // Total built area m²
  byggeaar: number | null;               // Year built
  omBygningsaar: number | null;          // Year renovated
  antalEtager: number | null;
  tagdaekningsMateriale: string | null;
  ydervaeggensMateriale: string | null;
  opvarmningsForm: string | null;
  opvarmningsFormKlartext: string | null;
  vandforsyngning: string | null;
  afloebsforhold: string | null;
  koordinat: { x: number; y: number } | null;
}

export interface BbrUnit {
  id: string;
  enhedensAnvendelse: string;
  enhedensAnvendelseKlartext: string;
  etagebetegnelse: string | null;
  doerbetegnelse: string | null;
  boligAreal: number | null;             // Living area m²
  samletAreal: number | null;            // Total area m²
  antalVaerelser: number | null;
  koen: string | null;                   // Toilet type
  bad: string | null;                    // Bathroom
  energimaerke: string | null;           // Energy label A-G
  energimaerkeAar: number | null;
}

export interface BbrData {
  buildings: BbrBuilding[];
  units: BbrUnit[];
  fetchedAt: string;
  source: "live" | "demo";
}

function demoData(address: string): BbrData {
  return {
    buildings: [
      {
        id: "demo-bygning-1",
        bygningensAnvendelse: "120",
        bygningensAnvendelseKlartext: "Fritliggende enfamilieshus",
        bebyggetAreal: 142,
        samletBygningsareal: 178,
        byggeaar: 1972,
        omBygningsaar: 2008,
        antalEtager: 1,
        tagdaekningsMateriale: "Betontagsten",
        ydervaeggensMateriale: "Mursten",
        opvarmningsForm: "1",
        opvarmningsFormKlartext: "Fjernvarme/blokvarme",
        vandforsyngning: "Alment vandforsyningsanlæg",
        afloebsforhold: "Offentlig kloak",
        koordinat: null,
      },
    ],
    units: [
      {
        id: "demo-enhed-1",
        enhedensAnvendelse: "120",
        enhedensAnvendelseKlartext: "Fritliggende enfamilieshus",
        etagebetegnelse: "st",
        doerbetegnelse: null,
        boligAreal: 142,
        samletAreal: 178,
        antalVaerelser: 5,
        koen: "Eget toilet",
        bad: "Eget bad",
        energimaerke: "C",
        energimaerkeAar: 2021,
      },
    ],
    fetchedAt: new Date().toISOString(),
    source: "demo",
  };
}

export async function fetchBbrData(dawaAddressId: string, address: string): Promise<BbrData> {
  const username = process.env.DATAFORDELER_USERNAME;
  const password = process.env.DATAFORDELER_PASSWORD;

  if (!username || !password) {
    console.warn("[BBR] No Datafordeler credentials – returning demo data");
    return demoData(address);
  }

  try {
    const base = "https://services.datafordeler.dk/BBR/BBRPublic/1/rest";
    const auth = `username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;

    // Fetch buildings by DAWA address ID
    const bygningUrl = `${base}/Bygning?AdresseIdentificerer=${dawaAddressId}&${auth}&format=JSON`;
    const bygningRes = await fetch(bygningUrl);
    if (!bygningRes.ok) throw new Error(`BBR Bygning request failed: ${bygningRes.status}`);
    const bygninger = await bygningRes.json();

    // Fetch units
    const enhedUrl = `${base}/Enhed?AdresseIdentificerer=${dawaAddressId}&${auth}&format=JSON`;
    const enhedRes = await fetch(enhedUrl);
    if (!enhedRes.ok) throw new Error(`BBR Enhed request failed: ${enhedRes.status}`);
    const enheder = await enhedRes.json();

    return {
      buildings: (bygninger ?? []).map((b: Record<string, unknown>) => ({
        id: String(b.id_lokalId ?? ""),
        bygningensAnvendelse: String(b.bygningensAnvendelse ?? ""),
        bygningensAnvendelseKlartext: String(b.bygningensAnvendelse_klartext ?? ""),
        bebyggetAreal: b.bebyggetAreal ? Number(b.bebyggetAreal) : null,
        samletBygningsareal: b.samletBygningsareal ? Number(b.samletBygningsareal) : null,
        byggeaar: b.byggear ? Number(b.byggear) : null,
        omBygningsaar: b.omBygningsaar ? Number(b.omBygningsaar) : null,
        antalEtager: b.antalEtager ? Number(b.antalEtager) : null,
        tagdaekningsMateriale: String(b.tagdaekningsMateriale_klartext ?? ""),
        ydervaeggensMateriale: String(b.ydervaeggensMateriale_klartext ?? ""),
        opvarmningsForm: String(b.opvarmningsform ?? ""),
        opvarmningsFormKlartext: String(b.opvarmningsform_klartext ?? ""),
        vandforsyngning: String(b.vandforsyning_klartext ?? ""),
        afloebsforhold: String(b.afloebsforhold_klartext ?? ""),
        koordinat: null,
      })),
      units: (enheder ?? []).map((e: Record<string, unknown>) => ({
        id: String(e.id_lokalId ?? ""),
        enhedensAnvendelse: String(e.enhedensAnvendelse ?? ""),
        enhedensAnvendelseKlartext: String(e.enhedensAnvendelse_klartext ?? ""),
        etagebetegnelse: e.etagebetegnelse ? String(e.etagebetegnelse) : null,
        doerbetegnelse: e.doerbetegnelse ? String(e.doerbetegnelse) : null,
        boligAreal: e.boligAreal ? Number(e.boligAreal) : null,
        samletAreal: e.samletAreal ? Number(e.samletAreal) : null,
        antalVaerelser: e.antalVaerelser ? Number(e.antalVaerelser) : null,
        koen: e.koen_klartext ? String(e.koen_klartext) : null,
        bad: e.bad_klartext ? String(e.bad_klartext) : null,
        energimaerke: e.energimaerke ? String(e.energimaerke) : null,
        energimaerkeAar: e.energimaerkeAar ? Number(e.energimaerkeAar) : null,
      })),
      fetchedAt: new Date().toISOString(),
      source: "live",
    };
  } catch (err) {
    console.error("[BBR] Live fetch failed, falling back to demo data:", err);
    return demoData(address);
  }
}

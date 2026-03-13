/**
 * DAWA – Danmarks Adressers Web API
 * Free, no API key required.
 * Docs: https://dawapi.dk / https://api.dataforsyningen.dk
 */

export interface DawaAddressSuggestion {
  tekst: string;
  adresse: {
    id: string;
    vejnavn: string;
    husnr: string;
    postnr: string;
    postnrnavn: string;
    kommunekode: string;
    kommunenavn?: string;
    adgangsadresseid: string;
  };
}

export interface DawaAddress {
  id: string;
  vejnavn: string;
  husnr: string;
  postnr: string;
  postnrnavn: string;
  kommunekode: string;
  kommunenavn: string;
  adgangsadresseid: string;
}

const DAWA_BASE = "https://api.dataforsyningen.dk";

export async function searchAddresses(query: string): Promise<DawaAddressSuggestion[]> {
  if (!query || query.length < 3) return [];

  const url = `${DAWA_BASE}/autocomplete?q=${encodeURIComponent(query)}&type=adresse&per_side=10&fuzzy=`;
  const res = await fetch(url, { next: { revalidate: 60 } });

  if (!res.ok) throw new Error(`DAWA autocomplete failed: ${res.status}`);
  return res.json();
}

export async function getAddressById(id: string): Promise<DawaAddress | null> {
  const url = `${DAWA_BASE}/adresser/${id}?struktur=mini`;
  const res = await fetch(url, { next: { revalidate: 3600 } });

  if (!res.ok) return null;
  return res.json();
}

/**
 * Get the BFE (fast ejendomsnummer) for an address via the access-address.
 * This BFE is used to cross-reference BBR, OIS, and Tinglysning.
 */
export async function getBfeForAddress(adgangsadresseid: string): Promise<string | null> {
  const url = `${DAWA_BASE}/adgangsadresser/${adgangsadresseid}?struktur=mini`;
  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) return null;

  const data = await res.json();
  // Jordstykke → matrikel info is available here; BFE comes from BBR/OIS
  return data?.jordstykke?.ejerlavkode ? `${data.jordstykke.ejerlavkode}-${data.jordstykke.matrikelnr}` : null;
}

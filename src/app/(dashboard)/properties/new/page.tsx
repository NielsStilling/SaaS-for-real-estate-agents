"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Building2, Search, Loader2, CheckCircle2, AlertCircle, ChevronRight } from "lucide-react";
import type { DawaAddressSuggestion } from "@/lib/api/dawa";

type FetchStatus = "idle" | "loading" | "done" | "error";

interface DataFetchState {
  bbr: FetchStatus;
  ois: FetchStatus;
  tinglysning: FetchStatus;
}

export default function NewPropertyPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<DawaAddressSuggestion[]>([]);
  const [selected, setSelected] = useState<DawaAddressSuggestion | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [fetchState, setFetchState] = useState<DataFetchState>({ bbr: "idle", ois: "idle", tinglysning: "idle" });
  const [fetchedData, setFetchedData] = useState<{ bbr?: unknown; ois?: unknown; tinglysning?: unknown }>({});
  const [saving, setSaving] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/lookup/address?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setSuggestions(data.results ?? []);
        setShowDropdown(true);
      } catch {
        setSuggestions([]);
      }
    }, 250);
  }, [query]);

  function selectAddress(s: DawaAddressSuggestion) {
    setSelected(s);
    setQuery(s.tekst);
    setShowDropdown(false);
    setSuggestions([]);
    setFetchState({ bbr: "idle", ois: "idle", tinglysning: "idle" });
    setFetchedData({});
  }

  async function fetchAllData() {
    if (!selected) return;
    const { id, adgangsadresseid } = selected.adresse;

    setFetchState({ bbr: "loading", ois: "loading", tinglysning: "loading" });

    const [bbrRes, oisRes, tingRes] = await Promise.allSettled([
      fetch(`/api/lookup/bbr?dawaId=${id}&address=${encodeURIComponent(selected.tekst)}`).then((r) => r.json()),
      fetch(`/api/lookup/ois?dawaId=${adgangsadresseid}`).then((r) => r.json()),
      fetch(`/api/lookup/tinglysning?bfeNummer=`).then((r) => r.json()),
    ]);

    const bbr = bbrRes.status === "fulfilled" ? bbrRes.value.data : null;
    const ois = oisRes.status === "fulfilled" ? oisRes.value.data : null;
    const tinglysning = tingRes.status === "fulfilled" ? tingRes.value.data : null;

    setFetchedData({ bbr, ois, tinglysning });
    setFetchState({
      bbr: bbr ? "done" : "error",
      ois: ois ? "done" : "error",
      tinglysning: tinglysning ? "done" : "error",
    });
  }

  async function handleCreate() {
    if (!selected) return;
    setSaving(true);
    try {
      const a = selected.adresse;
      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address: selected.tekst,
          streetName: a.vejnavn,
          houseNumber: a.husnr,
          zipCode: a.postnr,
          city: a.postnrnavn,
          municipality: a.kommunenavn ?? a.kommunekode,
          dawaId: a.id,
          bbrData: fetchedData.bbr,
          oisData: fetchedData.ois,
          tinglysningData: fetchedData.tinglysning,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push(`/properties/${data.property.id}`);
    } catch (err) {
      console.error(err);
      alert("Oprettelse mislykkedes. Prøv igen.");
    } finally {
      setSaving(false);
    }
  }

  const allFetched = Object.values(fetchState).every((s) => s === "done" || s === "error");
  const anyFetched = Object.values(fetchState).some((s) => s !== "idle");

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Ny ejendom</h1>
        <p className="text-gray-500 mt-1">Søg på adressen og hent data automatisk fra offentlige registre.</p>
      </div>

      {/* Step 1: Address search */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-4">
        <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <span className="w-6 h-6 bg-brand-600 text-white rounded-full text-xs flex items-center justify-center font-bold">1</span>
          Find adressen
        </h2>
        <div className="relative">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (selected) setSelected(null);
              }}
              onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
              placeholder="Fx Vesterbrogade 1, 1620 København V"
              className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            />
          </div>

          {showDropdown && suggestions.length > 0 && (
            <ul className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto">
              {suggestions.map((s) => (
                <li key={s.adresse.id}>
                  <button
                    type="button"
                    onClick={() => selectAddress(s)}
                    className="w-full text-left px-4 py-2.5 text-sm hover:bg-brand-50 hover:text-brand-700 transition-colors"
                  >
                    {s.tekst}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {selected && (
          <div className="mt-3 flex items-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-2 rounded-lg">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-medium">{selected.tekst}</span>
          </div>
        )}
      </div>

      {/* Step 2: Fetch data */}
      <div className={`bg-white border border-gray-200 rounded-xl p-6 mb-4 transition-opacity ${!selected ? "opacity-40 pointer-events-none" : ""}`}>
        <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <span className="w-6 h-6 bg-brand-600 text-white rounded-full text-xs flex items-center justify-center font-bold">2</span>
          Hent data fra offentlige registre
        </h2>

        <div className="space-y-3 mb-4">
          {(["bbr", "ois", "tinglysning"] as const).map((src) => {
            const labels: Record<string, string> = {
              bbr: "BBR – Bygnings- og Boligregisteret",
              ois: "OIS – Ejendomsoplysninger",
              tinglysning: "Tinglysning – Hæftelser og servitutter",
            };
            const status = fetchState[src];
            return (
              <div key={src} className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg">
                <div className="w-5 h-5 shrink-0">
                  {status === "loading" && <Loader2 className="w-5 h-5 text-brand-500 animate-spin" />}
                  {status === "done" && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                  {status === "error" && <AlertCircle className="w-5 h-5 text-yellow-500" />}
                  {status === "idle" && <div className="w-5 h-5 rounded-full border-2 border-gray-200" />}
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-800">{labels[src]}</div>
                  {status === "error" && (
                    <div className="text-xs text-yellow-600">Bruger demodata – tilslut API-nøgler for live data</div>
                  )}
                  {status === "done" && (
                    <div className="text-xs text-green-600">Data hentet</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {!anyFetched ? (
          <button
            onClick={fetchAllData}
            disabled={!selected}
            className="w-full py-2.5 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            Hent data automatisk
          </button>
        ) : !allFetched ? (
          <div className="flex items-center justify-center gap-2 py-2.5 text-brand-600 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            Henter data...
          </div>
        ) : null}
      </div>

      {/* Step 3: Create */}
      <div className={`bg-white border border-gray-200 rounded-xl p-6 transition-opacity ${!allFetched ? "opacity-40 pointer-events-none" : ""}`}>
        <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <span className="w-6 h-6 bg-brand-600 text-white rounded-full text-xs flex items-center justify-center font-bold">3</span>
          Opret ejendomsrapport
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          Data er hentet. Klik herunder for at oprette rapporten – du kan tilføje dokumenter og publicere den derefter.
        </p>
        <button
          onClick={handleCreate}
          disabled={saving || !allFetched}
          className="w-full py-2.5 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {saving ? (
            <><Loader2 className="w-4 h-4 animate-spin" />Opretter...</>
          ) : (
            <>Opret rapport <ChevronRight className="w-4 h-4" /></>
          )}
        </button>
      </div>
    </div>
  );
}

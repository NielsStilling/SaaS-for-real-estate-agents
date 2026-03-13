"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Building2, ExternalLink, Copy, CheckCircle2, Loader2,
  FileText, Trash2, Upload, Globe, Eye, ArrowLeft, RefreshCw
} from "lucide-react";
import { generateShareUrl, formatDate, formatArea, formatCurrency } from "@/lib/utils";
import type { BbrData } from "@/lib/api/bbr";
import type { OisPropertyData } from "@/lib/api/ois";
import type { TinglysningData } from "@/lib/api/tinglysning";

interface Document {
  id: string; name: string; type: string; filePath: string | null; url: string | null; source: string; sizeBytes: number | null; createdAt: string;
}

interface Property {
  id: string; shareToken: string; address: string; zipCode: string; city: string; municipality: string | null;
  status: string; notes: string | null; createdAt: string; bbrData: string | null; oisData: string | null;
  tinglysningData: string | null; documents: Document[];
  user: { name: string; email: string; phone: string | null; agency: string | null };
}

export default function PropertyPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [refetching, setRefetching] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    const res = await fetch(`/api/properties/${id}`);
    if (!res.ok) { router.push("/properties"); return; }
    const data = await res.json();
    setProperty(data.property);
    setLoading(false);
  }

  useEffect(() => { load(); }, [id]);

  async function togglePublish() {
    if (!property) return;
    setPublishing(true);
    const newStatus = property.status === "published" ? "draft" : "published";
    await fetch(`/api/properties/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    await load();
    setPublishing(false);
  }

  async function handleDelete() {
    if (!property) return;
    if (!confirm(`Slet '${property.address}'? Dette kan ikke fortrydes.`)) return;
    await fetch(`/api/properties/${id}`, { method: "DELETE" });
    router.push("/properties");
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !property) return;
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    form.append("name", file.name);
    await fetch(`/api/properties/${id}/documents`, { method: "POST", body: form });
    await load();
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function handleDeleteDoc(docId: string) {
    if (!confirm("Slet dokumentet?")) return;
    await fetch(`/api/properties/${id}/documents?docId=${docId}`, { method: "DELETE" });
    await load();
  }

  async function refetchData() {
    if (!property) return;
    setRefetching(true);
    const [bbrRes, oisRes, tingRes] = await Promise.allSettled([
      fetch(`/api/lookup/bbr?dawaId=&address=${encodeURIComponent(property.address)}`).then(r => r.json()),
      fetch(`/api/lookup/ois?dawaId=`).then(r => r.json()),
      fetch(`/api/lookup/tinglysning?bfeNummer=`).then(r => r.json()),
    ]);
    await fetch(`/api/properties/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bbrData: bbrRes.status === "fulfilled" ? bbrRes.value.data : undefined,
        oisData: oisRes.status === "fulfilled" ? oisRes.value.data : undefined,
        tinglysningData: tingRes.status === "fulfilled" ? tingRes.value.data : undefined,
      }),
    });
    await load();
    setRefetching(false);
  }

  function copyLink() {
    if (!property) return;
    navigator.clipboard.writeText(generateShareUrl(property.shareToken));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
    </div>
  );
  if (!property) return null;

  const bbr: BbrData | null = property.bbrData ? JSON.parse(property.bbrData) : null;
  const ois: OisPropertyData | null = property.oisData ? JSON.parse(property.oisData) : null;
  const ting: TinglysningData | null = property.tinglysningData ? JSON.parse(property.tinglysningData) : null;
  const unit = bbr?.units?.[0];
  const building = bbr?.buildings?.[0];
  const shareUrl = generateShareUrl(property.shareToken);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Link href="/properties" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ArrowLeft className="w-4 h-4" /> Alle ejendomme
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{property.address}</h1>
            <p className="text-gray-500">{property.zipCode} {property.city}{property.municipality ? ` · ${property.municipality}` : ""}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={refetchData}
              disabled={refetching}
              title="Genhent data fra registre"
              className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refetching ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={togglePublish}
              disabled={publishing}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                property.status === "published"
                  ? "bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
                  : "bg-brand-600 text-white hover:bg-brand-700"
              }`}
            >
              {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : property.status === "published" ? <Eye className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
              {property.status === "published" ? "Publiceret" : "Publicér"}
            </button>
            <button onClick={handleDelete} className="p-2 border border-gray-200 rounded-lg hover:bg-red-50 hover:border-red-200 text-gray-400 hover:text-red-500 transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Share link */}
      {property.status === "published" && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-green-800 mb-0.5">Kundelink er aktivt</div>
            <div className="text-sm text-green-700 truncate">{shareUrl}</div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={copyLink} className="flex items-center gap-1.5 text-sm text-green-700 hover:text-green-900 font-medium">
              {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? "Kopieret!" : "Kopiér"}
            </button>
            <a href={shareUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-green-700 hover:text-green-900 font-medium">
              <ExternalLink className="w-4 h-4" />
              Åbn
            </a>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-4">

          {/* BBR */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">BBR – Bygningsdata</h2>
              {bbr?.source === "demo" && <span className="text-xs bg-yellow-50 text-yellow-700 border border-yellow-200 px-2 py-0.5 rounded-full">Demodata</span>}
            </div>
            {bbr ? (
              <div className="grid grid-cols-2 gap-3 text-sm">
                <DataRow label="Boligareal" value={formatArea(unit?.boligAreal)} />
                <DataRow label="Samlet areal" value={formatArea(unit?.samletAreal ?? building?.samletBygningsareal)} />
                <DataRow label="Rum" value={unit?.antalVaerelser ? `${unit.antalVaerelser} rum` : "–"} />
                <DataRow label="Byggeår" value={building?.byggeaar?.toString() ?? "–"} />
                <DataRow label="Renoveringsår" value={building?.omBygningsaar?.toString() ?? "–"} />
                <DataRow label="Etager" value={building?.antalEtager?.toString() ?? "–"} />
                <DataRow label="Anvendelse" value={building?.bygningensAnvendelseKlartext ?? "–"} />
                <DataRow label="Opvarmning" value={building?.opvarmningsFormKlartext ?? "–"} />
                <DataRow label="Ydervægge" value={building?.ydervaeggensMateriale ?? "–"} />
                <DataRow label="Tag" value={building?.tagdaekningsMateriale ?? "–"} />
                <DataRow label="Energimærke" value={unit?.energimaerke ?? "–"} highlight={unit?.energimaerke ? `energy-${unit.energimaerke}` : undefined} />
                <DataRow label="Toilet / bad" value={unit?.bad ?? "–"} />
              </div>
            ) : <p className="text-gray-400 text-sm">Ingen BBR-data</p>}
          </div>

          {/* OIS */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">OIS – Ejendomsoplysninger</h2>
              {ois?.source === "demo" && <span className="text-xs bg-yellow-50 text-yellow-700 border border-yellow-200 px-2 py-0.5 rounded-full">Demodata</span>}
            </div>
            {ois ? (
              <div className="grid grid-cols-2 gap-3 text-sm">
                <DataRow label="BFE-nummer" value={ois.bfeNummer ?? "–"} />
                <DataRow label="Matrikelnummer" value={ois.matrikelnummer ?? "–"} />
                <DataRow label="Ejerlav" value={ois.ejerlavNavn ?? "–"} />
                <DataRow label="Grundareal" value={formatArea(ois.grundAreal)} />
                <DataRow label="Ejendomsværdi" value={formatCurrency(ois.ejendomsvaerdi)} />
                <DataRow label="Vurderingsår" value={ois.ejendomsvaerdiAar?.toString() ?? "–"} />
                <DataRow label="Grundværdi" value={formatCurrency(ois.grundvaerdi)} />
                <DataRow label="Ejerskab siden" value={ois.ejerskabStartDato ? formatDate(ois.ejerskabStartDato) : "–"} />
              </div>
            ) : <p className="text-gray-400 text-sm">Ingen OIS-data</p>}
          </div>

          {/* Tinglysning */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Tinglysning – Hæftelser</h2>
              {ting?.source === "demo" && <span className="text-xs bg-yellow-50 text-yellow-700 border border-yellow-200 px-2 py-0.5 rounded-full">Demodata</span>}
            </div>
            {ting ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <DataRow label="Registreret ejer" value={ting.ejerNavn ?? "–"} />
                  <DataRow label="Samlet hæftelse" value={formatCurrency(ting.pantebrevshaeftelse)} />
                </div>
                {ting.laan.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Lån</h3>
                    <div className="space-y-2">
                      {ting.laan.map((l, i) => (
                        <div key={i} className="flex items-center justify-between text-sm p-3 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium text-gray-800">{l.type}</div>
                            <div className="text-gray-500 text-xs">{l.kreditor}{l.rente ? ` · ${l.rente}%` : ""}</div>
                          </div>
                          <div className="font-medium">{formatCurrency(l.beloeb)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {ting.servitutter.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Servitutter</h3>
                    <div className="space-y-2">
                      {ting.servitutter.map((s, i) => (
                        <div key={i} className="text-sm p-3 bg-gray-50 rounded-lg">
                          <div className="font-medium text-gray-800">{s.type}</div>
                          <div className="text-gray-500 text-xs">{s.beskrivelse}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : <p className="text-gray-400 text-sm">Ingen tingbog-data</p>}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Documents */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Dokumenter</h2>
            {property.documents.length === 0 ? (
              <p className="text-sm text-gray-400 mb-4">Ingen dokumenter endnu</p>
            ) : (
              <ul className="space-y-2 mb-4">
                {property.documents.map((d) => (
                  <li key={d.id} className="flex items-center gap-2 text-sm">
                    <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className="flex-1 truncate text-gray-700" title={d.name}>{d.name}</span>
                    <button onClick={() => handleDeleteDoc(d.id)} className="text-gray-300 hover:text-red-400 shrink-0">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <input ref={fileRef} type="file" className="hidden" onChange={handleUpload} accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="w-full flex items-center justify-center gap-2 py-2 border border-dashed border-gray-300 rounded-lg text-sm text-gray-600 hover:border-brand-400 hover:text-brand-600 transition-colors"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              Upload dokument
            </button>
          </div>

          {/* Info */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 text-sm">
            <h2 className="font-semibold text-gray-900 mb-3">Info</h2>
            <div className="space-y-1.5 text-gray-500">
              <div>Oprettet: <span className="text-gray-700">{formatDate(property.createdAt)}</span></div>
              <div>Status: <span className={property.status === "published" ? "text-green-600 font-medium" : "text-gray-700"}>
                {property.status === "published" ? "Publiceret" : "Kladde"}
              </span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DataRow({ label, value }: { label: string; value: string; highlight?: string }) {
  return (
    <div className="flex flex-col gap-0.5 p-2.5 bg-gray-50 rounded-lg">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value}</span>
    </div>
  );
}

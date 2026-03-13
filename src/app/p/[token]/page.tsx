import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatArea, formatCurrency, formatDate } from "@/lib/utils";
import { Building2, MapPin, Ruler, Calendar, Flame, Zap, FileText, Phone, Mail, Printer } from "lucide-react";
import type { BbrData } from "@/lib/api/bbr";
import type { OisPropertyData } from "@/lib/api/ois";
import type { TinglysningData } from "@/lib/api/tinglysning";
import PrintButton from "./PrintButton";

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const property = await db.property.findUnique({
    where: { shareToken: token },
    select: { address: true, city: true, status: true },
  });
  if (!property || property.status !== "published") return { title: "Ejendomsrapport" };
  return { title: `${property.address} – Ejendomsrapport` };
}

export default async function PublicPropertyPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const property = await db.property.findUnique({
    where: { shareToken: token },
    include: {
      documents: true,
      user: { select: { name: true, email: true, phone: true, agency: true } },
    },
  });

  if (!property || property.status !== "published") notFound();

  const bbr: BbrData | null = property.bbrData ? JSON.parse(property.bbrData) : null;
  const ois: OisPropertyData | null = property.oisData ? JSON.parse(property.oisData) : null;
  const ting: TinglysningData | null = property.tinglysningData ? JSON.parse(property.tinglysningData) : null;
  const unit = bbr?.units?.[0];
  const building = bbr?.buildings?.[0];

  const energyColors: Record<string, string> = {
    A: "bg-green-600", B: "bg-green-500", C: "bg-lime-500",
    D: "bg-yellow-500", E: "bg-orange-500", F: "bg-red-500", G: "bg-red-700",
  };

  return (
    <div className="min-h-screen bg-gray-50 print:bg-white">
      {/* Print bar */}
      <div className="no-print bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-brand-700">
            <Building2 className="w-5 h-5" />
            EjendomsSaaS
          </div>
          <PrintButton />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10 print:py-4 print:px-0">

        {/* Hero */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden mb-6 print:rounded-none print:border-0 print:mb-4">
          <div className="bg-gradient-to-br from-brand-700 to-brand-500 px-8 py-12 text-white print:py-8">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">{property.address}</h1>
                <div className="flex items-center gap-1.5 text-brand-100">
                  <MapPin className="w-4 h-4" />
                  <span>{property.zipCode} {property.city}{property.municipality ? `, ${property.municipality} Kommune` : ""}</span>
                </div>
              </div>
              {unit?.energimaerke && (
                <div className={`${energyColors[unit.energimaerke] ?? "bg-gray-500"} w-14 h-14 rounded-xl flex items-center justify-center`}>
                  <span className="text-white font-bold text-2xl">{unit.energimaerke}</span>
                </div>
              )}
            </div>
          </div>

          {/* Key stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-gray-100">
            {[
              { icon: Ruler, label: "Boligareal", value: formatArea(unit?.boligAreal) },
              { icon: Building2, label: "Rum", value: unit?.antalVaerelser ? `${unit.antalVaerelser} rum` : "–" },
              { icon: Calendar, label: "Byggeår", value: building?.byggeaar?.toString() ?? "–" },
              { icon: Flame, label: "Opvarmning", value: building?.opvarmningsFormKlartext ?? "–" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 px-6 py-4">
                <Icon className="w-5 h-5 text-brand-400 shrink-0" />
                <div>
                  <div className="text-xs text-gray-500">{label}</div>
                  <div className="font-semibold text-gray-900">{value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-6">
          <div className="sm:col-span-2 space-y-6">

            {/* BBR details */}
            {bbr && (
              <Section title="Bygningsoplysninger" subtitle="Kilde: BBR – Bygnings- og Boligregisteret">
                <Grid2>
                  <Stat label="Boligareal" value={formatArea(unit?.boligAreal)} />
                  <Stat label="Samlet areal" value={formatArea(unit?.samletAreal ?? building?.samletBygningsareal)} />
                  <Stat label="Bebygget areal" value={formatArea(building?.bebyggetAreal)} />
                  <Stat label="Antal rum" value={unit?.antalVaerelser ? `${unit.antalVaerelser}` : "–"} />
                  <Stat label="Byggeår" value={building?.byggeaar?.toString() ?? "–"} />
                  <Stat label="Renoveringsår" value={building?.omBygningsaar?.toString() ?? "–"} />
                  <Stat label="Antal etager" value={building?.antalEtager?.toString() ?? "–"} />
                  <Stat label="Tagmateriale" value={building?.tagdaekningsMateriale ?? "–"} />
                  <Stat label="Ydervæg" value={building?.ydervaeggensMateriale ?? "–"} />
                  <Stat label="Opvarmning" value={building?.opvarmningsFormKlartext ?? "–"} />
                  <Stat label="Vandforsyning" value={building?.vandforsyngning ?? "–"} />
                  <Stat label="Afløb" value={building?.afloebsforhold ?? "–"} />
                  <Stat label="Toilet" value={unit?.koen ?? "–"} />
                  <Stat label="Bad" value={unit?.bad ?? "–"} />
                  {unit?.energimaerke && (
                    <div className="col-span-2 flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <Zap className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">Energimærke</span>
                      <span className={`${energyColors[unit.energimaerke] ?? "bg-gray-500"} text-white font-bold px-3 py-0.5 rounded-md text-sm`}>
                        {unit.energimaerke}
                      </span>
                      {unit.energimaerkeAar && <span className="text-xs text-gray-400">({unit.energimaerkeAar})</span>}
                    </div>
                  )}
                </Grid2>
              </Section>
            )}

            {/* OIS */}
            {ois && (
              <Section title="Ejendomsoplysninger" subtitle="Kilde: OIS – Offentlig InformationsServer">
                <Grid2>
                  <Stat label="BFE-nummer" value={ois.bfeNummer ?? "–"} />
                  <Stat label="Matrikelnummer" value={ois.matrikelnummer ?? "–"} />
                  <Stat label="Ejerlav" value={ois.ejerlavNavn ?? "–"} />
                  <Stat label="Grundareal" value={formatArea(ois.grundAreal)} />
                  <Stat label="Ejendomsværdi" value={formatCurrency(ois.ejendomsvaerdi)} />
                  <Stat label="Vurderingsår" value={ois.ejendomsvaerdiAar?.toString() ?? "–"} />
                  <Stat label="Grundværdi" value={formatCurrency(ois.grundvaerdi)} />
                  <Stat label="Ejer siden" value={ois.ejerskabStartDato ? formatDate(ois.ejerskabStartDato) : "–"} />
                </Grid2>
              </Section>
            )}

            {/* Tinglysning */}
            {ting && (
              <Section title="Tingbogen" subtitle="Kilde: Tinglysning.dk – Hæftelser og servitutter">
                <div className="space-y-4">
                  <Grid2>
                    <Stat label="Registreret ejer" value={ting.ejerNavn ?? "–"} />
                    <Stat label="Samlet hæftelse" value={formatCurrency(ting.pantebrevshaeftelse)} />
                  </Grid2>

                  {ting.laan.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Lån og pantebreve</h4>
                      <div className="space-y-2">
                        {ting.laan.map((l, i) => (
                          <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg text-sm">
                            <div>
                              <span className="font-medium text-gray-900">{l.type}</span>
                              <span className="text-gray-500 ml-2">– {l.kreditor}</span>
                              {l.rente && <span className="text-gray-400 ml-1">({l.rente}%)</span>}
                            </div>
                            <span className="font-semibold text-gray-900">{formatCurrency(l.beloeb)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {ting.servitutter.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Servitutter</h4>
                      <div className="space-y-2">
                        {ting.servitutter.map((s, i) => (
                          <div key={i} className="p-3 bg-gray-50 rounded-lg text-sm">
                            <span className="font-medium text-gray-900">{s.type}</span>
                            <p className="text-gray-500 mt-0.5">{s.beskrivelse}</p>
                            {s.tinglystDato && <span className="text-xs text-gray-400">Tinglyst: {formatDate(s.tinglystDato)}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Section>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Documents */}
            {property.documents.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-5 print:rounded-none">
                <h2 className="font-semibold text-gray-900 mb-4">Dokumenter</h2>
                <ul className="space-y-2">
                  {property.documents.map((d) => (
                    <li key={d.id}>
                      {d.filePath ? (
                        <a
                          href={d.filePath}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-brand-600 hover:text-brand-800 hover:underline"
                        >
                          <FileText className="w-4 h-4 shrink-0" />
                          <span className="truncate">{d.name}</span>
                        </a>
                      ) : (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <FileText className="w-4 h-4 shrink-0 text-gray-400" />
                          <span className="truncate">{d.name}</span>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Agent card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 print:rounded-none">
              <h2 className="font-semibold text-gray-900 mb-1">Kontakt mægler</h2>
              {property.user.agency && (
                <p className="text-sm text-gray-500 mb-4">{property.user.agency}</p>
              )}
              <div className="font-medium text-gray-900 mb-3">{property.user.name}</div>
              <div className="space-y-2">
                {property.user.phone && (
                  <a href={`tel:${property.user.phone}`} className="flex items-center gap-2 text-sm text-brand-600 hover:underline">
                    <Phone className="w-4 h-4" />
                    {property.user.phone}
                  </a>
                )}
                <a href={`mailto:${property.user.email}`} className="flex items-center gap-2 text-sm text-brand-600 hover:underline">
                  <Mail className="w-4 h-4" />
                  {property.user.email}
                </a>
              </div>
            </div>

            {/* Data disclaimer */}
            <div className="text-xs text-gray-400 leading-relaxed">
              Data hentet fra officielle danske registre (BBR, OIS, Tinglysning) via Datafordeler og Dataforsyningen. Rapporten er genereret {formatDate(property.createdAt)}.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 print:rounded-none print:border-gray-300">
      <h2 className="font-semibold text-gray-900 text-lg mb-0.5">{title}</h2>
      <p className="text-xs text-gray-400 mb-5">{subtitle}</p>
      {children}
    </div>
  );
}

function Grid2({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3">{children}</div>;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 bg-gray-50 rounded-lg">
      <div className="text-xs text-gray-500 mb-0.5">{label}</div>
      <div className="font-medium text-gray-900 text-sm">{value}</div>
    </div>
  );
}

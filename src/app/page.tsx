import Link from "next/link";
import { getAuthUser } from "@/lib/session";
import { Building2, FileText, Link2, Search, Shield, Zap } from "lucide-react";

export default async function LandingPage() {
  const user = await getAuthUser();

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 bg-white/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl text-brand-700">
            <Building2 className="w-6 h-6" />
            EjendomsSaaS
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Link
                href="/dashboard"
                className="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
              >
                Mit dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900">
                  Log ind
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
                >
                  Kom i gang gratis
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-50 text-brand-700 rounded-full text-sm font-medium mb-6">
          <Zap className="w-4 h-4" />
          Automatisk datahentning fra BBR, OIS og Tinglysning
        </div>
        <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
          Professionelle ejendomsrapporter
          <br />
          <span className="text-brand-600">på få minutter</span>
        </h1>
        <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
          Indtast en adresse og lad systemet hente alle relevante oplysninger automatisk.
          Præsentér dem professionelt for dine kunder med et delelink eller PDF.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href={user ? "/dashboard" : "/register"}
            className="px-6 py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition-colors shadow-sm"
          >
            {user ? "Åbn dashboard" : "Start gratis i dag"}
          </Link>
          <Link href="/login" className="px-6 py-3 border border-gray-200 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Se demo
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
            Alt hvad du behøver som mægler
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Search,
                title: "Automatisk datahentning",
                desc: "Henter automatisk fra BBR (bygningsdata), OIS (ejendomsoplysninger) og Tinglysning (hæftelser og servitutter).",
              },
              {
                icon: Link2,
                title: "Delelink til kunden",
                desc: "Generer et professionelt delelink, som kunden kan åbne i en browser. Ingen app kræves.",
              },
              {
                icon: FileText,
                title: "PDF-eksport",
                desc: "Udskriv eller download en flot PDF-rapport med alle oplysninger – klar til at sende eller printe.",
              },
              {
                icon: Shield,
                title: "Sikker og GDPR-compliant",
                desc: "Du bestemmer, hvad kunden ser. Slet data til enhver tid. Hosted sikkert i EU.",
              },
              {
                icon: Building2,
                title: "Dokumentupload",
                desc: "Upload egne dokumenter: energimærke, tilstandsrapport, el-rapport, BBR-meddelelse m.m.",
              },
              {
                icon: Zap,
                title: "Klar på sekunder",
                desc: "Ingen manuel indtastning. Bare en adresse, og systemet gør resten automatisk.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <div className="w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-brand-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Data sources */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4 text-gray-900">Officielle danske datakilder</h2>
          <p className="text-gray-500 mb-12">
            Vi henter data direkte fra de officielle danske registre via Datafordeler og Dataforsyningen.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: "BBR", full: "Bygnings- og Boligregisteret" },
              { name: "OIS", full: "Offentlig Informationsserver" },
              { name: "Tinglysning", full: "Tingbogen (hæftelser)" },
              { name: "DAWA", full: "Danmarks Adressers Web API" },
            ].map((src) => (
              <div key={src.name} className="border border-gray-200 rounded-xl p-4">
                <div className="font-bold text-brand-600 text-lg">{src.name}</div>
                <div className="text-gray-500 text-xs mt-1">{src.full}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-600 py-16">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Klar til at spare tid på dit næste salg?
          </h2>
          <p className="text-brand-100 mb-8">
            Opret en gratis konto og lav din første ejendomsrapport på under 5 minutter.
          </p>
          <Link
            href="/register"
            className="inline-block px-8 py-3 bg-white text-brand-700 rounded-lg font-semibold hover:bg-brand-50 transition-colors"
          >
            Kom i gang gratis
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            EjendomsSaaS © {new Date().getFullYear()}
          </div>
          <div>Bygget til danske ejendomsmæglere</div>
        </div>
      </footer>
    </div>
  );
}

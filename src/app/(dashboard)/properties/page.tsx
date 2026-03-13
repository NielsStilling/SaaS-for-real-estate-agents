import Link from "next/link";
import { getAuthUser } from "@/lib/session";
import { db } from "@/lib/db";
import { Building2, Plus, ExternalLink } from "lucide-react";
import { formatDate, generateShareUrl } from "@/lib/utils";

export default async function PropertiesPage() {
  const user = await getAuthUser();
  if (!user) return null;

  const properties = await db.property.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { documents: true } } },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ejendomme</h1>
          <p className="text-gray-500 mt-1">{properties.length} ejendom{properties.length !== 1 ? "me" : ""}</p>
        </div>
        <Link
          href="/properties/new"
          className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Ny ejendom
        </Link>
      </div>

      {properties.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl text-center py-20">
          <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Ingen ejendomme endnu</h2>
          <p className="text-gray-500 mb-6 max-w-sm mx-auto">
            Opret din første ejendomsrapport ved at indtaste en adresse.
          </p>
          <Link
            href="/properties/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700"
          >
            <Plus className="w-4 h-4" />
            Opret ejendom
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
          {properties.map((p) => (
            <div key={p.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50">
              <Link href={`/properties/${p.id}`} className="flex items-center gap-4 flex-1 min-w-0">
                <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-brand-600" />
                </div>
                <div className="min-w-0">
                  <div className="font-medium text-gray-900 truncate">{p.address}</div>
                  <div className="text-sm text-gray-500">
                    {p.zipCode} {p.city} · {p._count.documents} dok. · {formatDate(p.createdAt)}
                  </div>
                </div>
              </Link>
              <div className="flex items-center gap-3 ml-4 shrink-0">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    p.status === "published"
                      ? "bg-green-50 text-green-700 border border-green-200"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {p.status === "published" ? "Publiceret" : "Kladde"}
                </span>
                {p.status === "published" && (
                  <a
                    href={generateShareUrl(p.shareToken)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-gray-400 hover:text-brand-600 transition-colors"
                    title="Åbn kundevisning"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

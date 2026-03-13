import Link from "next/link";
import { getAuthUser } from "@/lib/session";
import { db } from "@/lib/db";
import { Building2, Plus, Eye, FileText } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function DashboardPage() {
  const user = await getAuthUser();
  if (!user) return null;

  const [properties, totalDocs] = await Promise.all([
    db.property.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { _count: { select: { documents: true } } },
    }),
    db.document.count({ where: { property: { userId: user.id } } }),
  ]);

  const published = properties.filter((p) => p.status === "published").length;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Goddag, {user.name.split(" ")[0]}</h1>
        <p className="text-gray-500 mt-1">Her er et overblik over dine ejendomsrapporter.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Ejendomme", value: properties.length, icon: Building2, color: "brand" },
          { label: "Publicerede", value: published, icon: Eye, color: "green" },
          { label: "Dokumenter", value: totalDocs, icon: FileText, color: "purple" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white border border-gray-200 rounded-xl p-5">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 bg-${color}-50`}>
              <Icon className={`w-4 h-4 text-${color}-600`} />
            </div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-sm text-gray-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Recent properties */}
      <div className="bg-white border border-gray-200 rounded-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Seneste ejendomme</h2>
          <Link
            href="/properties/new"
            className="flex items-center gap-1.5 text-sm text-brand-600 hover:text-brand-700 font-medium"
          >
            <Plus className="w-4 h-4" />
            Ny ejendom
          </Link>
        </div>

        {properties.length === 0 ? (
          <div className="text-center py-16">
            <Building2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">Du har ingen ejendomme endnu</p>
            <Link
              href="/properties/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700"
            >
              <Plus className="w-4 h-4" />
              Opret din første ejendom
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {properties.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/properties/${p.id}`}
                  className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-brand-50 rounded-lg flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4 text-brand-600" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 text-sm">{p.address}</div>
                      <div className="text-xs text-gray-500">
                        {p.zipCode} {p.city} · Oprettet {formatDate(p.createdAt)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        p.status === "published"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {p.status === "published" ? "Publiceret" : "Kladde"}
                    </span>
                    <span className="text-xs text-gray-400">{p._count.documents} dok.</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

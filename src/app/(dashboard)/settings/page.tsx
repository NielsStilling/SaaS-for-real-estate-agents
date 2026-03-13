import { getAuthUser } from "@/lib/session";
import { db } from "@/lib/db";

export default async function SettingsPage() {
  const user = await getAuthUser();
  if (!user) return null;
  const fullUser = await db.user.findUnique({ where: { id: user.id } });

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Indstillinger</h1>
      <p className="text-gray-500 mb-8">Din profil og API-konfiguration</p>

      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
        <h2 className="font-semibold text-gray-900 mb-4">Profiloplysninger</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-500">Navn</span>
            <span className="font-medium text-gray-900">{fullUser?.name}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-500">E-mail</span>
            <span className="font-medium text-gray-900">{fullUser?.email}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-500">Mæglerfirma</span>
            <span className="font-medium text-gray-900">{fullUser?.agency ?? "–"}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-500">Telefon</span>
            <span className="font-medium text-gray-900">{fullUser?.phone ?? "–"}</span>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="font-semibold text-gray-900 mb-2">API-konfiguration</h2>
        <p className="text-sm text-gray-500 mb-4">
          Konfigurér dine API-nøgler i <code className="bg-gray-100 px-1 rounded">.env</code>-filen for at aktivere live-datahentning.
        </p>
        <div className="space-y-3 text-sm">
          {[
            { name: "DATAFORDELER_USERNAME", desc: "Brugernavn til Datafordeler (BBR, OIS, Tinglysning)", url: "https://datafordeler.dk/" },
            { name: "DATAFORDELER_PASSWORD", desc: "Adgangskode til Datafordeler", url: "https://datafordeler.dk/" },
            { name: "DATAFORSYNINGEN_API_KEY", desc: "API-nøgle til Dataforsyningen", url: "https://dataforsyningen.dk/" },
          ].map((api) => (
            <div key={api.name} className="p-3 bg-gray-50 rounded-lg">
              <div className="font-mono text-xs text-brand-700 mb-1">{api.name}</div>
              <div className="text-gray-600 text-xs">{api.desc}</div>
              <a href={api.url} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-600 hover:underline">
                Registrér på {api.url.replace("https://", "").replace("/", "")}
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { Building2 } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="text-center">
        <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Side ikke fundet</h1>
        <p className="text-gray-500 mb-6">Siden du leder efter eksisterer ikke eller er ikke publiceret.</p>
        <Link href="/" className="px-4 py-2 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700">
          Tilbage til forsiden
        </Link>
      </div>
    </div>
  );
}

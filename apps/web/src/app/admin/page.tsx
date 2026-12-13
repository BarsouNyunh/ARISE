'use client';

import { useState } from 'react';
import Link from 'next/link';
import { RefreshCw, Users, Download, Eye, Activity, Globe, ArrowLeft, ShieldCheck } from 'lucide-react';

interface AdminData {
  kpis: {
    totalVisits: number;
    totalDownloads: number;
    totalHunters: number;
    verifiedHunters: number;
    dau: number;
    mau: number;
    totalWorkouts: number;
    conversionRate: number;
  };
  countries: Array<{ country: string; count: number }>;
  cities: Array<{ city: string; country: string; count: number }>;
  sources: Array<{ ref_source: string; visits: number }>;
  langs: Array<{ lang: string; count: number }>;
  recentHunters: Array<{
    id: string;
    name: string;
    email: string | null;
    lang: string;
    level: number;
    rank_code: string;
    streak: number;
    country: string;
    city: string;
    ref_source: string;
    device_model: string;
    app_version: string;
    created_at: string;
    last_active_at: string;
  }>;
}

export default function AdminDashboard() {
  const [password, setPassword] = useState('');
  const [authed, setAuthed] = useState(false);
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState('');
  const [syncMsg, setSyncMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const loadStats = async (pwd: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/stats', { headers: { 'x-admin-password': pwd } });
      if (!res.ok) {
        setError(res.status === 401 ? 'Mot de passe incorrect' : 'Erreur serveur / DATABASE_URL manquant');
        setAuthed(false);
        return;
      }
      const json = await res.json();
      setData(json);
      setAuthed(true);
    } catch {
      setError('Impossible de joindre le serveur');
    } finally {
      setLoading(false);
    }
  };

  const handleSyncNotion = async () => {
    setSyncMsg('Synchronisation Notion...');
    try {
      const res = await fetch('/api/sync-notion', {
        method: 'POST',
        headers: { 'x-admin-password': password },
      });
      const json = await res.json();
      if (!res.ok) {
        setSyncMsg(`Erreur: ${json.error || res.status}`);
        return;
      }
      setSyncMsg(`Sync OK: ${json.exercises} exos, ${json.ranks} rangs, ${json.rewards} récompenses.`);
    } catch {
      setSyncMsg('Erreur réseau lors de la sync Notion');
    }
  };

  if (!authed) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadStats(password);
          }}
          className="system-panel p-8 w-full max-w-sm space-y-4"
        >
          <p className="font-mono text-xs text-sky-400">[ SYSTEM — CEO ACCESS ]</p>
          <h1 className="text-xl font-bold text-white">ARISE Admin Console</h1>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            className="w-full px-3.5 py-2.5 rounded bg-slate-950 border border-slate-800 text-white focus:border-sky-400 outline-none"
          />
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold cursor-pointer"
          >
            {loading ? 'Connexion...' : 'Déverrouiller'}
          </button>
          <Link href="/" className="block text-center text-xs text-slate-500 hover:text-slate-300">
            Retour au site
          </Link>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-6 max-w-7xl mx-auto w-full space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 rounded border border-slate-800 text-slate-400 hover:text-white">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <p className="font-mono text-xs text-sky-400">[ SYSTEM — CEO TELEMETRY ]</p>
            <h1 className="text-xl font-bold text-white">ARISE Command Center</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSyncNotion}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Sync Notion CMS
          </button>
          <button
            onClick={() => loadStats(password)}
            className="px-3 py-2 rounded border border-slate-800 text-slate-300 hover:border-sky-400 text-sm cursor-pointer"
          >
            Rafraîchir
          </button>
        </div>
      </header>

      {syncMsg && <div className="system-panel px-4 py-2.5 text-xs font-mono text-sky-300">{syncMsg}</div>}

      {data && (
        <>
          <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KpiCard icon={Eye} label="Visites Web" value={data.kpis.totalVisits} />
            <KpiCard icon={Download} label="Clics APK" value={data.kpis.totalDownloads} />
            <KpiCard
              icon={Users}
              label="Joueurs (Vérifiés)"
              value={`${data.kpis.totalHunters} (${data.kpis.verifiedHunters})`}
            />
            <KpiCard icon={Activity} label="DAU / MAU" value={`${data.kpis.dau} / ${data.kpis.mau}`} />
            <KpiCard icon={ShieldCheck} label="Conv. Visite → Joueur" value={`${data.kpis.conversionRate}%`} />
            <KpiCard icon={Activity} label="Séances loggées" value={data.kpis.totalWorkouts} />
            <div className="system-panel p-4 col-span-2">
              <p className="text-xs font-mono text-slate-400 mb-2">LANGUES JOUEURS</p>
              <div className="flex flex-wrap gap-3">
                {data.langs.map((l) => (
                  <span key={l.lang} className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 font-mono text-xs">
                    {l.lang.toUpperCase()}: <strong className="text-sky-400">{l.count}</strong>
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section className="grid md:grid-cols-3 gap-4">
            <div className="system-panel p-4">
              <h2 className="font-mono text-xs text-sky-400 mb-3 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" /> TOP PAYS
              </h2>
              <ul className="space-y-1.5 text-sm">
                {data.countries.map((c) => (
                  <li key={c.country} className="flex justify-between">
                    <span className="text-slate-300">{c.country}</span>
                    <span className="font-mono text-sky-400 tabular-nums">{c.count}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="system-panel p-4">
              <h2 className="font-mono text-xs text-sky-400 mb-3">TOP VILLES</h2>
              <ul className="space-y-1.5 text-sm">
                {data.cities.map((c, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span className="text-slate-300 truncate pr-2">
                      {c.city} ({c.country})
                    </span>
                    <span className="font-mono text-sky-400 tabular-nums">{c.count}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="system-panel p-4">
              <h2 className="font-mono text-xs text-sky-400 mb-3">SOURCES MARKETING (?ref=)</h2>
              <ul className="space-y-1.5 text-sm">
                {data.sources.map((s) => (
                  <li key={s.ref_source} className="flex justify-between">
                    <span className="text-slate-300">{s.ref_source}</span>
                    <span className="font-mono text-violet-400 tabular-nums">{s.visits}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="system-panel p-4 overflow-x-auto">
            <h2 className="font-mono text-xs text-sky-400 mb-3">DERNIÈRES INSCRIPTIONS & ACTIVITÉS</h2>
            <table className="w-full text-left text-xs font-mono">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 pr-3">Chasseur</th>
                  <th className="py-2 pr-3">Rang/Lv</th>
                  <th className="py-2 pr-3">Langue</th>
                  <th className="py-2 pr-3">Pays / Ville</th>
                  <th className="py-2 pr-3">Source</th>
                  <th className="py-2 pr-3">Appareil</th>
                  <th className="py-2">Inscription</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900">
                {data.recentHunters.map((h) => (
                  <tr key={h.id} className="text-slate-300">
                    <td className="py-2 pr-3">
                      <div className="font-semibold text-white">{h.name}</div>
                      <div className="text-[11px] text-slate-500">{h.email || 'Invité'}</div>
                    </td>
                    <td className="py-2 pr-3">
                      <span className="text-violet-400">{h.rank_code}</span> · Lv.{h.level}
                    </td>
                    <td className="py-2 pr-3 uppercase">{h.lang}</td>
                    <td className="py-2 pr-3">
                      {h.country} · {h.city}
                    </td>
                    <td className="py-2 pr-3 text-sky-400">{h.ref_source}</td>
                    <td className="py-2 pr-3 text-slate-400">{h.device_model}</td>
                    <td className="py-2 text-slate-400 tabular-nums">
                      {new Date(h.created_at).toLocaleString('fr-FR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </main>
  );
}

function KpiCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string | number }) {
  return (
    <div className="system-panel p-4">
      <div className="flex items-center justify-between text-slate-400 mb-1">
        <span className="text-xs font-mono">{label}</span>
        <Icon className="w-4 h-4 text-sky-400" />
      </div>
      <div className="text-2xl font-bold text-white font-mono tabular-nums">{value}</div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, Shield, Flame, Trophy, Sparkles, Lock } from 'lucide-react';

type Lang = 'fr' | 'ko' | 'mn';

const COPY: Record<
  Lang,
  {
    tag: string;
    title: string;
    subtitle: string;
    cta: string;
    ctaNote: string;
    features: { title: string; desc: string }[];
    admin: string;
  }
> = {
  fr: {
    tag: '[ SYSTEM — ÉVEIL DU CHASSEUR ]',
    title: 'Transforme chaque séance en montée de niveau.',
    subtitle:
      'Quêtes quotidiennes, 8 Rangs de E à SSS, mode hors-ligne pour la salle et Protocole de Réhabilitation si tu es blessé.',
    cta: 'Télécharger l’APK Android',
    ctaNote: 'Gratuit · 100% hors-ligne · Mises à jour automatiques',
    features: [
      { title: 'Rangs E → SSS', desc: 'Débloque les Épreuves de Promotion aux paliers de niveau et gagne des titres rares.' },
      { title: 'Quête de Pénalité & Stase ❄️', desc: 'Sauve ton streak en cas de pépin, ou gèle ta flamme si tu es malade.' },
      { title: 'Rituel Quest Clear', desc: 'Points de stats STR/AGI/VIT/END à distribuer au pouce + coffres mystères.' },
    ],
    admin: 'Console CEO',
  },
  ko: {
    tag: '[ 시스템 — 헌터 각성 ]',
    title: '모든 운동을 레벨업으로 바꾸세요.',
    subtitle: '일일 퀘스트, E~SSS 8개 등급 승급전, 오프라인 헬스장 모드 및 부상 재활 프로토콜 지원.',
    cta: 'Android APK 다운로드',
    ctaNote: '무료 · 오프라인 지원 · 자동 OTA 업데이트',
    features: [
      { title: 'E → SSS 등급', desc: '레벨 달성 시 승급전을 통해 상위 랭크와 희귀 칭호를 획득하세요.' },
      { title: '페널티 퀘스트 & 동결 ❄️', desc: '스트릭을 구출하거나 부상·질병 시 불꽃을 안전하게 보호하세요.' },
      { title: '퀘스트 클리어 보상', desc: 'STR/AGI/VIT/END 스탯 직접 배분 및 축복 상자 오픈.' },
    ],
    admin: 'CEO 콘솔',
  },
  mn: {
    tag: '[ СИСТЕМ — АНЧИН СЭРЭЛТ ]',
    title: 'Бэлтгэл бүрийг түвшин ахиулах тоглоом болго.',
    subtitle: 'Өдрийн даалгавар, E-ээс SSS хүртэлх 8 зэрэглэл, офлайн горим болон бэртлийн үеийн хамгаалалт.',
    cta: 'Android APK татах',
    ctaNote: 'Үнэгүй · Офлайн ажиллана · Автомат шинэчлэлт',
    features: [
      { title: 'E → SSS Зэрэглэл', desc: 'Түвшин ахих бүрд шалгалт өгч шинэ цол, хүч нэмээрэй.' },
      { title: 'Шийтгэл & Хөлдөөлт ❄️', desc: 'Өвдсөн үед цувралаа (Streak) хөлдөөж хамгаалах горим.' },
      { title: 'Шагналт Авдар', desc: 'STR/AGI/VIT/END оноогоо өөрөө хуваарилж авдар нээгээрэй.' },
    ],
    admin: 'CEO самбар',
  },
};

const APK_RELEASE_URL = 'https://github.com/BarsouNyunh/ARISE/releases/latest';

export default function LandingPage() {
  const [lang, setLang] = useState<Lang>('fr');
  const [refSource, setRefSource] = useState('direct');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref') || 'direct';
    setRefSource(ref);
    const browserLang = navigator.language.slice(0, 2);
    const initialLang: Lang = browserLang === 'ko' ? 'ko' : browserLang === 'mn' ? 'mn' : 'fr';
    setLang(initialLang);

    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType: 'page_view', ref, lang: initialLang }),
    }).catch(() => null);
  }, []);

  const handleDownload = () => {
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType: 'apk_download', ref: refSource, lang }),
    }).catch(() => null);
    window.open(APK_RELEASE_URL, '_blank', 'noopener,noreferrer');
  };

  const t = COPY[lang];

  return (
    <main className="min-h-screen flex flex-col justify-between px-4 py-8 max-w-5xl mx-auto w-full">
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="h-3 w-3 rounded-xs bg-sky-400 shadow-[0_0_12px_#38BDF8]" />
          <span className="font-mono font-bold tracking-widest text-sky-400">ARISE</span>
        </div>

        <div className="flex items-center gap-2">
          {(['fr', 'ko', 'mn'] as Lang[]).map((code) => (
            <button
              key={code}
              onClick={() => setLang(code)}
              className={`px-2.5 py-1 text-xs font-mono rounded border transition ${
                lang === code
                  ? 'border-sky-400 bg-sky-400/15 text-sky-300'
                  : 'border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              {code.toUpperCase()}
            </button>
          ))}
          <Link
            href="/admin"
            className="ml-2 inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono text-slate-400 hover:text-sky-300 border border-slate-800 rounded"
          >
            <Lock className="w-3 h-3" />
            {t.admin}
          </Link>
        </div>
      </header>

      <section className="my-14">
        <div className="system-panel p-7 md:p-12">
          <p className="font-mono text-xs md:text-sm text-sky-400 tracking-wider mb-4">{t.tag}</p>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-white max-w-3xl leading-tight">
            {t.title}
          </h1>
          <p className="mt-4 text-slate-300 text-base md:text-lg max-w-2xl leading-relaxed">{t.subtitle}</p>

          <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
            <button
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-md bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold transition cursor-pointer shadow-[0_0_24px_rgba(56,189,248,0.35)]"
            >
              <Download className="w-5 h-5" />
              {t.cta}
            </button>
            <span className="text-xs font-mono text-slate-400">{t.ctaNote}</span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mt-6">
          {[Trophy, Flame, Sparkles].map((Icon, idx) => (
            <div key={idx} className="system-panel p-5">
              <Icon className={`w-5 h-5 mb-3 ${idx === 0 ? 'text-violet-400' : idx === 1 ? 'text-sky-400' : 'text-amber-400'}`} />
              <h2 className="font-semibold text-white mb-1.5">{t.features[idx].title}</h2>
              <p className="text-sm text-slate-400 leading-relaxed">{t.features[idx].desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="flex items-center justify-between text-xs font-mono text-slate-500 border-t border-slate-900 pt-5">
        <span className="flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-sky-500/70" />
          ARISE SYSTEM · FR / KO / MN
        </span>
        <span>v1.0.0</span>
      </footer>
    </main>
  );
}

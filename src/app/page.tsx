'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Video,
  HeartHandshake,
  Sparkles,
  PlayCircle,
  BellRing,
  CalendarDays,
  Globe,
  ShieldCheck,
  Users,
  GraduationCap,
  LayoutDashboard,
  CheckCircle2,
} from 'lucide-react';
import { languages, translations, LangCode } from './lib/translations';

const scheduleCardDict: Record<
  LangCode,
  { title: string; desc: string; badge: string }
> = {
  ar: {
    title: 'جدول الحصص الدراسية',
    desc: 'استعراض الجدول الأسبوعي للحصص والأنشطة التربوية لكل فصل دراسي.',
    badge: 'متاح للجميع',
  },
  en: {
    title: 'Weekly Class Schedule',
    desc: 'View the weekly timetable of lessons and educational activities for each class.',
    badge: 'Public',
  },
  fr: {
    title: 'Emploi du Temps des Cours',
    desc: 'Consultez le programme hebdomadaire des cours et activités éducatives par classe.',
    badge: 'Public',
  },
  de: {
    title: 'Wöchentlicher Stundenplan',
    desc: 'Sehen Sie den wöchentlichen Stunden- und Aktivitätenplan für jede Klasse ein.',
    badge: 'Öffentlich',
  },
  es: {
    title: 'Horario Semanal de Clases',
    desc: 'Consulta el horario semanal de clases y actividades educativas de cada grupo.',
    badge: 'Público',
  },
  tr: {
    title: 'Haftalık Ders Programı',
    desc: 'Her sınıf için haftalık ders ve eğitim etkinlikleri programını inceleyin.',
    badge: 'Herkese Açık',
  },
};

export default function HomePage() {
  const [lang, setLang] = useState<LangCode>('ar');
  const t = translations[lang];
  const sCard = scheduleCardDict[lang];
  const currentDir = languages.find((l) => l.code === lang)?.dir || 'rtl';

  return (
    <div dir={currentDir} className="min-h-screen bg-amber-50/40 text-slate-800 font-sans">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-amber-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Mido Kids Logo"
              className="w-14 h-14 rounded-full object-cover border-2 border-amber-400 shadow-sm"
            />
            <div>
              <h1 className="text-xl font-extrabold text-blue-950">{t.brand}</h1>
              <p className="text-xs text-amber-700 font-medium">{t.subtitle}</p>
            </div>
          </div>

          {/* Language Switcher (6 Languages) & Portals Button */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-amber-100/70 px-3 py-1.5 rounded-full border border-amber-300">
              <Globe className="w-4 h-4 text-blue-900" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as LangCode)}
                className="bg-transparent text-sm font-semibold text-blue-950 focus:outline-none cursor-pointer"
              >
                {languages.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <Link
              href="/dashboard"
              className="bg-blue-950 hover:bg-blue-900 text-amber-300 font-bold px-5 py-2.5 rounded-full text-sm transition shadow-md"
            >
              {t.loginBtn}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 rounded-3xl p-8 md:p-14 text-white shadow-xl flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1 space-y-6">
            <span className="inline-block bg-amber-400/20 text-amber-300 border border-amber-400/40 px-4 py-1.5 rounded-full text-xs font-bold">
              6 Languages • Live Cam • Smart EdTech
            </span>
            <h2 className="text-3xl md:text-5xl font-extrabold leading-tight text-white">
              {t.heroTitle}
            </h2>
            <p className="text-blue-100 text-lg leading-relaxed">{t.heroDesc}</p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/dashboard"
                className="bg-amber-400 hover:bg-amber-300 text-blue-950 font-extrabold px-8 py-3.5 rounded-full shadow-lg transition"
              >
                {t.startBtn}
              </Link>
            </div>
          </div>

          <div className="w-64 h-64 md:w-80 md:h-80 shrink-0 bg-white rounded-full p-3 shadow-2xl border-4 border-amber-400 flex items-center justify-center">
            <img
              src="/logo.png"
              alt="Mido Kids Mascot"
              className="w-full h-full object-contain rounded-full"
            />
          </div>
        </div>
      </section>

      {/* Exceptional Features Section (6 Balanced Cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h3 className="text-2xl md:text-3xl font-extrabold text-center text-blue-950 mb-10">
          {t.featuresTitle}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FeatureCard
            icon={<Video className="w-7 h-7 text-red-600" />}
            title={t.f1Title}
            desc={t.f1Desc}
            badge="VIP"
          />
          <FeatureCard
            icon={<HeartHandshake className="w-7 h-7 text-emerald-600" />}
            title={t.f2Title}
            desc={t.f2Desc}
          />
          <FeatureCard
            icon={<Sparkles className="w-7 h-7 text-amber-500" />}
            title={t.f3Title}
            desc={t.f3Desc}
          />
          <FeatureCard
            icon={<PlayCircle className="w-7 h-7 text-blue-600" />}
            title={t.f4Title}
            desc={t.f4Desc}
          />
          <FeatureCard
            icon={<BellRing className="w-7 h-7 text-purple-600" />}
            title={t.f5Title}
            desc={t.f5Desc}
          />
          <Link href="/dashboard#schedule" className="block group">
            <FeatureCard
              icon={<CalendarDays className="w-7 h-7 text-amber-600" />}
              title={sCard.title}
              desc={sCard.desc}
              badge={sCard.badge}
              badgeColor="bg-emerald-100 text-emerald-800"
              highlight
            />
          </Link>
        </div>
      </section>

      {/* Subscription Plans (Monetization Model) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h3 className="text-2xl md:text-3xl font-extrabold text-center text-blue-950 mb-10">
          {t.plansTitle}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Basic Plan */}
          <div className="bg-white rounded-3xl p-8 border-2 border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <h4 className="text-xl font-extrabold text-blue-950 mb-2">{t.basicPlan}</h4>
              <p className="text-slate-600 text-sm mb-6">{t.basicDesc}</p>
              <ul className="space-y-3 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" /> {t.f2Title}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" /> {t.f3Title}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" /> {t.f4Title}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" /> {t.f5Title}
                </li>
              </ul>
            </div>
          </div>

          {/* VIP Live Cam Plan */}
          <div className="bg-gradient-to-b from-amber-50 to-white rounded-3xl p-8 border-2 border-amber-400 shadow-lg flex flex-col justify-between relative">
            <span className="absolute -top-3.5 bg-amber-400 text-blue-950 text-xs font-extrabold px-4 py-1 rounded-full">
              LIVE CAM ACCESS
            </span>
            <div>
              <h4 className="text-xl font-extrabold text-blue-950 mb-2">{t.vipPlan}</h4>
              <p className="text-slate-600 text-sm mb-6">{t.vipDesc}</p>
              <ul className="space-y-3 text-sm text-slate-800 font-medium">
                <li className="flex items-center gap-2 text-red-700 font-bold">
                  <Video className="w-5 h-5 text-red-600" /> {t.f1Title}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-amber-600" /> {t.basicPlan}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Portals Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-20">
        <h3 className="text-2xl font-extrabold text-center text-blue-950 mb-8">{t.portalsTitle}</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <PortalCard href="/dashboard?role=admin" icon={<LayoutDashboard />} title={t.adminPortal} />
          <PortalCard href="/dashboard?role=teacher" icon={<Users />} title={t.teacherPortal} />
          <PortalCard href="/dashboard?role=parent" icon={<ShieldCheck />} title={t.parentPortal} />
          <PortalCard href="/dashboard?role=student" icon={<GraduationCap />} title={t.studentPortal} />
        </div>
      </section>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  desc,
  badge,
  badgeColor = 'bg-red-100 text-red-700',
  highlight = false,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  badge?: string;
  badgeColor?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`bg-white p-6 rounded-2xl border shadow-sm hover:shadow-md transition relative h-full ${
        highlight
          ? 'border-amber-300 group-hover:border-blue-950 cursor-pointer'
          : 'border-amber-100'
      }`}
    >
      {badge && (
        <span
          className={`absolute top-4 end-4 text-xs font-extrabold px-2.5 py-0.5 rounded-full ${badgeColor}`}
        >
          {badge}
        </span>
      )}
      <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h4 className="text-lg font-bold text-blue-950 mb-2">{title}</h4>
      <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
    </div>
  );
}

function PortalCard({
  href,
  icon,
  title,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <Link
      href={href}
      className="bg-white hover:bg-blue-950 hover:text-white text-blue-950 p-6 rounded-2xl border border-amber-200 shadow-sm flex flex-col items-center justify-center gap-3 transition group"
    >
      <div className="p-3 rounded-full bg-amber-100 text-blue-950 group-hover:bg-amber-400 transition">
        {icon}
      </div>
      <span className="font-bold text-sm text-center">{title}</span>
    </Link>
  );
}
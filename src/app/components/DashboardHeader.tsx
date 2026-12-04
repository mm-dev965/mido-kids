"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Globe,
  LogOut,
  Shield,
  BookOpen,
  Video,
  Sparkles,
} from "lucide-react";

export type Language = "ar" | "en" | "fr" | "de" | "es" | "tr";
export type Role = "admin" | "teacher" | "parent" | "student";

interface DashboardHeaderProps {
  lang: Language;
  setLang: (lang: Language) => void;
  activeRole: Role;
  onSelectRole: (role: Role) => void;
  isAuthenticated: boolean;
  onLogout: () => void;
  labels: {
    connected: string;
    logout: string;
    admin: string;
    teacher: string;
    parent: string;
    student: string;
  };
}

export default function DashboardHeader({
  lang,
  setLang,
  activeRole,
  onSelectRole,
  isAuthenticated,
  onLogout,
  labels,
}: DashboardHeaderProps) {
  const navTabs: { id: Role; label: string; icon: React.ElementType }[] = [
    { id: "admin", label: labels.admin, icon: Shield },
    { id: "teacher", label: labels.teacher, icon: BookOpen },
    { id: "parent", label: labels.parent, icon: Video },
    { id: "student", label: labels.student, icon: Sparkles },
  ];

  return (
    <header className="bg-blue-950 text-white shadow-lg border-b border-amber-400/30 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* الشعار واسم المنصة */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-amber-400 hover:text-amber-300 transition"
            title="Home"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <img
            src="/logo.png"
            alt="Mido Kids"
            className="w-10 h-10 rounded-full bg-white p-0.5"
          />
          <div>
            <h1 className="font-bold text-base md:text-lg text-amber-400 leading-tight">
              Mido Kids Smart
            </h1>
            <p className="text-[11px] text-blue-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
              {labels.connected}
            </p>
          </div>
        </div>

        {/* أقسام التبويب في الهيدر */}
        <nav className="flex items-center gap-1.5 bg-blue-900/70 p-1.5 rounded-2xl border border-blue-800/80 order-3 lg:order-2 w-full lg:w-auto justify-center">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeRole === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectRole(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  isActive
                    ? "bg-amber-400 text-blue-950 shadow-sm"
                    : "text-blue-100 hover:bg-blue-800/80 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* اللغات وزر الخروج */}
        <div className="flex items-center gap-1.5 flex-wrap order-2 lg:order-3">
          <Globe className="w-4 h-4 text-amber-400" />
          {(["ar", "en", "fr", "de", "es", "tr"] as Language[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className={`px-2 py-1 rounded text-xs font-bold uppercase transition ${
                lang === l
                  ? "bg-amber-400 text-blue-950"
                  : "bg-blue-900 text-blue-200 hover:bg-blue-800"
              }`}
            >
              {l}
            </button>
          ))}

          {isAuthenticated && (
            <button
              type="button"
              onClick={onLogout}
              className="ms-1.5 px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 flex items-center gap-1 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{labels.logout}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
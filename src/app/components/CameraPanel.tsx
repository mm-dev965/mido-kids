"use client";

import React, { useState, useEffect } from "react";
import {
  Video,
  VideoOff,
  Lock,
  Save,
  Radio,
  Sparkles,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { AVAILABLE_CLASSES, Student, calculateRemainingDays } from "../lib/dashboardData";
import { Language } from "./DashboardHeader";

export interface ClassCamera {
  id?: string;
  class_name: string;
  camera_label: string;
  stream_url: string;
  is_online: boolean;
}

interface CameraPanelProps {
  lang: Language;
  mode: "admin" | "parent";
  student?: Student;
}

const cameraLabels: Record<
  Language,
  {
    adminTitle: string;
    parentTitle: string;
    selectClass: string;
    camLabel: string;
    streamUrl: string;
    useSimulator: string;
    onlineStatus: string;
    offlineStatus: string;
    saveBtn: string;
    savedMsg: string;
    liveBadge: string;
    simulatorBadge: string;
    lockedTitle: string;
    lockedDesc: string;
    offlineMsg: string;
    watermarkPrefix: string;
  }
> = {
  ar: {
    adminTitle: "إدارة كاميرات الفصول والبث المباشر (VIP)",
    parentTitle: "البث المباشر لكاميرا الفصل",
    selectClass: "اختر الفصل:",
    camLabel: "اسم الكاميرا (مثال: CAM-01)",
    streamUrl: "رابط البث أو simulator://...",
    useSimulator: "تفعيل المحاكي التجريبي",
    onlineStatus: "البث نشط (متاح لأولياء الأمور)",
    offlineStatus: "البث متوقف مؤقتاً",
    saveBtn: "حفظ إعدادات الكاميرا",
    savedMsg: "تم تحديث الكاميرا بنجاح!",
    liveBadge: "مباشر LIVE",
    simulatorBadge: "وضع المحاكاة التفاعلية",
    lockedTitle: "الكاميرا مقفولة — باقة VIP مطلوبة",
    lockedDesc:
      "هذا الطالب مسجل في الباقة الأساسية أو اشتراكه منتهي. يرجى الترقية إلى باقة (VIP + كاميرات) وتفعيل الاشتراك لمشاهدة الفصل مباشرة.",
    offlineMsg: "كاميرا هذا الفصل في وضع الاستعداد حالياً من قِبل الإدارة.",
    watermarkPrefix: "بث مشفر • كود ولي الأمر:",
  },
  en: {
    adminTitle: "Classroom Cameras & Live Stream Manager (VIP)",
    parentTitle: "Live Classroom Camera Feed",
    selectClass: "Select Class:",
    camLabel: "Camera Label (e.g. CAM-01)",
    streamUrl: "Stream URL or simulator://...",
    useSimulator: "Use Live Simulator",
    onlineStatus: "Stream Online (Visible to VIP Parents)",
    offlineStatus: "Stream Offline",
    saveBtn: "Save Camera Settings",
    savedMsg: "Camera updated successfully!",
    liveBadge: "LIVE",
    simulatorBadge: "Interactive Simulator Mode",
    lockedTitle: "Camera Locked — VIP Plan Required",
    lockedDesc:
      "This student is on the Basic plan or has an expired subscription. Upgrade to VIP + Live Cam with an active subscription to watch.",
    offlineMsg: "This classroom camera is currently paused by administration.",
    watermarkPrefix: "Encrypted Stream • Parent Code:",
  },
  fr: {
    adminTitle: "Gestion des Caméras de Classe (VIP)",
    parentTitle: "Caméra en Direct de la Classe",
    selectClass: "Classe :",
    camLabel: "Nom de la caméra",
    streamUrl: "URL du flux ou simulator://...",
    useSimulator: "Activer le Simulateur",
    onlineStatus: "Flux en ligne (Parents VIP)",
    offlineStatus: "Flux hors ligne",
    saveBtn: "Enregistrer",
    savedMsg: "Caméra mise à jour !",
    liveBadge: "EN DIRECT",
    simulatorBadge: "Mode Simulateur Interactif",
    lockedTitle: "Caméra Verrouillée — Forfait VIP Requis",
    lockedDesc:
      "Cet élève est sur le forfait de base ou son abonnement a expiré. Passez au forfait VIP + Caméra.",
    offlineMsg: "La caméra de cette classe est actuellement en pause.",
    watermarkPrefix: "Flux crypté • Code Parent :",
  },
  de: {
    adminTitle: "Klassenzimmer-Kameras & Livestream (VIP)",
    parentTitle: "Live-Kamera des Klassenzimmers",
    selectClass: "Klasse:",
    camLabel: "Kameraname",
    streamUrl: "Stream-URL oder simulator://...",
    useSimulator: "Live-Simulator aktivieren",
    onlineStatus: "Stream Online (VIP-Eltern)",
    offlineStatus: "Stream Offline",
    saveBtn: "Speichern",
    savedMsg: "Kamera gespeichert!",
    liveBadge: "LIVE",
    simulatorBadge: "Interaktiver Simulator-Modus",
    lockedTitle: "Kamera gesperrt — VIP-Paket erforderlich",
    lockedDesc:
      "Dieser Schüler hat das Basispaket oder ein abgelaufenes Abonnement. Bitte auf VIP + Kamera upgraden.",
    offlineMsg: "Die Kamera dieser Klasse ist derzeit pausiert.",
    watermarkPrefix: "Verschlüsselt • Eltern-Code:",
  },
  es: {
    adminTitle: "Gestión de Cámaras de Aula en Vivo (VIP)",
    parentTitle: "Cámara en Vivo del Aula",
    selectClass: "Clase:",
    camLabel: "Nombre de cámara",
    streamUrl: "URL de transmisión o simulator://...",
    useSimulator: "Activar Simulador",
    onlineStatus: "En línea (Padres VIP)",
    offlineStatus: "Fuera de línea",
    saveBtn: "Guardar",
    savedMsg: "¡Cámara actualizada!",
    liveBadge: "EN VIVO",
    simulatorBadge: "Modo Simulador Interactivo",
    lockedTitle: "Cámara Bloqueada — Plan VIP Requerido",
    lockedDesc:
      "Este estudiante tiene el plan básico o su suscripción expiró. Actualice al plan VIP + Cámara.",
    offlineMsg: "La cámara de esta aula está pausada por la administración.",
    watermarkPrefix: "Transmisión cifrada • Código:",
  },
  tr: {
    adminTitle: "Sınıf Kameraları ve Canlı Yayın Yönetimi (VIP)",
    parentTitle: "Canlı Sınıf Kamerası",
    selectClass: "Sınıf:",
    camLabel: "Kamera Adı",
    streamUrl: "Yayın URL veya simulator://...",
    useSimulator: "Simülatörü Etkinleştir",
    onlineStatus: "Yayın Aktif (VIP Veliler)",
    offlineStatus: "Yayın Kapalı",
    saveBtn: "Kaydet",
    savedMsg: "Kamera güncellendi!",
    liveBadge: "CANLI",
    simulatorBadge: "Etkileşimli Simülatör Modu",
    lockedTitle: "Kamera Kilitli — VIP Paket Gerekli",
    lockedDesc:
      "Bu öğrenci Temel pakette veya aboneliği sona ermiş. İzlemek için VIP + Kamera paketine geçin.",
    offlineMsg: "Bu sınıfın kamerası şu anda yönetim tarafından duraklatıldı.",
    watermarkPrefix: "Şifreli Yayın • Veli Kodu:",
  },
};

export default function CameraPanel({ lang, mode, student }: CameraPanelProps) {
  const t = cameraLabels[lang];
  const [cameras, setCameras] = useState<ClassCamera[]>([]);
  const [selectedClass, setSelectedClass] = useState(AVAILABLE_CLASSES[1]);
  const [camLabel, setCamLabel] = useState("CAM-02 • KG1 Stars");
  const [streamUrl, setStreamUrl] = useState("simulator://kg1");
  const [isOnline, setIsOnline] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);
  const [clockText, setClockText] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      setClockText(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchCameras = async () => {
    const { data } = await supabase.from("class_cameras").select("*");
    if (data) {
      setCameras(data as ClassCamera[]);
    }
  };

  useEffect(() => {
    fetchCameras();
  }, []);

  useEffect(() => {
    const found = cameras.find((c) => c.class_name === selectedClass);
    if (found) {
      setCamLabel(found.camera_label);
      setStreamUrl(found.stream_url);
      setIsOnline(found.is_online);
    } else {
      setCamLabel(`CAM • ${selectedClass}`);
      setStreamUrl(`simulator://${selectedClass.toLowerCase().replace(/\s+/g, "-")}`);
      setIsOnline(true);
    }
  }, [selectedClass, cameras]);

  const handleSaveCamera = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      class_name: selectedClass,
      camera_label: camLabel.trim() || `CAM • ${selectedClass}`,
      stream_url: streamUrl.trim() || "simulator://live",
      is_online: isOnline,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("class_cameras")
      .upsert(payload, { onConflict: "class_name" });

    if (!error) {
      await fetchCameras();
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    }
  };

  // وضع الإدارة
  if (mode === "admin") {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mt-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <h2 className="text-xl font-bold text-blue-950 flex items-center gap-2">
            <Video className="w-6 h-6 text-rose-600" />
            {t.adminTitle}
          </h2>
          {savedNotice && (
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> {t.savedMsg}
            </span>
          )}
        </div>

        <form
          onSubmit={handleSaveCamera}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200"
        >
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              {t.selectClass}
            </label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-blue-950"
            >
              {AVAILABLE_CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              {t.camLabel}
            </label>
            <input
              type="text"
              value={camLabel}
              onChange={(e) => setCamLabel(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              {t.streamUrl}
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={streamUrl}
                onChange={(e) => setStreamUrl(e.target.value)}
                dir="ltr"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono"
                required
              />
              <button
                type="button"
                onClick={() =>
                  setStreamUrl(
                    `simulator://${selectedClass.toLowerCase().replace(/\s+/g, "-")}`
                  )
                }
                title={t.useSimulator}
                className="px-2.5 py-2 rounded-xl bg-amber-100 text-amber-800 hover:bg-amber-200 text-xs font-bold shrink-0"
              >
                <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-2">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={isOnline}
                onChange={(e) => setIsOnline(e.target.checked)}
                className="w-4 h-4 accent-emerald-600"
              />
              <span>{isOnline ? t.onlineStatus : t.offlineStatus}</span>
            </label>

            <button
              type="submit"
              className="bg-blue-950 text-amber-400 px-4 py-2 rounded-xl font-bold text-sm hover:bg-blue-900 flex items-center justify-center gap-1.5"
            >
              <Save className="w-4 h-4" /> {t.saveBtn}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // وضع ولي الأمر (التحقق من الباقة وصلاحية الاشتراك)
  if (!student) return null;

  const remainingDays = calculateRemainingDays(student);
  const hasVipAccess =
    student.subscription_tier === "vip_camera" &&
    student.subscription_status === "active" &&
    remainingDays > 0;

  const classCam = cameras.find((c) => c.class_name === student.class_name);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold text-blue-950 flex items-center gap-2">
          <Video className="w-6 h-6 text-rose-600" />
          {t.parentTitle} —{" "}
          <span className="text-amber-600">{student.class_name}</span>
        </h2>

        {hasVipAccess && classCam?.is_online && (
          <span className="bg-rose-600 text-white text-xs font-extrabold px-3 py-1 rounded-full flex items-center gap-1.5 animate-pulse">
            <Radio className="w-3.5 h-3.5" /> {t.liveBadge}
          </span>
        )}
      </div>

      {!hasVipAccess ? (
        <div className="bg-slate-900 text-white rounded-2xl p-8 text-center space-y-3 border-2 border-amber-400/40">
          <div className="w-14 h-14 rounded-full bg-amber-400/20 text-amber-400 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-extrabold text-amber-300">
            {t.lockedTitle}
          </h3>
          <p className="text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
            {t.lockedDesc}
          </p>
        </div>
      ) : !classCam || !classCam.is_online ? (
        <div className="bg-slate-100 rounded-2xl p-8 text-center space-y-2 border border-slate-200">
          <VideoOff className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-600">{t.offlineMsg}</p>
        </div>
      ) : (
        <div className="relative rounded-2xl overflow-hidden bg-slate-950 border-2 border-slate-800 shadow-lg">
          {/* شريط بيانات الكاميرا العلوي */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 text-xs text-slate-200 border-b border-slate-800">
            <span className="font-mono font-bold text-amber-400">
              {classCam.camera_label}
            </span>
            <span className="font-mono text-slate-300">{clockText}</span>
          </div>

          {/* شاشة البث (محاكي تفاعلي أو رابط بث مباشر) */}
          {classCam.stream_url.startsWith("simulator://") ? (
            <div className="aspect-video bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 flex flex-col items-center justify-center p-6 text-center relative">
              <div className="w-20 h-20 rounded-full bg-amber-400/15 border-2 border-amber-400/50 flex items-center justify-center mb-4 animate-bounce">
                <Video className="w-10 h-10 text-amber-300" />
              </div>
              <span className="bg-amber-400/20 text-amber-300 border border-amber-400/40 px-3 py-1 rounded-full text-xs font-bold mb-2">
                {t.simulatorBadge}
              </span>
              <h4 className="text-xl md:text-2xl font-extrabold text-white mb-1">
                {student.class_name}
              </h4>
              <p className="text-xs text-blue-200 max-w-md">
                {classCam.camera_label} • HD 720p • 30 FPS
              </p>

              {/* العلامة المائية الأمنية بكود ولي الأمر */}
              <div className="absolute bottom-3 inset-x-4 flex items-center justify-between text-[11px] text-white/60 font-mono bg-black/40 px-3 py-1.5 rounded-lg">
                <span className="flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  {t.watermarkPrefix} {student.access_code}
                </span>
                <span>MIDO KIDS SECURE CAM</span>
              </div>
            </div>
          ) : (
            <div className="aspect-video bg-black relative">
              <iframe
                src={classCam.stream_url}
                className="w-full h-full border-0"
                allow="autoplay; fullscreen"
                title={classCam.camera_label}
              />
              <div className="absolute bottom-3 end-3 text-[11px] text-white/70 font-mono bg-black/60 px-2.5 py-1 rounded">
                {student.access_code}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
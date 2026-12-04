"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Shield,
  Users,
  Video,
  CheckCircle2,
  XCircle,
  Sparkles,
  BookOpen,
  Bell,
  Plus,
  RefreshCw,
  ArrowLeft,
  Lock,
  Unlock,
  Heart,
  Clock,
  Globe,
  Trash2,
  CalendarPlus,
  LogOut,
  KeyRound,
  Copy,
  Check,
} from "lucide-react";
import { supabase } from "../lib/supabase";

type Language = "ar" | "en" | "fr" | "de" | "es" | "tr";
type Role = "admin" | "teacher" | "parent" | "student";

const AVAILABLE_CLASSES = [
  "Nursery - Little Bees",
  "KG1 - Stars",
  "KG2 - Flowers",
  "KG3 - Pioneers",
];

// رموز الدخول للإدارة والمعلمين بصيغة TM-رقمA
const STAFF_CODES = {
  admin: "TM-123A",
  teacher: "TM-456A",
};

// توليد كود الطالب تلقائياً بصيغة TM-رقمA
const generateStudentCode = (): string => {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `TM-${randomNum}A`;
};

const dict: Record<Language, {
  connected: string;
  admin: string;
  teacher: string;
  parent: string;
  student: string;
  loading: string;
  loginTitle: string;
  loginSubtitle: string;
  selectRoleLabel: string;
  passcodePlaceholder: string;
  studentCodePlaceholder: string;
  loginBtn: string;
  logoutBtn: string;
  wrongPasscode: string;
  adminTitle: string;
  studentPlaceholder: string;
  vipOption: string;
  basicOption: string;
  addBtn: string;
  colStudent: string;
  colCode: string;
  colClass: string;
  colTier: string;
  colStatus: string;
  colDays: string;
  colActions: string;
  activeLabel: string;
  suspendedLabel: string;
  daysLeft: string;
  renewBtn: string;
  changeTierBtn: string;
  suspendBtn: string;
  activateBtn: string;
  deleteBtn: string;
  confirmDelete: string;
  teacherTitle: string;
  taskPlaceholder: string;
  sendTaskBtn: string;
  taskDone: string;
  taskPending: string;
  liveTitle: string;
  liveDesc: string;
  camLocked: string;
  camLockedDesc: string;
  prayerTitle: string;
  prayerDesc: string;
  parentTasksTitle: string;
  talentTitle: string;
  talentPlaceholder: string;
  publishTalentBtn: string;
  creatorLabel: string;
  likeBtn: string;
}> = {
  ar: {
    connected: "متصل بقاعدة بيانات Supabase الحية",
    admin: "الإدارة",
    teacher: "المعلم",
    parent: "ولي الأمر",
    student: "الطالب",
    loading: "جاري تحميل البيانات الحية من السحابة...",
    loginTitle: "بوابة الدخول الآمنة - Mido Kids Smart",
    loginSubtitle: "اختر البوابة وأدخل رمز الدخول الخاص بك للمتابعة",
    selectRoleLabel: "نوع الحساب:",
    passcodePlaceholder: "أدخل رمز المرور (مثال: TM-123A)...",
    studentCodePlaceholder: "أدخل كود الطالب الخاص (مثال: TM-4821A)...",
    loginBtn: "تسجيل الدخول",
    logoutBtn: "خروج",
    wrongPasscode: "رمز الدخول غير صحيح، يرجى التأكد والمحاولة مرة أخرى.",
    adminTitle: "إدارة اشتراكات الطلاب والفصول والأكواد",
    studentPlaceholder: "اسم الطالب الجديد...",
    vipOption: "VIP Camera (مع الكاميرا)",
    basicOption: "Basic (الباقة الأساسية)",
    addBtn: "إضافة وحفظ",
    colStudent: "الطالب",
    colCode: "كود الدخول",
    colClass: "الفصل",
    colTier: "الباقة",
    colStatus: "حالة الاشتراك",
    colDays: "الأيام المتبقية",
    colActions: "إجراءات سريعة",
    activeLabel: "نشط",
    suspendedLabel: "موقوف تلقائياً",
    daysLeft: "يوم",
    renewBtn: "+30 يوم",
    changeTierBtn: "تغيير الباقة",
    suspendBtn: "إيقاف",
    activateBtn: "تفعيل",
    deleteBtn: "حذف",
    confirmDelete: "هل أنت متأكد من حذف هذا الطالب نهائياً من قاعدة البيانات؟",
    teacherTitle: "إرسال مهام الشراكة التربوية للبيت",
    taskPlaceholder: "اكتب مهمة سلوكية أو تربوية جديدة للطالب...",
    sendTaskBtn: "إرسال لولي الأمر",
    taskDone: "تم الإنجاز في البيت ✓",
    taskPending: "بانتظار تنفيذ ولي الأمر",
    liveTitle: "البث المباشر المشفر للفصل",
    liveDesc: "البث نشط ومشفر (وضع التجربة المجاني - جاهز للربط بكاميرات IP/HLS عند الإطلاق)",
    camLocked: "البث المباشر غير متاح",
    camLockedDesc: "يرجى التأكد من تفعيل الاشتراك والترقية إلى باقة VIP Camera من بوابة الإدارة.",
    prayerTitle: "تذكير أوقات الصلاة والأنشطة",
    prayerDesc: "حان الآن موعد نشاط الوضوء وصلاة الظهر الجماعية للأطفال.",
    parentTasksTitle: "مهام البيت اليومية (اضغط للتأكيد)",
    talentTitle: "معرض المواهب والإبداعات الطلابية",
    talentPlaceholder: "أضف موهبة جديدة (رسمة، نشيد، قصة قصيرة)...",
    publishTalentBtn: "نشر الموهبة",
    creatorLabel: "المبدع:",
    likeBtn: "تشجيع",
  },
  en: {
    connected: "Supabase Live Database Connected",
    admin: "Admin",
    teacher: "Teacher",
    parent: "Parent",
    student: "Student",
    loading: "Loading live cloud data...",
    loginTitle: "Secure Portal Login - Mido Kids Smart",
    loginSubtitle: "Select your role and enter your personal access code",
    selectRoleLabel: "Account Role:",
    passcodePlaceholder: "Enter passcode (e.g. TM-123A)...",
    studentCodePlaceholder: "Enter student code (e.g. TM-4821A)...",
    loginBtn: "Sign In",
    logoutBtn: "Logout",
    wrongPasscode: "Invalid access code, please check and try again.",
    adminTitle: "Manage Student Subscriptions, Classes & Access Codes",
    studentPlaceholder: "New student name...",
    vipOption: "VIP Camera (Live Stream)",
    basicOption: "Basic Plan",
    addBtn: "Add & Save",
    colStudent: "Student",
    colCode: "Access Code",
    colClass: "Class",
    colTier: "Plan",
    colStatus: "Subscription Status",
    colDays: "Days Left",
    colActions: "Quick Actions",
    activeLabel: "Active",
    suspendedLabel: "Auto-Suspended",
    daysLeft: "days",
    renewBtn: "+30 Days",
    changeTierBtn: "Switch Plan",
    suspendBtn: "Suspend",
    activateBtn: "Activate",
    deleteBtn: "Delete",
    confirmDelete: "Are you sure you want to permanently delete this student?",
    teacherTitle: "Send Home-School Behavioral Tasks",
    taskPlaceholder: "Write a new behavioral or educational task...",
    sendTaskBtn: "Send to Parent",
    taskDone: "Completed at Home ✓",
    taskPending: "Pending Parent Action",
    liveTitle: "Encrypted Classroom Live Stream",
    liveDesc: "Stream is active & encrypted (Free sandbox mode - ready for IP/HLS cameras)",
    camLocked: "Live Stream Unavailable",
    camLockedDesc: "Please ensure subscription is active and upgraded to VIP Camera in Admin.",
    prayerTitle: "Prayer & Activity Reminder",
    prayerDesc: "Time for Wudu practice and group Dhuhr prayer with the children.",
    parentTasksTitle: "Daily Home Tasks (Click to Confirm)",
    talentTitle: "Student Talents & Creativity Gallery",
    talentPlaceholder: "Add a new talent (drawing, song, short story)...",
    publishTalentBtn: "Publish Talent",
    creatorLabel: "Creator:",
    likeBtn: "Cheer",
  },
  fr: {
    connected: "Base de données Supabase connectée",
    admin: "Administration",
    teacher: "Enseignant",
    parent: "Parent",
    student: "Élève",
    loading: "Chargement des données en direct...",
    loginTitle: "Connexion Sécurisée - Mido Kids Smart",
    loginSubtitle: "Choisissez votre rôle et entrez votre code d'accès",
    selectRoleLabel: "Rôle :",
    passcodePlaceholder: "Code d'accès (ex: TM-123A)...",
    studentCodePlaceholder: "Code de l'élève (ex: TM-4821A)...",
    loginBtn: "Se connecter",
    logoutBtn: "Déconnexion",
    wrongPasscode: "Code d'accès incorrect.",
    adminTitle: "Gestion des abonnements, classes et codes",
    studentPlaceholder: "Nom du nouvel élève...",
    vipOption: "Caméra VIP (Direct)",
    basicOption: "Forfait Basique",
    addBtn: "Ajouter",
    colStudent: "Élève",
    colCode: "Code d'accès",
    colClass: "Classe",
    colTier: "Forfait",
    colStatus: "Statut",
    colDays: "Jours restants",
    colActions: "Actions",
    activeLabel: "Actif",
    suspendedLabel: "Suspendu",
    daysLeft: "jours",
    renewBtn: "+30 Jours",
    changeTierBtn: "Changer forfait",
    suspendBtn: "Suspendre",
    activateBtn: "Activer",
    deleteBtn: "Supprimer",
    confirmDelete: "Voulez-vous vraiment supprimer définitivement cet élève ?",
    teacherTitle: "Envoyer des tâches éducatives à la maison",
    taskPlaceholder: "Écrire une nouvelle tâche éducative...",
    sendTaskBtn: "Envoyer",
    taskDone: "Accompli à la maison ✓",
    taskPending: "En attente du parent",
    liveTitle: "Diffusion en direct cryptée de la classe",
    liveDesc: "Flux actif et crypté (Mode démo gratuit - prêt pour caméras IP/HLS)",
    camLocked: "Direct indisponible",
    camLockedDesc: "Veuillez activer l'abonnement VIP Caméra depuis l'administration.",
    prayerTitle: "Rappel de prière et d'activités",
    prayerDesc: "C'est l'heure des ablutions et de la prière collective.",
    parentTasksTitle: "Tâches quotidiennes à la maison",
    talentTitle: "Galerie des talents des élèves",
    talentPlaceholder: "Ajouter un talent (dessin, chant, histoire)...",
    publishTalentBtn: "Publier",
    creatorLabel: "Créateur :",
    likeBtn: "Encourager",
  },
  de: {
    connected: "Supabase Live-Datenbank verbunden",
    admin: "Verwaltung",
    teacher: "Lehrer",
    parent: "Eltern",
    student: "Schüler",
    loading: "Live-Daten werden geladen...",
    loginTitle: "Sicherer Login - Mido Kids Smart",
    loginSubtitle: "Rolle wählen und Zugangscode eingeben",
    selectRoleLabel: "Kontotyp:",
    passcodePlaceholder: "Zugangscode (z.B. TM-123A)...",
    studentCodePlaceholder: "Schülercode (z.B. TM-4821A)...",
    loginBtn: "Anmelden",
    logoutBtn: "Abmelden",
    wrongPasscode: "Falscher Zugangscode.",
    adminTitle: "Abonnements, Klassen & Zugangscodes verwalten",
    studentPlaceholder: "Name des neuen Schülers...",
    vipOption: "VIP-Kamera (Live-Stream)",
    basicOption: "Basis-Paket",
    addBtn: "Hinzufügen",
    colStudent: "Schüler",
    colCode: "Zugangscode",
    colClass: "Klasse",
    colTier: "Paket",
    colStatus: "Status",
    colDays: "Resttage",
    colActions: "Aktionen",
    activeLabel: "Aktiv",
    suspendedLabel: "Gesperrt",
    daysLeft: "Tage",
    renewBtn: "+30 Tage",
    changeTierBtn: "Paket ändern",
    suspendBtn: "Sperren",
    activateBtn: "Aktivieren",
    deleteBtn: "Löschen",
    confirmDelete: "Möchten Sie diesen Schüler wirklich dauerhaft löschen?",
    teacherTitle: "Erziehungsaufgaben nach Hause senden",
    taskPlaceholder: "Neue Aufgabe eingeben...",
    sendTaskBtn: "Senden",
    taskDone: "Zuhause erledigt ✓",
    taskPending: "Wartet auf Eltern",
    liveTitle: "Verschlüsselter Klassen-Livestream",
    liveDesc: "Stream ist aktiv & verschlüsselt (Kostenloser Testmodus)",
    camLocked: "Livestream nicht verfügbar",
    camLockedDesc: "Bitte aktivieren Sie das VIP-Kamera-Paket in der Verwaltung.",
    prayerTitle: "Gebets- & Aktivitätserinnerung",
    prayerDesc: "Zeit für das gemeinsame Mittagsgebet der Kinder.",
    parentTasksTitle: "Tägliche Aufgaben zu Hause",
    talentTitle: "Galerie der Schülertalente",
    talentPlaceholder: "Neues Talent hinzufügen (Zeichnung, Lied)...",
    publishTalentBtn: "Veröffentlichen",
    creatorLabel: "Künstler:",
    likeBtn: "Loben",
  },
  es: {
    connected: "Base de datos Supabase conectada",
    admin: "Administración",
    teacher: "Profesor",
    parent: "Padres",
    student: "Estudiante",
    loading: "Cargando datos en vivo...",
    loginTitle: "Acceso Seguro - Mido Kids Smart",
    loginSubtitle: "Seleccione su rol e ingrese su código de acceso",
    selectRoleLabel: "Tipo de cuenta:",
    passcodePlaceholder: "Código de acceso (ej: TM-123A)...",
    studentCodePlaceholder: "Código del estudiante (ej: TM-4821A)...",
    loginBtn: "Iniciar sesión",
    logoutBtn: "Salir",
    wrongPasscode: "Código incorrecto.",
    adminTitle: "Gestión de suscripciones, clases y códigos",
    studentPlaceholder: "Nombre del nuevo estudiante...",
    vipOption: "Cámara VIP (En vivo)",
    basicOption: "Plan Básico",
    addBtn: "Agregar",
    colStudent: "Estudiante",
    colCode: "Código",
    colClass: "Clase",
    colTier: "Plan",
    colStatus: "Estado",
    colDays: "Días restantes",
    colActions: "Acciones",
    activeLabel: "Activo",
    suspendedLabel: "Suspendido",
    daysLeft: "días",
    renewBtn: "+30 Días",
    changeTierBtn: "Cambiar plan",
    suspendBtn: "Suspender",
    activateBtn: "Activar",
    deleteBtn: "Eliminar",
    confirmDelete: "¿Estás seguro de eliminar permanentemente a este estudiante?",
    teacherTitle: "Enviar tareas educativas al hogar",
    taskPlaceholder: "Escribe una nueva tarea educativa...",
    sendTaskBtn: "Enviar",
    taskDone: "Completado en casa ✓",
    taskPending: "Pendiente de los padres",
    liveTitle: "Transmisión en vivo cifrada del aula",
    liveDesc: "Transmisión activa y cifrada (Modo gratuito listo para cámaras IP/HLS)",
    camLocked: "Transmisión no disponible",
    camLockedDesc: "Active la suscripción Cámara VIP en Administración.",
    prayerTitle: "Recordatorio de oración y actividades",
    prayerDesc: "Hora de la oración grupal con los niños.",
    parentTasksTitle: "Tareas diarias en casa",
    talentTitle: "Galería de talentos estudiantiles",
    talentPlaceholder: "Añadir nuevo talento (dibujo, canción)...",
    publishTalentBtn: "Publicar",
    creatorLabel: "Creador:",
    likeBtn: "Apoyar",
  },
  tr: {
    connected: "Supabase Canlı Veritabanı Bağlı",
    admin: "Yönetim",
    teacher: "Öğretmen",
    parent: "Veli",
    student: "Öğrenci",
    loading: "Canlı veriler yükleniyor...",
    loginTitle: "Güvenli Giriş - Mido Kids Smart",
    loginSubtitle: "Rolünüzü seçin ve kişisel erişim kodunuzu girin",
    selectRoleLabel: "Hesap Türü:",
    passcodePlaceholder: "Erişim kodu (Örn: TM-123A)...",
    studentCodePlaceholder: "Öğrenci kodu (Örn: TM-4821A)...",
    loginBtn: "Giriş Yap",
    logoutBtn: "Çıkış",
    wrongPasscode: "Hatalı erişim kodu.",
    adminTitle: "Öğrenci Abonelikleri, Sınıflar ve Erişim Kodları",
    studentPlaceholder: "Yeni öğrenci adı...",
    vipOption: "VIP Kamera (Canlı Yayın)",
    basicOption: "Temel Paket",
    addBtn: "Ekle ve Kaydet",
    colStudent: "Öğrenci",
    colCode: "Erişim Kodu",
    colClass: "Sınıf",
    colTier: "Paket",
    colStatus: "Abonelik Durumu",
    colDays: "Kalan Gün",
    colActions: "Hızlı İşlemler",
    activeLabel: "Aktif",
    suspendedLabel: "Askıya Alındı",
    daysLeft: "gün",
    renewBtn: "+30 Gün",
    changeTierBtn: "Paketi Değiştir",
    suspendBtn: "Durdur",
    activateBtn: "Aktifleştir",
    deleteBtn: "Sil",
    confirmDelete: "Bu öğrenciyi kalıcı olarak silmek istediğinizden emin misiniz?",
    teacherTitle: "Eve Eğitici Görevler Gönder",
    taskPlaceholder: "Yeni bir davranış veya eğitim görevi yazın...",
    sendTaskBtn: "Veliye Gönder",
    taskDone: "Evde Tamamlandı ✓",
    taskPending: "Veli Onayı Bekliyor",
    liveTitle: "Şifreli Sınıf Canlı Yayını",
    liveDesc: "Yayın aktif ve şifreli (Ücretsiz test modu - IP/HLS kameralara hazır)",
    camLocked: "Canlı Yayın Kapalı",
    camLockedDesc: "Lütfen Yönetim panelinden VIP Kamera paketini aktifleştirin.",
    prayerTitle: "Namaz ve Etkinlik Hatırlatıcısı",
    prayerDesc: "Çocuklarla abdest ve öğle namazı etkinliği vakti.",
    parentTasksTitle: "Günlük Ev Görevleri (Onaylamak için tıklayın)",
    talentTitle: "Öğrenci Yetenekleri ve Sanat Galerisi",
    talentPlaceholder: "Yeni yetenek ekle (resim, şarkı, hikaye)...",
    publishTalentBtn: "Yayınla",
    creatorLabel: "Öğrenci:",
    likeBtn: "Alkışla",
  },
};

interface Student {
  id: string;
  full_name: string;
  class_name: string;
  subscription_tier: "basic" | "vip_camera";
  subscription_status: "active" | "suspended";
  expires_in_days: number;
  access_code?: string;
  created_at?: string;
}

interface BehavioralTask {
  id: string;
  student_name: string;
  title: string;
  completed_by_parent: boolean;
}

interface StudentTalent {
  id: string;
  student_name: string;
  title: string;
  media_type: string;
  likes: number;
}

const calculateRemainingDays = (student: Student): number => {
  if (!student.created_at) return Math.max(0, student.expires_in_days);
  const startMs = new Date(student.created_at).getTime();
  if (Number.isNaN(startMs)) return Math.max(0, student.expires_in_days);
  const elapsedDays = Math.floor((Date.now() - startMs) / (1000 * 60 * 60 * 24));
  return Math.max(0, student.expires_in_days - Math.max(0, elapsedDays));
};

export default function DashboardPage() {
  const [lang, setLang] = useState<Language>("ar");
  const [activeRole, setActiveRole] = useState<Role>("admin");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [loginError, setLoginError] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [tasks, setTasks] = useState<BehavioralTask[]>([]);
  const [talents, setTalents] = useState<StudentTalent[]>([]);

  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentClass, setNewStudentClass] = useState("KG1 - Stars");
  const [newStudentTier, setNewStudentTier] = useState<"basic" | "vip_camera">("vip_camera");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTalentTitle, setNewTalentTitle] = useState("");

  const t = dict[lang];
  const currentDir = lang === "ar" ? "rtl" : "ltr";

  const fetchAllData = async () => {
    setLoading(true);
    const [studentsRes, tasksRes, talentsRes] = await Promise.all([
      supabase.from("students").select("*").order("created_at", { ascending: true }),
      supabase.from("behavioral_tasks").select("*").order("created_at", { ascending: false }),
      supabase.from("student_talents").select("*").order("created_at", { ascending: false }),
    ]);

    if (studentsRes.data) {
      const syncedStudents: Student[] = await Promise.all(
        (studentsRes.data as Student[]).map(async (st) => {
          const remaining = calculateRemainingDays(st);
          let updatedSt = { ...st };

          if (!updatedSt.access_code || !updatedSt.access_code.startsWith("TM-")) {
            const generated = generateStudentCode();
            await supabase.from("students").update({ access_code: generated }).eq("id", st.id);
            updatedSt.access_code = generated;
          }

          if (remaining === 0 && updatedSt.subscription_status === "active") {
            await supabase
              .from("students")
              .update({ subscription_status: "suspended" })
              .eq("id", st.id);
            updatedSt.subscription_status = "suspended";
          }
          return updatedSt;
        })
      );
      setStudents(syncedStudents);
      if (syncedStudents.length > 0 && !selectedStudentId) {
        setSelectedStudentId(syncedStudents[0].id);
      }
    }
    if (tasksRes.data) setTasks(tasksRes.data);
    if (talentsRes.data) setTalents(talentsRes.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = passcodeInput.trim().toUpperCase();

    if (activeRole === "admin" && entered === STAFF_CODES.admin) {
      setIsAuthenticated(true);
      setLoginError(false);
      setPasscodeInput("");
      return;
    }

    if (activeRole === "teacher" && entered === STAFF_CODES.teacher) {
      setIsAuthenticated(true);
      setLoginError(false);
      setPasscodeInput("");
      return;
    }

    if (activeRole === "parent" || activeRole === "student") {
      const matchedStudent = students.find(
        (s) => s.access_code && s.access_code.toUpperCase() === entered
      );
      if (matchedStudent) {
        setSelectedStudentId(matchedStudent.id);
        setIsAuthenticated(true);
        setLoginError(false);
        setPasscodeInput("");
        return;
      }
    }

    setLoginError(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPasscodeInput("");
    setLoginError(false);
  };

  const handleCopyCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;
    const newCode = generateStudentCode();
    const { data, error } = await supabase
      .from("students")
      .insert([
        {
          full_name: newStudentName,
          class_name: newStudentClass,
          subscription_tier: newStudentTier,
          subscription_status: "active",
          expires_in_days: 30,
          access_code: newCode,
        },
      ])
      .select();

    if (!error && data) {
      setStudents([...students, data[0]]);
      setNewStudentName("");
    }
  };

  const updateStudentClass = async (studentId: string, newClass: string) => {
    const { error } = await supabase
      .from("students")
      .update({ class_name: newClass })
      .eq("id", studentId);

    if (!error) {
      setStudents(
        students.map((s) => (s.id === studentId ? { ...s, class_name: newClass } : s))
      );
    }
  };

  const updateStudentDays = async (studentId: string, desiredRemainingDays: number) => {
    const validDays = Math.max(0, desiredRemainingDays);
    const newStatus = validDays === 0 ? "suspended" : "active";
    const nowIso = new Date().toISOString();

    const { error } = await supabase
      .from("students")
      .update({
        expires_in_days: validDays,
        subscription_status: newStatus,
        created_at: nowIso,
      })
      .eq("id", studentId);

    if (!error) {
      setStudents(
        students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                expires_in_days: validDays,
                subscription_status: newStatus,
                created_at: nowIso,
              }
            : s
        )
      );
    }
  };

  const toggleStudentStatus = async (student: Student) => {
    const newStatus = student.subscription_status === "active" ? "suspended" : "active";
    const remaining = calculateRemainingDays(student);
    const updates: Partial<Student> = { subscription_status: newStatus };

    if (newStatus === "active" && remaining === 0) {
      updates.expires_in_days = 30;
      updates.created_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from("students")
      .update(updates)
      .eq("id", student.id);

    if (!error) {
      setStudents(
        students.map((s) => (s.id === student.id ? { ...s, ...updates } : s))
      );
    }
  };

  const toggleStudentTier = async (student: Student) => {
    const newTier = student.subscription_tier === "basic" ? "vip_camera" : "basic";
    const { error } = await supabase
      .from("students")
      .update({ subscription_tier: newTier })
      .eq("id", student.id);

    if (!error) {
      setStudents(
        students.map((s) => (s.id === student.id ? { ...s, subscription_tier: newTier } : s))
      );
    }
  };

  const handleDeleteStudent = async (studentId: string) => {
    if (!window.confirm(t.confirmDelete)) return;
    const { error } = await supabase.from("students").delete().eq("id", studentId);

    if (!error) {
      setStudents(students.filter((s) => s.id !== studentId));
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const targetStudent = students.find((s) => s.id === selectedStudentId) || students[0];
    const { data, error } = await supabase
      .from("behavioral_tasks")
      .insert([
        {
          student_name: targetStudent?.full_name || "يوسف أحمد",
          title: newTaskTitle,
          completed_by_parent: false,
        },
      ])
      .select();

    if (!error && data) {
      setTasks([data[0], ...tasks]);
      setNewTaskTitle("");
    }
  };

  const toggleTaskComplete = async (task: BehavioralTask) => {
    const updated = !task.completed_by_parent;
    const { error } = await supabase
      .from("behavioral_tasks")
      .update({ completed_by_parent: updated })
      .eq("id", task.id);

    if (!error) {
      setTasks(tasks.map((item) => (item.id === task.id ? { ...item, completed_by_parent: updated } : item)));
    }
  };

  const handleAddTalent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTalentTitle.trim()) return;
    const targetStudent = students.find((s) => s.id === selectedStudentId) || students[0];
    const { data, error } = await supabase
      .from("student_talents")
      .insert([
        {
          student_name: targetStudent?.full_name || "يوسف أحمد",
          title: newTalentTitle,
          media_type: "Art",
          likes: 1,
        },
      ])
      .select();

    if (!error && data) {
      setTalents([data[0], ...talents]);
      setNewTalentTitle("");
    }
  };

  const handleLikeTalent = async (talent: StudentTalent) => {
    const newLikes = talent.likes + 1;
    const { error } = await supabase
      .from("student_talents")
      .update({ likes: newLikes })
      .eq("id", talent.id);

    if (!error) {
      setTalents(talents.map((item) => (item.id === talent.id ? { ...item, likes: newLikes } : item)));
    }
  };

  const activeParentStudent = students.find((s) => s.id === selectedStudentId) || students[0];

  return (
    <div dir={currentDir} className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-blue-950 text-white shadow-lg border-b border-amber-400/30">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 text-amber-400 hover:text-amber-300">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <img src="/logo.png" alt="Mido Kids" className="w-10 h-10 rounded-full bg-white p-0.5" />
            <div>
              <h1 className="font-bold text-lg text-amber-400">Mido Kids Smart</h1>
              <p className="text-xs text-blue-200 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
                {t.connected}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Globe className="w-4 h-4 text-amber-400" />
            {(["ar", "en", "fr", "de", "es", "tr"] as Language[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-2 py-1 rounded text-xs font-bold uppercase transition ${
                  lang === l ? "bg-amber-400 text-blue-950" : "bg-blue-900 text-blue-200 hover:bg-blue-800"
                }`}
              >
                {l}
              </button>
            ))}

            {isAuthenticated && (
              <button
                onClick={handleLogout}
                className="ms-2 px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" /> {t.logoutBtn}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {!isAuthenticated ? (
          <div className="max-w-md mx-auto bg-white p-8 rounded-3xl shadow-md border border-slate-200">
            <div className="w-14 h-14 rounded-2xl bg-blue-950 text-amber-400 flex items-center justify-center mx-auto mb-4">
              <KeyRound className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-center text-blue-950 mb-1">{t.loginTitle}</h2>
            <p className="text-xs text-center text-slate-500 mb-6">{t.loginSubtitle}</p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">{t.selectRoleLabel}</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "admin", label: t.admin, icon: Shield },
                    { id: "teacher", label: t.teacher, icon: BookOpen },
                    { id: "parent", label: t.parent, icon: Video },
                    { id: "student", label: t.student, icon: Sparkles },
                  ].map((role) => {
                    const Icon = role.icon;
                    const selected = activeRole === role.id;
                    return (
                      <button
                        type="button"
                        key={role.id}
                        onClick={() => {
                          setActiveRole(role.id as Role);
                          setLoginError(false);
                          setPasscodeInput("");
                        }}
                        className={`flex items-center justify-center gap-1.5 p-3 rounded-xl text-xs font-bold border transition ${
                          selected
                            ? "bg-blue-950 text-amber-400 border-amber-400"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{role.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <input
                  type={activeRole === "parent" || activeRole === "student" ? "text" : "password"}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder={
                    activeRole === "parent" || activeRole === "student"
                      ? t.studentCodePlaceholder
                      : t.passcodePlaceholder
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-950 text-sm text-center font-bold tracking-wider uppercase"
                  required
                />
              </div>

              {loginError && (
                <p className="text-xs font-bold text-rose-600 text-center">{t.wrongPasscode}</p>
              )}

              <button
                type="submit"
                className="w-full bg-blue-950 text-amber-400 py-3 rounded-xl font-bold hover:bg-blue-900 transition shadow"
              >
                {t.loginBtn}
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between bg-white px-5 py-3 rounded-2xl border border-slate-200 mb-6 shadow-sm">
              <div className="flex items-center gap-2 font-bold text-blue-950">
                <Shield className="w-5 h-5 text-amber-500" />
                <span>
                  {activeRole === "admin" && t.admin}
                  {activeRole === "teacher" && t.teacher}
                  {activeRole === "parent" && `${t.parent} - ${activeParentStudent?.full_name || ""}`}
                  {activeRole === "student" && `${t.student} - ${activeParentStudent?.full_name || ""}`}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1"
              >
                <LogOut className="w-4 h-4" /> {t.logoutBtn}
              </button>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-blue-950">
                <RefreshCw className="w-10 h-10 animate-spin text-amber-500 mb-3" />
                <p className="font-semibold">{t.loading}</p>
              </div>
            ) : (
              <>
                {activeRole === "admin" && (
                  <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                      <h2 className="text-xl font-bold text-blue-950 mb-4 flex items-center gap-2">
                        <Users className="w-6 h-6 text-amber-500" />
                        {t.adminTitle}
                      </h2>

                      <form onSubmit={handleAddStudent} className="flex flex-wrap gap-3 mb-6 bg-slate-50 p-4 rounded-xl">
                        <input
                          type="text"
                          value={newStudentName}
                          onChange={(e) => setNewStudentName(e.target.value)}
                          placeholder={t.studentPlaceholder}
                          className="flex-1 min-w-[200px] px-4 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-950"
                        />
                        <select
                          value={newStudentClass}
                          onChange={(e) => setNewStudentClass(e.target.value)}
                          className="px-4 py-2 rounded-xl border border-slate-300 bg-white font-medium"
                        >
                          {AVAILABLE_CLASSES.map((cls) => (
                            <option key={cls} value={cls}>
                              {cls}
                            </option>
                          ))}
                        </select>
                        <select
                          value={newStudentTier}
                          onChange={(e) => setNewStudentTier(e.target.value as "basic" | "vip_camera")}
                          className="px-4 py-2 rounded-xl border border-slate-300 bg-white font-medium"
                        >
                          <option value="vip_camera">{t.vipOption}</option>
                          <option value="basic">{t.basicOption}</option>
                        </select>
                        <button
                          type="submit"
                          className="bg-blue-950 text-amber-400 px-6 py-2 rounded-xl font-bold hover:bg-blue-900 flex items-center gap-2"
                        >
                          <Plus className="w-4 h-4" />
                          {t.addBtn}
                        </button>
                      </form>

                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-slate-100 text-slate-700">
                              <th className="p-3 text-start">{t.colStudent}</th>
                              <th className="p-3 text-start">{t.colCode}</th>
                              <th className="p-3 text-start">{t.colClass}</th>
                              <th className="p-3 text-start">{t.colTier}</th>
                              <th className="p-3 text-start">{t.colStatus}</th>
                              <th className="p-3 text-start">{t.colDays}</th>
                              <th className="p-3 text-start">{t.colActions}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {students.map((st) => {
                              const remainingDays = calculateRemainingDays(st);
                              return (
                                <tr key={st.id} className="hover:bg-slate-50">
                                  <td className="p-3 font-bold text-blue-950">{st.full_name}</td>
                                  <td className="p-3">
                                    <button
                                      type="button"
                                      onClick={() => st.access_code && handleCopyCode(st.id, st.access_code)}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-blue-950 font-mono text-xs font-bold border border-slate-300"
                                      title="نسخ كود الطالب"
                                    >
                                      <span>{st.access_code || "..."}</span>
                                      {copiedId === st.id ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5 text-slate-500" />
                                      )}
                                    </button>
                                  </td>
                                  <td className="p-3">
                                    <select
                                      value={st.class_name}
                                      onChange={(e) => updateStudentClass(st.id, e.target.value)}
                                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold focus:outline-none focus:border-blue-950 cursor-pointer"
                                    >
                                      {!AVAILABLE_CLASSES.includes(st.class_name) && (
                                        <option value={st.class_name}>{st.class_name}</option>
                                      )}
                                      {AVAILABLE_CLASSES.map((cls) => (
                                        <option key={cls} value={cls}>
                                          {cls}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                  <td className="p-3">
                                    <button
                                      onClick={() => toggleStudentTier(st)}
                                      title={t.changeTierBtn}
                                      className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                                        st.subscription_tier === "vip_camera"
                                          ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                                          : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                                      }`}
                                    >
                                      {st.subscription_tier === "vip_camera" ? "VIP Camera" : "Basic"}
                                    </button>
                                  </td>
                                  <td className="p-3">
                                    <button
                                      onClick={() => toggleStudentStatus(st)}
                                      className="cursor-pointer"
                                    >
                                      {st.subscription_status === "active" && remainingDays > 0 ? (
                                        <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1 rounded-full text-xs font-bold">
                                          <CheckCircle2 className="w-3.5 h-3.5" /> {t.activeLabel}
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1 rounded-full text-xs font-bold">
                                          <XCircle className="w-3.5 h-3.5" /> {t.suspendedLabel}
                                        </span>
                                      )}
                                    </button>
                                  </td>
                                  <td className="p-3">
                                    <div className="inline-flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-lg">
                                      <button
                                        type="button"
                                        onClick={() => updateStudentDays(st.id, remainingDays - 1)}
                                        className="w-6 h-6 rounded bg-white border border-slate-300 text-slate-700 font-bold hover:bg-slate-200"
                                      >
                                        -
                                      </button>
                                      <span className="min-w-[52px] text-center text-xs font-bold text-blue-950">
                                        {remainingDays} {t.daysLeft}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => updateStudentDays(st.id, remainingDays + 1)}
                                        className="w-6 h-6 rounded bg-white border border-slate-300 text-slate-700 font-bold hover:bg-slate-200"
                                      >
                                        +
                                      </button>
                                    </div>
                                  </td>
                                  <td className="p-3 flex flex-wrap gap-2">
                                    <button
                                      onClick={() => updateStudentDays(st.id, remainingDays + 30)}
                                      className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 flex items-center gap-1"
                                    >
                                      <CalendarPlus className="w-3 h-3" /> {t.renewBtn}
                                    </button>
                                    <button
                                      onClick={() => toggleStudentTier(st)}
                                      className="px-3 py-1 rounded-lg bg-blue-100 text-blue-900 text-xs font-semibold hover:bg-blue-200"
                                    >
                                      {t.changeTierBtn}
                                    </button>
                                    <button
                                      onClick={() => toggleStudentStatus(st)}
                                      className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                                        st.subscription_status === "active"
                                          ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                                          : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                      }`}
                                    >
                                      {st.subscription_status === "active" ? (
                                        <>
                                          <Lock className="w-3 h-3" /> {t.suspendBtn}
                                        </>
                                      ) : (
                                        <>
                                          <Unlock className="w-3 h-3" /> {t.activateBtn}
                                        </>
                                      )}
                                    </button>
                                    <button
                                      onClick={() => handleDeleteStudent(st.id)}
                                      className="px-3 py-1 rounded-lg bg-rose-100 text-rose-800 text-xs font-semibold hover:bg-rose-200 flex items-center gap-1"
                                    >
                                      <Trash2 className="w-3 h-3" /> {t.deleteBtn}
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {activeRole === "teacher" && (
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <h2 className="text-xl font-bold text-blue-950 mb-4 flex items-center gap-2">
                      <BookOpen className="w-6 h-6 text-amber-500" />
                      {t.teacherTitle}
                    </h2>
                    <form onSubmit={handleAddTask} className="flex flex-wrap gap-3 mb-6">
                      <select
                        value={selectedStudentId}
                        onChange={(e) => setSelectedStudentId(e.target.value)}
                        className="px-4 py-2 rounded-xl border border-slate-300 bg-white font-semibold text-sm"
                      >
                        {students.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.full_name} ({st.class_name})
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        placeholder={t.taskPlaceholder}
                        className="flex-1 min-w-[200px] px-4 py-2 rounded-xl border border-slate-300"
                      />
                      <button
                        type="submit"
                        className="bg-blue-950 text-amber-400 px-6 py-2 rounded-xl font-bold hover:bg-blue-900"
                      >
                        {t.sendTaskBtn}
                      </button>
                    </form>
                    <div className="space-y-3">
                      {tasks.map((task) => (
                        <div
                          key={task.id}
                          className="p-4 rounded-xl border border-slate-200 flex items-center justify-between"
                        >
                          <div>
                            <p className="font-bold text-blue-950">{task.title}</p>
                            <p className="text-xs text-slate-500">{task.student_name}</p>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              task.completed_by_parent
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {task.completed_by_parent ? t.taskDone : t.taskPending}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeRole === "parent" && (
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                      <h2 className="text-xl font-bold text-blue-950 mb-4 flex items-center gap-2">
                        <Video className="w-6 h-6 text-amber-500" />
                        {t.liveTitle}
                      </h2>
                      {activeParentStudent?.subscription_status === "active" &&
                      calculateRemainingDays(activeParentStudent) > 0 &&
                      activeParentStudent?.subscription_tier === "vip_camera" ? (
                        <div className="bg-blue-950 text-white rounded-xl p-6 text-center space-y-3">
                          <div className="inline-flex items-center gap-2 bg-rose-600 px-3 py-1 rounded-full text-xs font-bold">
                            <span className="w-2 h-2 bg-white rounded-full animate-ping"></span> LIVE STREAM
                          </div>
                          <p className="font-bold text-lg text-amber-400">
                            {activeParentStudent.class_name} - {activeParentStudent.full_name}
                          </p>
                          <p className="text-xs text-blue-200">{t.liveDesc}</p>
                        </div>
                      ) : (
                        <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-center space-y-2">
                          <Lock className="w-8 h-8 text-rose-600 mx-auto" />
                          <p className="font-bold text-rose-900">{t.camLocked}</p>
                          <p className="text-xs text-rose-700">{t.camLockedDesc}</p>
                        </div>
                      )}

                      <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3">
                        <Clock className="w-6 h-6 text-amber-600 shrink-0" />
                        <div>
                          <p className="font-bold text-sm text-blue-950">{t.prayerTitle}</p>
                          <p className="text-xs text-slate-600">{t.prayerDesc}</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                      <h2 className="text-xl font-bold text-blue-950 mb-4 flex items-center gap-2">
                        <Bell className="w-6 h-6 text-amber-500" />
                        {t.parentTasksTitle}
                      </h2>
                      <div className="space-y-3">
                        {tasks
                          .filter(
                            (task) =>
                              !activeParentStudent || task.student_name === activeParentStudent.full_name
                          )
                          .map((task) => (
                            <button
                              key={task.id}
                              onClick={() => toggleTaskComplete(task)}
                              className={`w-full text-start p-4 rounded-xl border transition flex items-center justify-between ${
                                task.completed_by_parent
                                  ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                                  : "bg-slate-50 border-slate-200 hover:border-blue-400"
                              }`}
                            >
                              <span className="font-semibold">{task.title}</span>
                              <CheckCircle2
                                className={`w-6 h-6 ${
                                  task.completed_by_parent ? "text-emerald-600" : "text-slate-300"
                                }`}
                              />
                            </button>
                          ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeRole === "student" && (
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <h2 className="text-xl font-bold text-blue-950 mb-4 flex items-center gap-2">
                      <Sparkles className="w-6 h-6 text-amber-500" />
                      {t.talentTitle}
                    </h2>

                    <form onSubmit={handleAddTalent} className="flex gap-3 mb-6">
                      <input
                        type="text"
                        value={newTalentTitle}
                        onChange={(e) => setNewTalentTitle(e.target.value)}
                        placeholder={t.talentPlaceholder}
                        className="flex-1 px-4 py-2 rounded-xl border border-slate-300"
                      />
                      <button
                        type="submit"
                        className="bg-amber-400 text-blue-950 px-6 py-2 rounded-xl font-bold hover:bg-amber-300"
                      >
                        {t.publishTalentBtn}
                      </button>
                    </form>

                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {talents.map((item) => (
                        <div key={item.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
                          <span className="inline-block px-3 py-1 rounded-full bg-blue-950 text-amber-400 text-xs font-bold">
                            {item.media_type}
                          </span>
                          <h3 className="font-bold text-blue-950">{item.title}</h3>
                          <p className="text-xs text-slate-600">
                            {t.creatorLabel} {item.student_name}
                          </p>
                          <button
                            onClick={() => handleLikeTalent(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-100 text-rose-700 text-xs font-bold hover:bg-rose-200"
                          >
                            <Heart className="w-4 h-4 fill-rose-600" /> {t.likeBtn} ({item.likes})
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
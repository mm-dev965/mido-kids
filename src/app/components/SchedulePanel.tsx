"use client";

import React, { useState, useEffect } from "react";
import { Calendar, Plus, Trash2, Clock, User } from "lucide-react";
import { supabase } from "../lib/supabase";
import { AVAILABLE_CLASSES } from "../lib/dashboardData";
import { Language } from "./DashboardHeader";

export interface ClassScheduleItem {
  id: string;
  class_name: string;
  day_key: string;
  time_slot: string;
  subject_title: string;
  teacher_name: string;
}

interface SchedulePanelProps {
  lang: Language;
  canEdit: boolean;
  defaultClass?: string;
}

const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday"];

const scheduleLabels: Record<
  Language,
  {
    title: string;
    selectClass: string;
    day: string;
    time: string;
    subject: string;
    teacher: string;
    addBtn: string;
    empty: string;
    days: Record<string, string>;
  }
> = {
  ar: {
    title: "جدول الحصص الدراسية والأنشطة الأسبوعي",
    selectClass: "اختر الفصل الدراسي:",
    day: "اليوم",
    time: "الوقت (مثال: 09:00 - 09:45)",
    subject: "اسم الحصة أو النشاط...",
    teacher: "اسم المعلم/ة...",
    addBtn: "إضافة للجدول",
    empty: "لا توجد حصص مسجلة لهذا الفصل حالياً.",
    days: {
      sunday: "الأحد",
      monday: "الإثنين",
      tuesday: "الثلاثاء",
      wednesday: "الأربعاء",
      thursday: "الخميس",
    },
  },
  en: {
    title: "Weekly Class & Activity Schedule",
    selectClass: "Select Class:",
    day: "Day",
    time: "Time (e.g. 09:00 - 09:45)",
    subject: "Subject or Activity...",
    teacher: "Teacher Name...",
    addBtn: "Add to Schedule",
    empty: "No classes scheduled for this class yet.",
    days: {
      sunday: "Sunday",
      monday: "Monday",
      tuesday: "Tuesday",
      wednesday: "Wednesday",
      thursday: "Thursday",
    },
  },
  fr: {
    title: "Emploi du Temps Hebdomadaire de la Classe",
    selectClass: "Choisir la classe :",
    day: "Jour",
    time: "Horaire (ex: 09:00 - 09:45)",
    subject: "Matière ou activité...",
    teacher: "Nom de l'enseignant...",
    addBtn: "Ajouter",
    empty: "Aucun cours programmé pour cette classe.",
    days: {
      sunday: "Dimanche",
      monday: "Lundi",
      tuesday: "Mardi",
      wednesday: "Mercredi",
      thursday: "Jeudi",
    },
  },
  de: {
    title: "Wöchentlicher Stunden- & Aktivitätenplan",
    selectClass: "Klasse wählen:",
    day: "Tag",
    time: "Zeit (z.B. 09:00 - 09:45)",
    subject: "Fach oder Aktivität...",
    teacher: "Name des Lehrers...",
    addBtn: "Hinzufügen",
    empty: "Für diese Klasse sind noch keine Stunden eingetragen.",
    days: {
      sunday: "Sonntag",
      monday: "Montag",
      tuesday: "Dienstag",
      wednesday: "Mittwoch",
      thursday: "Donnerstag",
    },
  },
  es: {
    title: "Horario Semanal de Clases y Actividades",
    selectClass: "Seleccionar clase:",
    day: "Día",
    time: "Horario (ej: 09:00 - 09:45)",
    subject: "Materia o actividad...",
    teacher: "Nombre del profesor...",
    addBtn: "Agregar",
    empty: "Aún no hay clases programadas para esta clase.",
    days: {
      sunday: "Domingo",
      monday: "Lunes",
      tuesday: "Martes",
      wednesday: "Miércoles",
      thursday: "Jueves",
    },
  },
  tr: {
    title: "Haftalık Sınıf Ders ve Etkinlik Programı",
    selectClass: "Sınıf Seçin:",
    day: "Gün",
    time: "Saat (Örn: 09:00 - 09:45)",
    subject: "Ders veya Etkinlik...",
    teacher: "Öğretmen Adı...",
    addBtn: "Programa Ekle",
    empty: "Bu sınıf için henüz ders eklenmemiş.",
    days: {
      sunday: "Pazar",
      monday: "Pazartesi",
      tuesday: "Salı",
      wednesday: "Çarşamba",
      thursday: "Perşembe",
    },
  },
};

export default function SchedulePanel({
  lang,
  canEdit,
  defaultClass,
}: SchedulePanelProps) {
  const t = scheduleLabels[lang];
  const [selectedClass, setSelectedClass] = useState(
    defaultClass || AVAILABLE_CLASSES[1]
  );
  const [schedules, setSchedules] = useState<ClassScheduleItem[]>([]);
  const [dayKey, setDayKey] = useState("sunday");
  const [timeSlot, setTimeSlot] = useState("09:00 - 09:45");
  const [subjectTitle, setSubjectTitle] = useState("");
  const [teacherName, setTeacherName] = useState("");

  useEffect(() => {
    if (defaultClass) {
      setSelectedClass(defaultClass);
    }
  }, [defaultClass]);

  const fetchSchedules = async () => {
    const { data } = await supabase
      .from("class_schedules")
      .select("*")
      .order("time_slot", { ascending: true });

    if (data) {
      setSchedules(data as ClassScheduleItem[]);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectTitle.trim()) return;

    const { data, error } = await supabase
      .from("class_schedules")
      .insert([
        {
          class_name: selectedClass,
          day_key: dayKey,
          time_slot: timeSlot.trim() || "09:00 - 09:45",
          subject_title: subjectTitle.trim(),
          teacher_name: teacherName.trim() || "Teacher",
        },
      ])
      .select();

    if (!error && data) {
      setSchedules([...schedules, data[0] as ClassScheduleItem]);
      setSubjectTitle("");
      setTeacherName("");
    }
  };

  const handleDeleteSession = async (id: string) => {
    const { error } = await supabase
      .from("class_schedules")
      .delete()
      .eq("id", id);

    if (!error) {
      setSchedules(schedules.filter((item) => item.id !== id));
    }
  };

  const classSessions = schedules.filter((s) => s.class_name === selectedClass);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mt-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <h2 className="text-xl font-bold text-blue-950 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-amber-500" />
          {t.title}
        </h2>

        {!defaultClass && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-600">
              {t.selectClass}
            </span>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-blue-950 text-xs font-bold"
            >
              {AVAILABLE_CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {canEdit && (
        <form
          onSubmit={handleAddSession}
          className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200"
        >
          <select
            value={dayKey}
            onChange={(e) => setDayKey(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold"
          >
            {DAY_KEYS.map((d) => (
              <option key={d} value={d}>
                {t.days[d]}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            placeholder={t.time}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            required
          />

          <input
            type="text"
            value={subjectTitle}
            onChange={(e) => setSubjectTitle(e.target.value)}
            placeholder={t.subject}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            required
          />

          <input
            type="text"
            value={teacherName}
            onChange={(e) => setTeacherName(e.target.value)}
            placeholder={t.teacher}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />

          <button
            type="submit"
            className="bg-blue-950 text-amber-400 px-4 py-2 rounded-xl font-bold text-sm hover:bg-blue-900 flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            {t.addBtn}
          </button>
        </form>
      )}

      {classSessions.length === 0 ? (
        <p className="text-center text-sm text-slate-500 py-8 bg-slate-50 rounded-xl">
          {t.empty}
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DAY_KEYS.map((dKey) => {
            const dayItems = classSessions.filter((item) => item.day_key === dKey);
            if (dayItems.length === 0) return null;

            return (
              <div
                key={dKey}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
              >
                <div className="font-bold text-sm text-amber-700 bg-amber-100/80 px-3 py-1.5 rounded-xl w-fit">
                  {t.days[dKey]}
                </div>

                <div className="space-y-2.5">
                  {dayItems.map((session) => (
                    <div
                      key={session.id}
                      className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex items-start justify-between gap-2"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-sm text-blue-950">
                          {session.subject_title}
                        </p>
                        <p className="text-xs text-slate-600 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-amber-500" />
                          <span>{session.time_slot}</span>
                        </p>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-blue-800" />
                          <span>{session.teacher_name}</span>
                        </p>
                      </div>

                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => handleDeleteSession(session.id)}
                          className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
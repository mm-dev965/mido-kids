"use client";

import React, { useState } from "react";
import {
  Users,
  Plus,
  Copy,
  Check,
  CheckCircle2,
  XCircle,
  CalendarPlus,
  Lock,
  Unlock,
  Trash2,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import {
  AVAILABLE_CLASSES,
  Student,
  calculateRemainingDays,
  generateStudentCode,
} from "../lib/dashboardData";

interface AdminPanelProps {
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  t: Record<string, string>;
}

export default function AdminPanel({
  students,
  setStudents,
  t,
}: AdminPanelProps) {
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentClass, setNewStudentClass] = useState("KG1 - Stars");
  const [newStudentTier, setNewStudentTier] = useState<"basic" | "vip_camera">("vip_camera");
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  return (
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
                    <button onClick={() => toggleStudentStatus(st)} className="cursor-pointer">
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
  );
}
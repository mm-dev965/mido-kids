"use client";

import React, { useState } from "react";
import { KeyRound, Shield, BookOpen, Video, Sparkles } from "lucide-react";
import { Role } from "./DashboardHeader";
import { STAFF_CODES, Student, getRoleLabel } from "../lib/dashboardData";

interface LoginPortalProps {
  activeRole: Role;
  students: Student[];
  t: Record<string, string>;
  onSuccess: (role: Role, studentId?: string) => void;
}

export default function LoginPortal({
  activeRole,
  students,
  t,
  onSuccess,
}: LoginPortalProps) {
  const [passcodeInput, setPasscodeInput] = useState("");
  const [loginError, setLoginError] = useState(false);

  const roleIcons: Record<Role, React.ElementType> = {
    admin: Shield,
    teacher: BookOpen,
    parent: Video,
    student: Sparkles,
  };

  const ActiveIcon = roleIcons[activeRole];
  const isFamilyRole = activeRole === "parent" || activeRole === "student";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = passcodeInput.trim().toUpperCase();

    if (activeRole === "admin" && entered === STAFF_CODES.admin) {
      setLoginError(false);
      setPasscodeInput("");
      onSuccess("admin");
      return;
    }

    if (activeRole === "teacher" && entered === STAFF_CODES.teacher) {
      setLoginError(false);
      setPasscodeInput("");
      onSuccess("teacher");
      return;
    }

    if (isFamilyRole) {
      const matchedStudent = students.find(
        (s) => s.access_code && s.access_code.toUpperCase() === entered
      );
      if (matchedStudent) {
        setLoginError(false);
        setPasscodeInput("");
        onSuccess(activeRole, matchedStudent.id);
        return;
      }
    }

    setLoginError(true);
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-3xl shadow-md border border-slate-200 mt-4">
      <div className="w-14 h-14 rounded-2xl bg-blue-950 text-amber-400 flex items-center justify-center mx-auto mb-4">
        <KeyRound className="w-7 h-7" />
      </div>

      <h2 className="text-xl font-bold text-center text-blue-950 mb-1">
        {t.loginTitle}
      </h2>

      <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-3 py-1 w-fit mx-auto mb-5">
        <ActiveIcon className="w-3.5 h-3.5" />
        <span>
          {t.loginSubtitle}: {getRoleLabel(activeRole, t)}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type={isFamilyRole ? "text" : "password"}
            value={passcodeInput}
            onChange={(e) => {
              setPasscodeInput(e.target.value);
              if (loginError) setLoginError(false);
            }}
            placeholder={
              isFamilyRole ? t.studentCodePlaceholder : t.passcodePlaceholder
            }
            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-950 text-sm text-center font-bold tracking-wider uppercase"
            required
          />
        </div>

        {loginError && (
          <p className="text-xs font-bold text-rose-600 text-center">
            {t.wrongPasscode}
          </p>
        )}

        <button
          type="submit"
          className="w-full bg-blue-950 text-amber-400 py-3 rounded-xl font-bold hover:bg-blue-900 transition shadow"
        >
          {t.loginBtn}
        </button>
      </form>
    </div>
  );
}
"use client";

import React, { useState, useEffect } from "react";
import { RefreshCw, Shield, LogOut } from "lucide-react";
import { supabase } from "../lib/supabase";
import DashboardHeader, { Language, Role } from "../components/DashboardHeader";
import LoginPortal from "../components/LoginPortal";
import AdminPanel from "../components/AdminPanel";
import SchedulePanel from "../components/SchedulePanel";
import CameraPanel from "../components/CameraPanel";
import {
  TeacherPanel,
  ParentPanel,
  StudentPanel,
} from "../components/RolePanels";
import {
  Student,
  BehavioralTask,
  StudentTalent,
  dashboardDict,
  calculateRemainingDays,
  generateStudentCode,
  getRoleLabel,
} from "../lib/dashboardData";

export default function DashboardPage() {
  const [lang, setLang] = useState<Language>("ar");
  const [activeRole, setActiveRole] = useState<Role>("admin");
  const [authenticatedRole, setAuthenticatedRole] = useState<Role | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");

  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [tasks, setTasks] = useState<BehavioralTask[]>([]);
  const [talents, setTalents] = useState<StudentTalent[]>([]);

  const t = dashboardDict[lang];
  const currentDir = lang === "ar" ? "rtl" : "ltr";
  const isRoleAuthorized = authenticatedRole === activeRole;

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
          const updatedSt = { ...st };

          if (!updatedSt.access_code || !updatedSt.access_code.startsWith("TM-")) {
            const generated = generateStudentCode();
            await supabase
              .from("students")
              .update({ access_code: generated })
              .eq("id", st.id);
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

  const handleSelectRole = (role: Role) => {
    setActiveRole(role);
  };

  const handleLoginSuccess = (role: Role, studentId?: string) => {
    setAuthenticatedRole(role);
    if (studentId) {
      setSelectedStudentId(studentId);
    }
  };

  const handleLogout = () => {
    setAuthenticatedRole(null);
  };

  const activeStudent =
    students.find((s) => s.id === selectedStudentId) || students[0];

  return (
    <div dir={currentDir} className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <DashboardHeader
        lang={lang}
        setLang={setLang}
        activeRole={activeRole}
        onSelectRole={handleSelectRole}
        isAuthenticated={Boolean(authenticatedRole)}
        onLogout={handleLogout}
        labels={{
          connected: t.connected,
          logout: t.logoutBtn,
          admin: t.admin,
          teacher: t.teacher,
          parent: t.parent,
          student: t.student,
        }}
      />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {!isRoleAuthorized ? (
          <div className="space-y-8">
            <LoginPortal
              activeRole={activeRole}
              students={students}
              t={t}
              onSuccess={handleLoginSuccess}
            />
            <SchedulePanel lang={lang} canEdit={false} />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between bg-white px-5 py-3 rounded-2xl border border-slate-200 mb-6 shadow-sm">
              <div className="flex items-center gap-2 font-bold text-blue-950">
                <Shield className="w-5 h-5 text-amber-500" />
                <span>
                  {getRoleLabel(activeRole, t)}
                  {(activeRole === "parent" || activeRole === "student") &&
                    activeStudent &&
                    ` - ${activeStudent.full_name}`}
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
                  <>
                    <AdminPanel
                      students={students}
                      setStudents={setStudents}
                      t={t}
                    />
                    <CameraPanel lang={lang} mode="admin" />
                    <SchedulePanel lang={lang} canEdit={true} />
                  </>
                )}

                {activeRole === "teacher" && (
                  <>
                    <TeacherPanel
                      students={students}
                      tasks={tasks}
                      setTasks={setTasks}
                      t={t}
                    />
                    <SchedulePanel lang={lang} canEdit={false} />
                  </>
                )}

                {activeRole === "parent" && (
                  <>
                    <CameraPanel
                      lang={lang}
                      mode="parent"
                      student={activeStudent}
                    />
                    <ParentPanel
                      student={activeStudent}
                      tasks={tasks}
                      setTasks={setTasks}
                      t={t}
                    />
                    <SchedulePanel
                      lang={lang}
                      canEdit={false}
                      defaultClass={activeStudent?.class_name}
                    />
                  </>
                )}

                {activeRole === "student" && (
                  <>
                    <StudentPanel
                      student={activeStudent}
                      talents={talents}
                      setTalents={setTalents}
                      t={t}
                    />
                    <SchedulePanel
                      lang={lang}
                      canEdit={false}
                      defaultClass={activeStudent?.class_name}
                    />
                  </>
                )}
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
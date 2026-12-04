"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Video,
  Lock,
  Clock,
  Bell,
  CheckCircle2,
  Sparkles,
  Heart,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import {
  Student,
  BehavioralTask,
  StudentTalent,
  calculateRemainingDays,
} from "../lib/dashboardData";

/* ================= 1. لوحة المعلم ================= */
interface TeacherPanelProps {
  students: Student[];
  tasks: BehavioralTask[];
  setTasks: React.Dispatch<React.SetStateAction<BehavioralTask[]>>;
  t: Record<string, string>;
}

export function TeacherPanel({
  students,
  tasks,
  setTasks,
  t,
}: TeacherPanelProps) {
  const [selectedStudentId, setSelectedStudentId] = useState(
    students[0]?.id || ""
  );
  const [newTaskTitle, setNewTaskTitle] = useState("");

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const targetStudent =
      students.find((s) => s.id === selectedStudentId) || students[0];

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

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <h2 className="text-xl font-bold text-blue-950 mb-4 flex items-center gap-2">
        <BookOpen className="w-6 h-6 text-amber-500" />
        {t.teacherTitle}
      </h2>
      <form onSubmit={handleAddTask} className="flex flex-wrap gap-3 mb-6">
        <select
          value={selectedStudentId || students[0]?.id || ""}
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
  );
}

/* ================= 2. لوحة ولي الأمر ================= */
interface ParentPanelProps {
  student?: Student;
  tasks: BehavioralTask[];
  setTasks: React.Dispatch<React.SetStateAction<BehavioralTask[]>>;
  t: Record<string, string>;
}

export function ParentPanel({
  student,
  tasks,
  setTasks,
  t,
}: ParentPanelProps) {
  const toggleTaskComplete = async (task: BehavioralTask) => {
    const updated = !task.completed_by_parent;
    const { error } = await supabase
      .from("behavioral_tasks")
      .update({ completed_by_parent: updated })
      .eq("id", task.id);

    if (!error) {
      setTasks(
        tasks.map((item) =>
          item.id === task.id ? { ...item, completed_by_parent: updated } : item
        )
      );
    }
  };

  const hasLiveCam =
    student?.subscription_status === "active" &&
    calculateRemainingDays(student) > 0 &&
    student?.subscription_tier === "vip_camera";

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-blue-950 mb-4 flex items-center gap-2">
          <Video className="w-6 h-6 text-amber-500" />
          {t.liveTitle}
        </h2>
        {hasLiveCam && student ? (
          <div className="bg-blue-950 text-white rounded-xl p-6 text-center space-y-3">
            <div className="inline-flex items-center gap-2 bg-rose-600 px-3 py-1 rounded-full text-xs font-bold">
              <span className="w-2 h-2 bg-white rounded-full animate-ping"></span>{" "}
              LIVE STREAM
            </div>
            <p className="font-bold text-lg text-amber-400">
              {student.class_name} - {student.full_name}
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
            .filter((task) => !student || task.student_name === student.full_name)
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
                    task.completed_by_parent
                      ? "text-emerald-600"
                      : "text-slate-300"
                  }`}
                />
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}

/* ================= 3. لوحة الطالب والمواهب ================= */
interface StudentPanelProps {
  student?: Student;
  talents: StudentTalent[];
  setTalents: React.Dispatch<React.SetStateAction<StudentTalent[]>>;
  t: Record<string, string>;
}

export function StudentPanel({
  student,
  talents,
  setTalents,
  t,
}: StudentPanelProps) {
  const [newTalentTitle, setNewTalentTitle] = useState("");

  const handleAddTalent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTalentTitle.trim()) return;

    const { data, error } = await supabase
      .from("student_talents")
      .insert([
        {
          student_name: student?.full_name || "يوسف أحمد",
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
      setTalents(
        talents.map((item) =>
          item.id === talent.id ? { ...item, likes: newLikes } : item
        )
      );
    }
  };

  return (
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
          <div
            key={item.id}
            className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3"
          >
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
              <Heart className="w-4 h-4 fill-rose-600" /> {t.likeBtn} (
              {item.likes})
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
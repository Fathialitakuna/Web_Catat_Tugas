"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Edit2, Trash2 } from "lucide-react";
import TaskForm from "./task-form";
import TaskModal from "./task-modal";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import type { Task } from "@/components/src/types/task";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  syncTaskToGoogle, // ✅ Gunakan fungsi dari API
} from "@/lib/api";

type FilterType = "all" | "selesai" | "belum-selesai" | "proses";

export default function CatatTugas() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTasks();

      if (!Array.isArray(data)) {
        throw new Error(data.message || "Invalid response from server");
      }

      const normalized: Task[] = data.map((t: any) => ({
        id: Number(t.id),
        title: t.title,
        description: t.description ?? null,
        due_date: t.due_date ?? null,
        category: t.category ?? "Pribadi",
        priority: t.priority ?? "sedang",
        status: t.status ?? "belum-selesai",
      }));
      setTasks(normalized);
      updateStats(normalized);
    } catch (err: any) {
      console.error(err);
      if (err.message === "Unauthenticated.") {
        setError("Sesi habis. Silakan login kembali.");
      } else {
        setError("Gagal memuat data tugas.");
      }
    } finally {
      setLoading(false);
    }
  };

  const updateStats = (list: Task[]) => {
    const completed = list.filter((t) => t.status === "selesai").length;
    const pending = list.filter((t) => t.status !== "selesai").length;

    setStats({
      total: list.length,
      completed,
      pending,
    });
  };

  const handleAddTask = async (payload: Omit<Task, "id">) => {
    setError(null);
    try {
      const created = await createTask(payload);
      const newTask: Task = {
        id: Number(created.id),
        title: created.title,
        description: created.description ?? null,
        due_date: created.due_date ?? null,
        category: created.category ?? "Pribadi",
        priority: created.priority ?? "sedang",
        status: created.status ?? "belum-selesai",
      };
      const updated = [...tasks, newTask];
      setTasks(updated);
      updateStats(updated);
      setShowForm(false);
    } catch (err) {
      console.error(err);
      setError("Gagal menambah tugas.");
    }
  };

  const handleUpdateTask = async (taskData: Task) => {
    setError(null);
    try {
      const payload = {
        title: taskData.title,
        description: taskData.description,
        due_date: taskData.due_date,
        category: taskData.category,
        priority: taskData.priority,
        status: taskData.status,
      };
      const updatedFromApi = await updateTask(taskData.id, payload);
      const updatedTask: Task = {
        id: Number(updatedFromApi.id),
        title: updatedFromApi.title,
        description: updatedFromApi.description ?? null,
        due_date: updatedFromApi.due_date ?? null,
        category: updatedFromApi.category ?? "Pribadi",
        priority: updatedFromApi.priority ?? "sedang",
        status: updatedFromApi.status ?? "belum-selesai",
      };
      const newList = tasks.map((t) =>
        t.id === updatedTask.id ? updatedTask : t
      );
      setTasks(newList);
      updateStats(newList);
      setEditingTask(null);
      setShowForm(false);
    } catch (err) {
      console.error(err);
      setError("Gagal mengupdate tugas.");
    }
  };

  const handleDeleteTask = async (id: number) => {
    setError(null);
    try {
      await deleteTask(id);
      const newList = tasks.filter((t) => t.id !== id);
      setTasks(newList);
      updateStats(newList);
    } catch (err) {
      console.error(err);
      setError("Gagal menghapus tugas.");
    }
  };

  const handleToggleComplete = async (id: number) => {
    setError(null);
    try {
      const task = tasks.find((t) => t.id === id);
      if (!task) return;
      const newStatus = task.status === "selesai" ? "belum-selesai" : "selesai";
      const payload = {
        title: task.title,
        description: task.description,
        due_date: task.due_date,
        category: task.category,
        priority: task.priority,
        status: newStatus,
      };
      const updatedFromApi = await updateTask(id, payload);
      const updatedTask: Task = {
        id: Number(updatedFromApi.id),
        title: updatedFromApi.title,
        description: updatedFromApi.description ?? null,
        due_date: updatedFromApi.due_date ?? null,
        category: updatedFromApi.category ?? "Pribadi",
        priority: updatedFromApi.priority ?? "sedang",
        status: updatedFromApi.status ?? newStatus,
      };
      const newList = tasks.map((t) =>
        t.id === updatedTask.id ? updatedTask : t
      );
      setTasks(newList);
      updateStats(newList);
    } catch (err) {
      console.error(err);
      setError("Gagal mengubah status tugas.");
    }
  };

  const getFilteredTasks = (): Task[] => {
    switch (filterType) {
      case "selesai":
        return tasks.filter((t) => t.status === "selesai");
      case "proses":
        return tasks.filter((t) => t.status === "sedang-dikerjakan");
      case "belum-selesai":
        return tasks.filter((t) => t.status === "belum-selesai");
      default:
        return tasks;
    }
  };

  const filteredTasks = getFilteredTasks();

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "tinggi":
        return "text-destructive bg-destructive/10";
      case "sedang":
        return "text-warning bg-warning/10";
      case "rendah":
        return "text-success bg-success/10";
      default:
        return "";
    }
  };

  const safeDate = (date: string | null) => {
    if (!date) return null;
    const d = new Date(date);
    return isNaN(d.getTime()) ? null : d.toLocaleDateString("id-ID");
  };

  // 🔧 EXPORT TUGAS MINGGU INI (PDF & PRINT)
  const exportWeeklyTasksPDF = () => {
    const now = new Date();

    // Awal minggu (Senin)
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + 1);
    startOfWeek.setHours(0, 0, 0, 0);

    // Akhir minggu (Minggu)
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    const weeklyTasks = tasks.filter((task) => {
      if (!task.due_date) return false;
      const due = new Date(task.due_date);
      return due >= startOfWeek && due <= endOfWeek;
    });

    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Daftar Tugas Minggu Ini", 14, 15);

    doc.setFontSize(10);
    doc.text(
      `Periode: ${startOfWeek.toLocaleDateString(
        "id-ID"
      )} - ${endOfWeek.toLocaleDateString("id-ID")}`,
      14,
      22
    );

    autoTable(doc, {
      startY: 28,
      head: [["No", "Judul", "Deadline", "Status", "Prioritas"]],
      body: weeklyTasks.map((task, index) => [
        index + 1,
        task.title,
        task.due_date
          ? new Date(task.due_date).toLocaleDateString("id-ID")
          : "-",
        task.status,
        task.priority,
      ]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [37, 99, 235] }, // biru
    });

    doc.save("tugas-minggu-ini.pdf");
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground">Catat Tugas</h1>
        <p className="text-muted-foreground mt-2">
          Cegah lupa dan manage tugasmu
        </p>
      </div>

      {/* Error / Loading */}
      {error && (
        <div className="mb-4 p-3 rounded bg-destructive/10 text-destructive">
          {error}
        </div>
      )}
      {loading && (
        <div className="mb-4 p-3 rounded bg-muted text-muted-foreground">
          Memuat tugas...
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card
          className="cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => setFilterType("all")}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Tugas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{stats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Semua tugas Anda
            </p>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => setFilterType("proses")}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Diproses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-accent">
              {tasks.filter((t) => t.status === "sedang-dikerjakan").length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Sedang dalam proses pengerjaan
            </p>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => setFilterType("selesai")}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tugas Selesai
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">
              {stats.completed}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Sudah diselesaikan
            </p>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => setFilterType("belum-selesai")}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Belum Selesai
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-warning">
              {stats.pending}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Belum dikerjakan
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons - Sebaris */}
      <div className="flex flex-wrap gap-3 mb-8">
        <Button
          onClick={() => {
            setEditingTask(null);
            setShowForm(true);
          }}
          className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
        >
          <Plus className="w-4 h-4" />
          Tambah List Tugas
        </Button>

        <Button onClick={exportWeeklyTasksPDF} variant="outline">
          Export PDF Mingguan
        </Button>

        <Button variant="outline" onClick={() => window.print()}>
          Print
        </Button>
      </div>

      {/* Tasks List */}
      <div className="space-y-2">
        {filteredTasks.length === 0 ? (
          <Card>
            <CardContent className="pt-8 text-center">
              <p className="text-muted-foreground">Tidak ada tugas</p>
            </CardContent>
          </Card>
        ) : (
          filteredTasks.map((task) => (
            <Card key={task.id} className="hover:shadow-md transition-shadow">
              <CardContent className="py-4">
                <div className="flex items-center gap-4">
                  <Checkbox
                    checked={task.status === "selesai"}
                    onCheckedChange={() => handleToggleComplete(task.id)}
                    className="w-5 h-5"
                  />

                  <div className="flex-1 min-w-0">
                    <h3
                      className={`font-semibold ${
                        task.status === "selesai"
                          ? "line-through text-muted-foreground"
                          : ""
                      }`}
                    >
                      {task.title}
                    </h3>

                    {task.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {task.description}
                      </p>
                    )}
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(
                          task.priority
                        )}`}
                      >
                        {task.priority.charAt(0).toUpperCase() +
                          task.priority.slice(1)}
                      </span>
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                        {task.category}
                      </span>
                      {safeDate(task.due_date) && (
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                          {safeDate(task.due_date)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* ✅ Sync to Google Calendar per-task */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        try {
                          await syncTaskToGoogle(task.id);
                          alert("Task berhasil disync ke Google Calendar");
                        } catch (err) {
                          console.error(err);
                          alert("Gagal sync ke Google Calendar");
                        }
                      }}
                      className="text-blue-600 hover:bg-blue-50"
                    >
                      Sync
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingTask(task);
                        setShowForm(true);
                      }}
                      className="text-primary hover:bg-primary/10"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteTask(task.id)}
                      className="text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Task Form Modal */}
      {showForm && (
        <TaskModal
          onClose={() => {
            setShowForm(false);
            setEditingTask(null);
          }}
        >
          <TaskForm
            initialTask={editingTask}
            onSubmit={(data) => {
              if (editingTask) {
                handleUpdateTask({ ...editingTask, ...data });
              } else {
                handleAddTask(data as Omit<Task, "id">);
              }
            }}
            onCancel={() => {
              setShowForm(false);
              setEditingTask(null);
            }}
          />
        </TaskModal>
      )}
    </main>
  );
}

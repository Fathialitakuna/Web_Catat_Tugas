"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, Edit2, Trash2 } from "lucide-react"
import TaskForm from "./task-form"
import TaskModal from "./task-modal"

interface Task {
  id: string
  title: string
  description: string
  status: "belum-selesai" | "sedang-dikerjakan" | "selesai"
  priority: "rendah" | "sedang" | "tinggi"
  dueDate: string
  category: string
  completed: boolean
}

type FilterType = "all" | "selesai" | "belum-selesai" | "proses"

export default function CatatTugas() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [filterType, setFilterType] = useState<FilterType>("all")
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 })

  useEffect(() => {
    loadTasks()
  }, [])

  const loadTasks = () => {
    const storedTasks = localStorage.getItem("tasks")
    if (storedTasks) {
      const parsedTasks = JSON.parse(storedTasks) as Task[]
      setTasks(parsedTasks)
      updateStats(parsedTasks)
    }
  }

  const updateStats = (taskList: Task[]) => {
    const completed = taskList.filter((t) => t.completed || t.status === "selesai").length
    const pending = taskList.filter((t) => !t.completed && t.status !== "selesai").length
    setStats({
      total: taskList.length,
      completed,
      pending,
    })
  }

  const handleAddTask = (newTask: Omit<Task, "id" | "completed">) => {
    const task: Task = {
      ...newTask,
      id: Date.now().toString(),
      completed: false,
    }
    const updatedTasks = [...tasks, task]
    setTasks(updatedTasks)
    localStorage.setItem("tasks", JSON.stringify(updatedTasks))
    updateStats(updatedTasks)
    setShowForm(false)
  }

  const handleUpdateTask = (updatedTask: Task) => {
    const updatedTasks = tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t))
    setTasks(updatedTasks)
    localStorage.setItem("tasks", JSON.stringify(updatedTasks))
    updateStats(updatedTasks)
    setEditingTask(null)
  }

  const handleDeleteTask = (taskId: string) => {
    const updatedTasks = tasks.filter((t) => t.id !== taskId)
    setTasks(updatedTasks)
    localStorage.setItem("tasks", JSON.stringify(updatedTasks))
    updateStats(updatedTasks)
  }

  const handleToggleComplete = (taskId: string) => {
    const updatedTasks = tasks.map((t) => {
      if (t.id === taskId) {
        const newStatus: Task["status"] = !t.completed ? "selesai" : "belum-selesai"
        return {
          ...t,
          completed: !t.completed,
          status: newStatus,
        }
      }
      return t
    })
    setTasks(updatedTasks)
    localStorage.setItem("tasks", JSON.stringify(updatedTasks))
    updateStats(updatedTasks)
  }

  const getFilteredTasks = () => {
    switch (filterType) {
      case "selesai":
        return tasks.filter((t) => t.completed || t.status === "selesai")
      case "proses":
        return tasks.filter((t) => !t.completed && t.status === "sedang-dikerjakan")
      case "belum-selesai":
        return tasks.filter((t) => !t.completed && t.status !== "selesai")
      default:
        return tasks
    }
  }

  const filteredTasks = getFilteredTasks()

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "tinggi":
        return "text-destructive bg-destructive/10"
      case "sedang":
        return "text-warning bg-warning/10"
      case "rendah":
        return "text-success bg-success/10"
      default:
        return ""
    }
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground">Catat Tugas</h1>
        <p className="text-muted-foreground mt-2">Cegah lupa dan manage tugasmu</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">

        {/* Total */}
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setFilterType("all")}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Tugas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{stats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">Semua tugas Anda</p>
          </CardContent>
        </Card>

        {/* Diproses */}
        <Card
          className="cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => setFilterType("proses")}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Diproses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-accent">
              {tasks.filter((t) => !t.completed && t.status === "sedang-dikerjakan").length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Sedang dalam proses pengerjaan</p>
          </CardContent>
        </Card>

        {/* Selesai */}
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setFilterType("selesai")}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tugas Selesai</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">{stats.completed}</div>
            <p className="text-xs text-muted-foreground mt-1">Sudah diselesaikan</p>
          </CardContent>
        </Card>

        {/* Belum Selesai */}
        <Card
          className="cursor-pointer hover:shadow-lg transition-shadow"
          onClick={() => setFilterType("belum-selesai")}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Belum Selesai</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-warning">{stats.pending}</div>
            <p className="text-xs text-muted-foreground mt-1">Belum dikerjakan</p>
          </CardContent>
        </Card>
      </div>

      {/* Add Task Button */}
      <div className="mb-8">
        <Button
          onClick={() => {
            setEditingTask(null)
            setShowForm(true)
          }}
          className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
        >
          <Plus className="w-4 h-4" />
          Tambah List Tugas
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
                    checked={task.completed}
                    onCheckedChange={() => handleToggleComplete(task.id)}
                    className="w-5 h-5"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-semibold ${task.completed ? "line-through text-muted-foreground" : ""}`}>
                      {task.title}
                    </h3>
                    {task.description && <p className="text-sm text-muted-foreground mt-1">{task.description}</p>}
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(task.priority)}`}>
                        {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                      </span>
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                        {task.category}
                      </span>
                      {task.dueDate && (
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                          {new Date(task.dueDate).toLocaleDateString("id-ID")}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingTask(task)
                        setShowForm(true)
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
            setShowForm(false)
            setEditingTask(null)
          }}
        >
          <TaskForm
            onSubmit={editingTask ? (data) => handleUpdateTask({ ...editingTask, ...data }) : handleAddTask}
            onCancel={() => {
              setShowForm(false)
              setEditingTask(null)
            }}
            initialTask={editingTask}
          />
        </TaskModal>
      )}
    </main>
  )
}
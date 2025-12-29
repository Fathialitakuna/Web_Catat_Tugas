"use client"

import { useEffect, useMemo, useState } from "react"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
  LineChart, Line
} from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getTasks } from "@/lib/api"

/* ================= TYPES ================= */
interface Task {
  id: number
  title: string
  description: string | null
  status: "belum-selesai" | "sedang-dikerjakan" | "selesai"
  priority: "rendah" | "sedang" | "tinggi"
  due_date: string | null
  category: string
  created_at: string
  updated_at: string
}

/* ================= HELPERS ================= */
const startOfDay = (d: Date) => {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

const diffDays = (a: Date, b: Date) =>
  Math.floor((startOfDay(a).getTime() - startOfDay(b).getTime()) / 86400000)

/* ================= COMPONENT ================= */
export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    load()
  }, [])

  const load = async () => {
    const data = await getTasks()
    setTasks(data)
    setLoading(false)
  }

  /* ================= BASIC STATS ================= */
  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter(t => t.status === "selesai").length
    const pending = tasks.filter(t => t.status === "belum-selesai").length
    const inProgress = tasks.filter(t => t.status === "sedang-dikerjakan").length
    return { total, completed, pending, inProgress }
  }, [tasks])

  /* ================= STREAK ================= */
  const streak = useMemo(() => {
    const completedDates = tasks
      .filter(t => t.status === "selesai")
      .map(t => startOfDay(new Date(t.updated_at)))
      .sort((a, b) => b.getTime() - a.getTime())

    if (completedDates.length === 0) return 0

    let count = 1
    for (let i = 1; i < completedDates.length; i++) {
      if (diffDays(completedDates[i - 1], completedDates[i]) === 1) {
        count++
      } else break
    }
    return count
  }, [tasks])

  /* ================= AVG LATE ================= */
  const avgLate = useMemo(() => {
    const lateTasks = tasks.filter(
      t =>
        t.status === "selesai" &&
        t.due_date &&
        new Date(t.updated_at) > new Date(t.due_date)
    )

    if (lateTasks.length === 0) return 0

    const totalLateDays = lateTasks.reduce((sum, t) => {
      return sum + diffDays(new Date(t.updated_at), new Date(t.due_date!))
    }, 0)

    return +(totalLateDays / lateTasks.length).toFixed(1)
  }, [tasks])

  /* ================= WEEKLY COMPLETED ================= */
  const weeklyData = useMemo(() => {
    const result: { name: string; completed: number }[] = []
    const today = new Date()

    for (let i = 6; i >= 0; i--) {
      const day = startOfDay(new Date(today))
      day.setDate(day.getDate() - i)

      const count = tasks.filter(t =>
        t.status === "selesai" &&
        startOfDay(new Date(t.updated_at)).getTime() === day.getTime()
      ).length

      result.push({
        name: day.toLocaleDateString("id-ID", { weekday: "short" }),
        completed: count,
      })
    }

    return result
  }, [tasks])

  /* ================= PRODUCTIVE HOURS ================= */
  const productiveHours = useMemo(() => {
    const buckets = [
      "06-09", "09-12", "12-15",
      "15-18", "18-21", "21-24"
    ]

    const map = Object.fromEntries(buckets.map(b => [b, 0]))

    tasks
      .filter(t => t.status === "selesai")
      .forEach(t => {
        const hour = new Date(t.updated_at).getHours()
        if (hour >= 6 && hour < 9) map["06-09"]++
        else if (hour < 12) map["09-12"]++
        else if (hour < 15) map["12-15"]++
        else if (hour < 18) map["15-18"]++
        else if (hour < 21) map["18-21"]++
        else map["21-24"]++
      })

    return Object.entries(map).map(([hour, tasks]) => ({ hour, tasks }))
  }, [tasks])

  /* ================= CHART DATA ================= */
  const statusData = [
    { name: "Belum Selesai", value: stats.pending },
    { name: "Sedang Dikerjakan", value: stats.inProgress },
    { name: "Selesai", value: stats.completed },
  ]

  const priorityData = [
    { name: "Rendah", value: tasks.filter(t => t.priority === "rendah").length },
    { name: "Sedang", value: tasks.filter(t => t.priority === "sedang").length },
    { name: "Tinggi", value: tasks.filter(t => t.priority === "tinggi").length },
  ]

  const colors = ["#facc15", "#6366f1", "#22c55e"]

  if (loading) {
    return <div className="p-8 text-muted-foreground">Memuat dashboard...</div>
  }

  function setFilterType(arg0: string): void {
    throw new Error("Function not implemented.")
  }

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <h1 className="text-3xl font-bold">Dashboard</h1>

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

      {/* PIE + BAR */}
      <div className="grid lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Status Tugas</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer height={300}>
              <PieChart>
                <Pie data={statusData} dataKey="value" outerRadius={90}>
                  {colors.map((c, i) => <Cell key={i} fill={c} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Prioritas</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer height={300}>
              <BarChart data={priorityData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* STREAK */}
      <div className="grid lg:grid-cols-3 gap-8">
        <Card>
          <CardHeader><CardTitle>Streak</CardTitle></CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{streak} hari</p>
            <p className="text-muted-foreground">Hari berturut-turut menyelesaikan tugas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Rata-rata Telat</CardTitle></CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{avgLate} hari</p>
            <p className="text-muted-foreground">Keterlambatan rata-rata</p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader><CardTitle>Selesai 7 Hari</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer height={200}>
              <LineChart data={weeklyData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line dataKey="completed" stroke="#22c55e" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* PRODUCTIVE */}
      <Card>
        <CardHeader>
          <CardTitle>Jam Produktif</CardTitle>
          <CardDescription>Berdasarkan waktu menyelesaikan tugas</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer height={250}>
            <BarChart data={productiveHours}>
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="tasks" fill="#6366f1" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </main>
  )
}
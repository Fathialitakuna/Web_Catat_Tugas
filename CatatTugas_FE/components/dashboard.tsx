"use client"

import { useEffect, useState } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface Task {
  id: string
  title: string
  description: string
  status: "belum-selesai" | "sedang-dikerjakan" | "selesai"
  priority: "rendah" | "sedang" | "tinggi"
  dueDate: string
  category: string
}

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    inProgress: 0,
  })

  useEffect(() => {
    const storedTasks = localStorage.getItem("tasks")
    if (storedTasks) {
      const parsedTasks = JSON.parse(storedTasks)
      setTasks(parsedTasks)

      const total = parsedTasks.length
      const completed = parsedTasks.filter((t: Task) => t.status === "selesai").length
      const pending = parsedTasks.filter((t: Task) => t.status === "belum-selesai").length
      const inProgress = parsedTasks.filter((t: Task) => t.status === "sedang-dikerjakan").length

      setStats({ total, completed, pending, inProgress })
    }
  }, [])

  // Data untuk chart
  const chartData = [
    { name: "Belum Selesai", value: stats.pending },
    { name: "Sedang Dikerjakan", value: stats.inProgress },
    { name: "Selesai", value: stats.completed },
  ]

  const priorityData = [
    { name: "Rendah", value: tasks.filter((t) => t.priority === "rendah").length },
    { name: "Sedang", value: tasks.filter((t) => t.priority === "sedang").length },
    { name: "Tinggi", value: tasks.filter((t) => t.priority === "tinggi").length },
  ]

  const colors = ["#3b82f6", "#8b5cf6", "#10b981"]
  const priorityColors = ["#93c5fd", "#c4b5fd", "#6ee7b7"]

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Lihat statistik dan progress tugas Anda</p>
      </div>

      {/* Banner */}
      <div className="mb-8 bg-gradient-to-r from-primary to-accent rounded-lg p-8 text-primary-foreground">
        <h2 className="text-2xl font-bold mb-2">Selamat datang kembali!</h2>
        <p>
          Anda memiliki {stats.total} tugas dengan {stats.pending} tugas yang belum selesai
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Tugas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{stats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">Semua tugas</p>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Sedang Dikerjakan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-accent">{stats.inProgress}</div>
            <p className="text-xs text-muted-foreground mt-1">Tugas aktif</p>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Belum Selesai</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-warning">{stats.pending}</div>
            <p className="text-xs text-muted-foreground mt-1">Menunggu</p>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Selesai</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">{stats.completed}</div>
            <p className="text-xs text-muted-foreground mt-1">Tercapai</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Status Tugas</CardTitle>
            <CardDescription>Distribusi tugas berdasarkan status</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {colors.map((color, index) => (
                    <Cell key={`cell-${index}`} fill={color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Prioritas Tugas</CardTitle>
            <CardDescription>Jumlah tugas berdasarkan prioritas</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}

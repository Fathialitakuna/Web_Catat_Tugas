"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle } from "lucide-react"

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

interface TaskFormProps {
  onSubmit: (task: Omit<Task, "id" | "completed">) => void
  onCancel: () => void
  initialTask?: Task | null
}

export default function TaskForm({ onSubmit, onCancel, initialTask }: TaskFormProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [dueDate, setDueDate] = useState("")
  const [status, setStatus] = useState<"belum-selesai" | "sedang-dikerjakan" | "selesai">("belum-selesai")
  const [category, setCategory] = useState("Pribadi")
  const [priority, setPriority] = useState<"rendah" | "sedang" | "tinggi">("sedang")
  const [error, setError] = useState("")

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title)
      setDescription(initialTask.description)
      setDueDate(initialTask.dueDate)
      setStatus(initialTask.status)
      setCategory(initialTask.category)
      setPriority(initialTask.priority)
    }
  }, [initialTask])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!title.trim()) {
      setError("Judul tugas harus diisi")
      return
    }

    onSubmit({
      title,
      description,
      dueDate,
      status,
      category,
      priority,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <CardHeader>
        <CardTitle>{initialTask ? "Edit Tugas" : "Tambah Tugas Baru"}</CardTitle>
      </CardHeader>

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive border border-destructive/20">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm font-medium">Judul Tugas *</label>
        <Input
          type="text"
          placeholder="Contoh: Belajar Laravel"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Deskripsi / Catatan</label>
        <textarea
          placeholder="Contoh: Baca dokumentasi CRUD di Laravel"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          rows={4}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Tanggal Deadline</label>
          <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full" />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Kategori</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="Pekerjaan">Pekerjaan</option>
            <option value="Sekolah">Sekolah</option>
            <option value="Pribadi">Pribadi</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
            className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="belum-selesai">Belum Selesai</option>
            <option value="sedang-dikerjakan">Sedang Dikerjakan</option>
            <option value="selesai">Selesai</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Prioritas</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as any)}
            className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="rendah">Rendah</option>
            <option value="sedang">Sedang</option>
            <option value="tinggi">Tinggi</option>
          </select>
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" className="flex-1 bg-primary hover:bg-primary/90">
          {initialTask ? "Update Tugas" : "Tambah Tugas"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
          Batal
        </Button>
      </div>
    </form>
  )
}

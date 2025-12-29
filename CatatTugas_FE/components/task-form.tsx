"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import type { Task } from "@/components/src/types/task";

interface TaskFormProps {
  initialTask?: Task | null;
  onSubmit: (data: Omit<Task, "id">) => void;
  onCancel: () => void;
}

export default function TaskForm({ initialTask, onSubmit, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [due_date, setDueDate] = useState("");
  const [category, setCategory] = useState("Pribadi");
  const [priority, setPriority] = useState<"rendah" | "sedang" | "tinggi">("sedang");
  const [status, setStatus] = useState<"belum-selesai" | "sedang-dikerjakan" | "selesai">("belum-selesai");
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description ?? "");
      setDueDate(initialTask.due_date ?? "");
      setCategory(initialTask.category);
      setPriority(initialTask.priority);
      setStatus(initialTask.status);
    }
  }, [initialTask]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Judul wajib diisi!");
      return;
    }

    onSubmit({
      title,
      description,
      due_date,
      category,
      priority,
      status,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4">
      <CardHeader>
        <CardTitle>{initialTask ? "Edit Tugas" : "Tambah Tugas Baru"}</CardTitle>
      </CardHeader>

      {error && (
        <div className="flex items-center gap-2 bg-red-100 p-2 rounded">
          <AlertCircle className="w-4 h-4 text-red-500" />
          <span className="text-sm text-red-600">{error}</span>
        </div>
      )}

      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Judul *"
        className="w-full"
      />

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full border rounded p-2"
        rows={4}
        placeholder="Deskripsi"
      />

      <Input
        type="date"
        value={due_date}
        onChange={(e) => setDueDate(e.target.value)}
        className="w-full"
      />

      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="border p-2 rounded w-full"
      >
        <option value="Pribadi">Pribadi</option>
        <option value="Pekerjaan">Pekerjaan</option>
        <option value="Sekolah">Sekolah</option>
      </select>

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value as any)}
        className="border p-2 rounded w-full"
      >
        <option value="belum-selesai">Belum Selesai</option>
        <option value="sedang-dikerjakan">Sedang Dikerjakan</option>
        <option value="selesai">Selesai</option>
      </select>

      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value as any)}
        className="border p-2 rounded w-full"
      >
        <option value="rendah">Rendah</option>
        <option value="sedang">Sedang</option>
        <option value="tinggi">Tinggi</option>
      </select>

      {/* Tombol Submit & Batal - Sejajar & Rapi */}
      <div className="flex gap-3 pt-4">
        <Button type="submit" className="flex-1">
          {initialTask ? "Update" : "Tambah"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={onCancel}
        >
          Batal
        </Button>
      </div>
    </form>
  );
}
export interface Task {
  id: number;
  title: string;
  description: string | null;
  due_date: string | null;
  category: string;
  priority: "rendah" | "sedang" | "tinggi";
  status: "belum-selesai" | "sedang-dikerjakan" | "selesai";
}
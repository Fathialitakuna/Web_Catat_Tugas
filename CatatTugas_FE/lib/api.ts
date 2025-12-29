const API_URL = "http://127.0.0.1:8000/api";

function getHeaders() {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    "Accept": "application/json",
  };

  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }
  return headers;
}

export async function getTasks() {
  const res = await fetch(`${API_URL}/tasks`, {
    cache: "no-store",
    headers: getHeaders()
  });
  return res.json();
}

export async function createTask(data: any) {
  const res = await fetch(`${API_URL}/tasks`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateTask(id: number, data: any) {
  const res = await fetch(`${API_URL}/tasks/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteTask(id: number) {
  const res = await fetch(`${API_URL}/tasks/${id}`, {
    method: "DELETE",
    headers: getHeaders()
  });
  return res.json();
}

export async function syncTaskToGoogle(taskId: number) {
  const res = await fetch(`${API_URL}/google/sync/${taskId}`, {
    method: "POST",
    headers: getHeaders(),
  });

  return res.json();
}
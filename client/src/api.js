const BASE_URL = "/api";

async function request(path, { method = "GET", body, token } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || "Request failed");
  }
  return data;
}

export const api = {
  register: (email, password) => request("/auth/register", { method: "POST", body: { email, password } }),
  login: (email, password) => request("/auth/login", { method: "POST", body: { email, password } }),

  listTasks: (token, { status, tag } = {}) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (tag) params.set("tag", tag);
    const qs = params.toString();
    return request(`/tasks${qs ? `?${qs}` : ""}`, { token });
  },
  createTask: (token, task) => request("/tasks", { method: "POST", body: task, token }),
  updateTask: (token, id, patch) => request(`/tasks/${id}`, { method: "PATCH", body: patch, token }),
  deleteTask: (token, id) => request(`/tasks/${id}`, { method: "DELETE", token }),

  listTags: (token) => request("/tags", { token }),
  deleteTag: (token, id) => request(`/tags/${id}`, { method: "DELETE", token }),
  renameTag: (token, id, name) => request(`/tags/${id}`, { method: "PATCH", body: { name }, token }),
};

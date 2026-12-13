const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function getFileUrl(fileUrl) {
  if (!fileUrl) return "";
  if (/^https?:\/\//i.test(fileUrl)) {
    const url = new URL(fileUrl);
    if (url.pathname.startsWith("/uploads/") && ["localhost", "127.0.0.1"].includes(url.hostname)) {
      return `${new URL(BASE).origin}${url.pathname}${url.search}${url.hash}`;
    }
    return fileUrl;
  }
  return new URL(fileUrl, BASE).toString();
}

export async function api(path, options = {}) {
  const token = localStorage.getItem("eduvia_token");
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!(options.body instanceof FormData) && options.body) headers["Content-Type"] = "application/json";
  const response = await fetch(`${BASE}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

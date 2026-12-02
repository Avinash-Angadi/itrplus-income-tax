// src/api/client.js
// Thin fetch wrapper for the ITRPLUS Express backend. Keeps token handling
// and error shaping in one place instead of repeating it in every component.

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

function getToken() {
  return localStorage.getItem("itrplus_token");
}

export function setToken(token) {
  if (token) localStorage.setItem("itrplus_token", token);
  else localStorage.removeItem("itrplus_token");
}

async function request(path, { method = "GET", body, isForm = false } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isForm && body) headers["Content-Type"] = "application/json";

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export const authApi = {
  register: (payload) => request("/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),
  me: () => request("/auth/me"),
};

export const taxApi = {
  calculate: (payload) => request("/tax/calculate", { method: "POST", body: payload }),
  compareRegimes: (payload) =>
    request("/tax/compare-regimes", { method: "POST", body: payload }),
};

export const filingApi = {
  list: () => request("/filings"),
  get: (id) => request(`/filings/${id}`),
  create: (payload) => request("/filings", { method: "POST", body: payload }),
  update: (id, payload) => request(`/filings/${id}`, { method: "PATCH", body: payload }),
  remove: (id) => request(`/filings/${id}`, { method: "DELETE" }),
  uploadDocument: (id, formData) =>
    request(`/filings/${id}/documents`, { method: "POST", body: formData, isForm: true }),
  pdfUrl: (id) => `${API_BASE}/filings/${id}/pdf`,
};

// The PDF route requires a Bearer token, so a plain <a href> won't authenticate.
// Fetch it as an authenticated blob instead, then trigger a normal browser download.
export async function downloadFilingPdf(id, assessmentYear) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/filings/${id}/pdf`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Could not download PDF");
  }
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `itr-summary-${assessmentYear || "filing"}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

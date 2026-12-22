const API_BASE = import.meta.env.VITE_API_BASE || "/api";

export async function apiRequest(action, options = {}) {
    const { method = "GET", body, params = {}, token = localStorage.getItem("jobex-token") } = options;
    const headers = { Accept: "application/json" };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;

    let response;
    try {
        const query = new URLSearchParams({ action, ...params });
        response = await fetch(`${API_BASE}?${query}`, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body)
        });
    } catch {
        throw new Error("Cannot reach the JOBEX API. Check that the API and database are available.");
    }

    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || `Request failed (${response.status}).`);
    return result;
}

export function saveSession({ token, user }) {
    localStorage.setItem("jobex-token", token);
    localStorage.setItem("jobex-user", JSON.stringify(user));
    return user;
}

export function clearSession() {
    localStorage.removeItem("jobex-token");
    localStorage.removeItem("jobex-user");
}

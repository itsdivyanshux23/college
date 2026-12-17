const API_URL = (
  import.meta.env.VITE_API_URL?.trim() ||
  (import.meta.env.DEV ? "http://localhost:8000/api" : "")
).replace(/\/$/, "");

export async function api<T>(path: string, token?: string, options: RequestInit = {}): Promise<T> {
  if (!API_URL) {
    throw new Error(
      "The career API is not connected yet. Deploy the FastAPI backend, set VITE_API_URL in GitHub Actions variables, and republish the website."
    );
  }

  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error("Cannot reach the career API. Check that the backend is running and VITE_API_URL points to its /api endpoint.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data?.detail;
    throw new Error(typeof detail === "string" ? detail : `API request failed (${response.status}). Please try again.`);
  }
  return data as T;
}

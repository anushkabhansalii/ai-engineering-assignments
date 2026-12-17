// Small fetch wrapper. Throws an Error with the server message on non-2xx responses.
export async function api(path, method = "GET", body) {
  const res = await fetch("/api" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data.details?.length ? `: ${data.details.join("; ")}` : "";
    throw Object.assign(new Error((data.error || "Request failed") + detail), { status: res.status });
  }
  return data;
}

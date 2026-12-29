const API = "https://console.neon.tech/api/v2";
function headers() {
  const key = process.env.NEON_API_KEY;
  if (!key) throw new Error("NEON_API_KEY is not configured.");
  return { Authorization: `Bearer ${key}`, "Content-Type": "application/json", Accept: "application/json" };
}
async function neon<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API}${path}`, { ...init, headers: { ...headers(), ...(init.headers || {}) }, cache: "no-store" });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || body.error || `Neon API request failed (${response.status}).`);
  return body as T;
}
export async function listRegions() {
  const data = await neon<{regions: Array<{region_id:string; name:string; default:boolean}>}>("/projects/regions");
  return data.regions || [];
}
export async function createNeonProject(name: string, region_id: string) {
  return neon<{project:{id:string; region_id:string; name:string}; connection_uris?:Array<{connection_uri:string}>}>("/projects", {
    method:"POST", body:JSON.stringify({ project:{ name, region_id, pg_version:17 } })
  });
}
export async function getConnectionUri(projectId: string, database_name: string, role_name: string) {
  const params = new URLSearchParams({ database_name, role_name, pooled:"true" });
  const data = await neon<{uri?:string; connection_uri?:string}>(`/projects/${projectId}/connection_uri?${params}`);
  const uri = data.uri || data.connection_uri;
  if (!uri) throw new Error("Neon did not return a connection URI.");
  return uri;
}
export async function deleteNeonProject(projectId: string) {
  await neon(`/projects/${projectId}`, { method:"DELETE" });
}

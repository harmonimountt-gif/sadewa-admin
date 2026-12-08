// Reads the member rows through the same Apps Script web app that stores registrations (action "list").
export const COLUMNS = ["Nomor Anggota", "Nama", "Tempat Lahir", "Tanggal Lahir", "Domisili", "Nomor WhatsApp", "Waktu Daftar"];
export const PAGE_SIZE = 20;

export async function loadMembers(q: string): Promise<string[][]> {
  const url = process.env.SHEETS_WEBHOOK_URL;
  const secret = process.env.SHEETS_SECRET;
  if (!url || !secret) throw new Error("not_configured");
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ secret, action: "list" }),
    cache: "no-store",
    signal: AbortSignal.timeout(25_000),
  });
  const out = (await r.json()) as { ok?: boolean; rows?: string[][] };
  if (!out.ok || !Array.isArray(out.rows)) throw new Error("upstream"); // an un-redeployed script lands here
  const rows = out.rows.slice().reverse(); // newest first
  const n = q.trim().toLowerCase();
  return n ? rows.filter((r) => r.some((c) => String(c).toLowerCase().includes(n))) : rows;
}

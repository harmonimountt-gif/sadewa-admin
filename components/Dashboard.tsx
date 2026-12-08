"use client";
import { useCallback, useEffect, useState } from "react";

type Data = { columns: string[]; rows: string[][]; total: number; page: number; pages: number };
const input = "rounded border border-antique/50 bg-obsidian px-3 py-2 text-sm text-ivory outline-none focus:border-gold";
const btn = "rounded border border-gold/60 px-3 py-2 text-sm text-gold transition hover:bg-gold hover:text-deep disabled:opacity-40";

export default function Dashboard() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  useEffect(() => {
    fetch("/api/admin/me").then((r) => r.json()).then((d) => setAuthed(d.ok), () => setAuthed(false));
  }, []);
  if (authed === null) return null;
  return authed ? <Members onLogout={() => setAuthed(false)} /> : <Login onDone={() => setAuthed(true)} />;
}

function Login({ onDone }: { onDone: () => void }) {
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const r = await fetch("/api/admin/login", { method: "POST", body: JSON.stringify({ username: f.get("u"), password: f.get("p") }) });
    if (r.ok) return onDone();
    setErr(r.status === 429 ? "Terlalu banyak percobaan. Coba lagi nanti." : r.status === 503 ? "Server belum dikonfigurasi." : "Username atau password salah.");
  }
  return (
    <form onSubmit={submit} className="mx-auto mt-24 flex max-w-sm flex-col gap-3 rounded border border-antique/40 bg-obsidian p-6">
      <h1 className="font-display text-3xl text-gold">Admin SADEWA</h1>
      <input name="u" className={input} placeholder="Username" autoComplete="username" required />
      <input name="p" className={input} placeholder="Password" type="password" autoComplete="current-password" required />
      {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
      <button className={btn}>Masuk</button>
    </form>
  );
}

function Members({ onLogout }: { onLogout: () => void }) {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Data | null>(null);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    setErr("");
    const r = await fetch(`/api/admin/members?page=${page}&q=${encodeURIComponent(query)}`);
    if (r.status === 401) return onLogout();
    const d = await r.json();
    if (d.ok) setData(d);
    else setErr(d.reason === "upstream" ? "Gagal membaca spreadsheet. Pastikan Apps Script sudah di-deploy ulang versi terbaru." : "Gagal memuat data.");
  }, [page, query, onLogout]);
  useEffect(() => {
    load();
  }, [load]);

  const dl = (format: string) => (location.href = `/api/admin/export?format=${format}&q=${encodeURIComponent(query)}`);

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-gold">Daftar Anggota {data && <span className="text-base text-ivory/60">({data.total})</span>}</h1>
        <button className={btn} onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); onLogout(); }}>Keluar</button>
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(q); }}>
          <input className={input} placeholder="Cari nama, nomor, domisili…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari anggota" />
          <button className={btn}>Cari</button>
        </form>
        <div className="ml-auto flex gap-2">
          <button className={btn} onClick={() => dl("csv")}>Unduh CSV</button>
          <button className={btn} onClick={() => dl("xlsx")}>Unduh XLSX</button>
        </div>
      </div>

      {err && <p role="alert" className="mb-3 text-sm text-red-400">{err}</p>}
      <div className="overflow-x-auto rounded border border-antique/40">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-obsidian text-gold">
            <tr>{(data?.columns ?? []).map((c) => <th key={c} className="px-3 py-2 font-medium">{c}</th>)}</tr>
          </thead>
          <tbody>
            {data?.rows.map((r, i) => (
              <tr key={r[0] + i} className="border-t border-antique/20">
                {r.map((c, j) => <td key={j} className="px-3 py-2">{c}</td>)}
              </tr>
            ))}
            {data && !data.rows.length && <tr><td colSpan={7} className="px-3 py-6 text-center text-ivory/60">Tidak ada data.</td></tr>}
          </tbody>
        </table>
      </div>

      {data && (
        <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Halaman">
          <button className={btn} disabled={data.page <= 1} onClick={() => setPage(data.page - 1)}>Sebelumnya</button>
          <span>Halaman {data.page} dari {data.pages}</span>
          <button className={btn} disabled={data.page >= data.pages} onClick={() => setPage(data.page + 1)}>Berikutnya</button>
        </nav>
      )}
    </div>
  );
}

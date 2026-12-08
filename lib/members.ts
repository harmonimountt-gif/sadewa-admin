// Member rows from MySQL (same database the public site writes to). Env: DB_NAME, DB_USER, DB_PASSWORD.
import mysql from "mysql2/promise";

export const COLUMNS = ["Nomor Anggota", "Nama", "Tempat Lahir", "Tanggal Lahir", "Domisili", "Nomor WhatsApp", "Waktu Daftar"];
export const PAGE_SIZE = 20;

const g = globalThis as unknown as { __pool?: mysql.Pool };

export async function loadMembers(q: string): Promise<string[][]> {
  if (!process.env.DB_NAME || !process.env.DB_USER || !process.env.DB_PASSWORD) throw new Error("not_configured");
  g.__pool ??= mysql.createPool({ host: "127.0.0.1", user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, connectionLimit: 3, dateStrings: true, charset: "utf8mb4" });
  let rows: string[][];
  try {
    [rows] = (await g.__pool.query({ sql: "SELECT member_no, name, birth_place, birth_date, domicile, phone, created_at FROM members ORDER BY id DESC", rowsAsArray: true })) as unknown as [string[][]];
  } catch (e) {
    // table does not exist until the first registration
    if ((e as { code?: string }).code === "ER_NO_SUCH_TABLE") return [];
    throw new Error("upstream");
  }
  const all = rows;
  const n = q.trim().toLowerCase();
  // shortcut: filters in memory; move the search into SQL when members reach tens of thousands.
  return n ? all.filter((r) => r.some((c) => String(c).toLowerCase().includes(n))) : all;
}

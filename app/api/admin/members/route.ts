import { NextRequest } from "next/server";
import { isAdmin } from "@/lib/auth";
import { COLUMNS, PAGE_SIZE, loadMembers } from "@/lib/members";

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return Response.json({ ok: false }, { status: 401 });
  const p = req.nextUrl.searchParams;
  try {
    const rows = await loadMembers(p.get("q") ?? "");
    const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const page = Math.min(Math.max(1, Number(p.get("page")) || 1), pages);
    return Response.json({ ok: true, columns: COLUMNS, total: rows.length, page, pages, rows: rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) });
  } catch (e) {
    return Response.json({ ok: false, reason: e instanceof Error ? e.message : "error" }, { status: 502 });
  }
}

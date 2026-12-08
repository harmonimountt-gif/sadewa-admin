import { NextRequest } from "next/server";
import ExcelJS from "exceljs";
import { isAdmin } from "@/lib/auth";
import { COLUMNS, loadMembers } from "@/lib/members";

// Exports the rows matching the current search (all pages), same columns as the spreadsheet.
export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return Response.json({ ok: false }, { status: 401 });
  const p = req.nextUrl.searchParams;
  const format = p.get("format") === "xlsx" ? "xlsx" : "csv";
  let rows: string[][];
  try {
    rows = await loadMembers(p.get("q") ?? "");
  } catch {
    return Response.json({ ok: false }, { status: 502 });
  }
  const name = `anggota-sadewa-${new Date().toISOString().slice(0, 10)}.${format}`;
  const headers = { "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" };

  if (format === "xlsx") {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Anggota");
    ws.addRow(COLUMNS).font = { bold: true };
    // strings only: keeps "+62..." as text and never evaluates cells as formulas
    rows.forEach((r) => ws.addRow(r.map(String)));
    ws.columns.forEach((c, i) => (c.width = [18, 28, 18, 14, 22, 18, 20][i]));
    ws.views = [{ state: "frozen", ySplit: 1 }];
    const buf = await wb.xlsx.writeBuffer();
    return new Response(buf, { headers: { ...headers, "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" } });
  }

  // CSV: quote everything, neutralise formula-looking cells, BOM so Excel reads UTF-8.
  const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) && !/^\+\d+$/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;
  const csv = "\uFEFF" + [COLUMNS, ...rows].map((r) => r.map((v) => cell(String(v))).join(",")).join("\r\n");
  return new Response(csv, { headers: { ...headers, "Content-Type": "text/csv; charset=utf-8" } });
}

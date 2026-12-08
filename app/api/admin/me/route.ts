import { NextRequest } from "next/server";
import { isAdmin } from "@/lib/auth";

export const GET = (req: NextRequest) => Response.json({ ok: isAdmin(req) });

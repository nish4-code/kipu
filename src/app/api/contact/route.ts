import { NextResponse } from "next/server";
import { z } from "zod";
import { pool } from "@/lib/db";

const contactSchema = z.object({
  name: z.string().min(2).max(160),
  email: z.string().email().max(200),
  subject: z.string().min(4).max(220),
  message: z.string().min(15).max(3000),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Formato inválido" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Completa correctamente todos los campos requeridos." },
      { status: 422 }
    );
  }

  await pool.query(
    `INSERT INTO contact_messages (name, email, subject, message)
     VALUES ($1, $2, $3, $4)`,
    [parsed.data.name, parsed.data.email, parsed.data.subject, parsed.data.message]
  );

  return NextResponse.json({ ok: true });
}

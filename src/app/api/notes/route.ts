import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { notes } from "@/db/schema";

export async function GET() {
  const rows = await db
    .select()
    .from(notes)
    .orderBy(desc(notes.createdAt), desc(notes.id));

  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { title?: string; body?: string };

    const title = (body.title ?? "").trim();
    const noteBody = (body.body ?? "").trim();

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const [created] = await db
      .insert(notes)
      .values({ title, body: noteBody })
      .returning();

    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as { id?: number; isDone?: boolean };

    if (!body.id || typeof body.isDone !== "boolean") {
      return NextResponse.json(
        { error: "id (number) and isDone (boolean) are required" },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(notes)
      .set({ isDone: body.isDone })
      .where(eq(notes.id, body.id))
      .returning();

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}
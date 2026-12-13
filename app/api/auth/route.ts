import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db.server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { mode, name, email, password, ward } = body;
    const db = readDb();

    const cleanEmail = String(email || "")
      .trim()
      .toLowerCase();

    if (!cleanEmail || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    if (mode === "register") {
      const exists = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (exists) {
        return NextResponse.json(
          { error: "Account with this email already exists. Try signing in!" },
          { status: 409 }
        );
      }

      const newUser = {
        id: `USR-${db.users.length + 1}`,
        name: (name || cleanEmail.split("@")[0]).trim(),
        email: cleanEmail,
        ward: ward || "Koramangala (Ward 151)",
        role: "citizen" as const,
        karma: 50,
        passwordHash: String(password),
      };

      db.users.push(newUser);
      writeDb(db);

      const { passwordHash: _, ...safeUser } = newUser;
      return NextResponse.json({ user: safeUser });
    }

    // Sign in
    const found = db.users.find(
      (u) =>
        u.email.toLowerCase() === cleanEmail &&
        u.passwordHash === String(password)
    );

    if (!found) {
      return NextResponse.json(
        { error: "Invalid email or password. Use demo credentials or create an account." },
        { status: 401 }
      );
    }

    const { passwordHash: _, ...safeUser } = found;
    return NextResponse.json({ user: safeUser });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Auth failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
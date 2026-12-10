import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, hashPassword, setSessionCookie, signSessionToken } from "@/lib/auth";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().email("Valid email address is required"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
  phone: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  language: z.enum(["en", "hi", "te"]).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    if (!checkRateLimit(`register:${ip}`, 15, 60_000)) {
      return NextResponse.json({ error: "Too many registration attempts. Please try again later." }, { status: 429 });
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const verifyToken = Math.random().toString(36).slice(2, 14);

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name.trim(),
        email,
        passwordHash,
        phone: parsed.data.phone?.trim() || null,
        city: parsed.data.city?.trim() || "Hyderabad",
        state: parsed.data.state?.trim() || "Telangana",
        language: parsed.data.language || "en",
        role: "USER",
        emailVerified: true, // Auto-verified in local demo mode; verifyToken recorded
        verifyToken,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        city: true,
        state: true,
        language: true,
        emailVerified: true,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: "USER_REGISTERED",
        entityType: "User",
        entityId: user.id,
        ipAddress: ip,
      },
    });

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: "USER",
    });
    await setSessionCookie(token);

    return NextResponse.json({ user, message: "Registration successful" }, { status: 201 });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}

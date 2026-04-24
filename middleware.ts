import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const RATE_LIMIT = new Map<string, { count: number; last: number }>();

const LIMIT = 10; // máx requests
const WINDOW = 60 * 1000; // 1 minuto

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Solo proteger APIs
  if (!pathname.startsWith("/api")) {
    return NextResponse.next();
  }

  // 🔒 1. Validación de origen (anti acceso directo simple)
  const referer = request.headers.get("referer");
  const origin = request.headers.get("origin");

  if (!referer && !origin) {
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403 }
    );
  }

  // 🌐 2. IP del usuario
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0] ||
    "unknown";

  const now = Date.now();
  const userData = RATE_LIMIT.get(ip);

  if (!userData) {
    RATE_LIMIT.set(ip, { count: 1, last: now });
  } else {
    if (now - userData.last > WINDOW) {
      // reset ventana
      userData.count = 1;
      userData.last = now;
    } else {
      userData.count++;

      if (userData.count > LIMIT) {
        return NextResponse.json(
          { error: "Too many requests" },
          { status: 429 }
        );
      }
    }
  }

  return NextResponse.next();
}

// 👇 importante: limitar a APIs
export const config = {
  matcher: "/api/:path*",
};
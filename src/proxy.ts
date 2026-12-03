import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthorized } from "./lib/admin-auth";

export function proxy(request: NextRequest) {
  const result = isAdminAuthorized(request.headers.get("authorization"));

  if (result === "ok") return NextResponse.next();

  if (result === "unconfigured") {
    return new NextResponse("Album admin is not configured.", { status: 503 });
  }

  return new NextResponse("Authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Album admin", charset="UTF-8"',
    },
  });
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};

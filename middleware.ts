import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Function to check if the path is public
const isPublicPath = (path: string) => {
  const publicPaths = ["/", "/login"];
  const publicPrefixes = ["/public-profile/"];
  // Check exact matches
  if (publicPaths.includes(path)) return true;
  // Check prefix matches like /public-profile/:id
  return publicPrefixes.some((prefix) => path.startsWith(prefix));
};

export function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const path = request.nextUrl.pathname;
  if (isPublicPath(path)) {
    return NextResponse.next();
  }

  if (!token) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.set("next_path", path);
    return response;
  }
  
  const response = NextResponse.next();
  response.cookies.set("next_path", path);
  return response;
}

// Match all routes except Next.js internals and static files
export const config = {
  matcher: ["/((?!_next|favicon.ico|.*\\..*).*)"],
};

import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Public site only. Admin, auth, API, Next internals and static files stay untouched.
  matcher: ["/((?!api|admin|auth|_next|_vercel|.*\\..*).*)"],
};

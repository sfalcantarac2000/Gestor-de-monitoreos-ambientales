import { cookies } from "next/headers";
import { AuthGate } from "@/components/AuthGate";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const sessionUser = verifySessionToken(token);

  return <AuthGate initialUser={sessionUser} />;
}

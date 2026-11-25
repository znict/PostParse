import { SiteHeaderNav } from "@/components/postparse/site-shell";
import { getSessionUser } from "@/lib/session";

export async function SiteHeader() {
  const user = await getSessionUser();
  return <SiteHeaderNav signedIn={Boolean(user)} />;
}

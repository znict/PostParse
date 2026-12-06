import { MobileLinkHandoff } from "@/components/postparse/mobile-link-handoff";

export const metadata = {
  title: "Open in PostParse",
};

export default async function AuthMobilePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = params.token;
  const token = typeof raw === "string" && raw.length > 0 ? raw : null;

  return <MobileLinkHandoff token={token} />;
}

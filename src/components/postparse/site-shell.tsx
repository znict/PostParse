"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ScanLine } from "lucide-react";
import { authClient } from "@/lib/postparse/analyze-client";

export function SiteHeaderNav({ signedIn }: { signedIn: boolean }) {
  const path = usePathname();
  const inApp = path === "/app" || path.startsWith("/app/");
  return (
    <header className="site-header">
      <div className="container-page flex min-h-20 flex-wrap items-center justify-between gap-3 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold tracking-tight"
          aria-label="PostParse home"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-deep text-white">
            <ScanLine size={22} />
          </span>
          PostParse<span className="text-primary">.</span>
        </Link>
        <nav
          aria-label="Main navigation"
          className="flex items-center gap-4 text-sm font-medium sm:gap-7"
        >
          {inApp ? (
            <>
              <Link
                href="/app"
                aria-current={path === "/app" ? "page" : undefined}
              >
                Dashboard
              </Link>
              <Link href="/app/scan">Scan a bill</Link>
              <Link
                href="/app/settings"
                aria-current={path === "/app/settings" ? "page" : undefined}
              >
                Settings
              </Link>
              <button
                className="cursor-pointer text-muted-foreground"
                onClick={() => void authClient.signOut()}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              {/* Anonymous first scan is for visitors without an account. */}
              {!signedIn && (
                <Link
                  href="/try"
                  aria-current={path === "/try" ? "page" : undefined}
                >
                  Try it free
                </Link>
              )}
              <Link
                href="/pricing"
                aria-current={path === "/pricing" ? "page" : undefined}
              >
                Pricing
              </Link>
              {signedIn ? (
                <Link href="/app" className="button-secondary !px-4 !py-2">
                  Dashboard <ArrowUpRight size={15} />
                </Link>
              ) : (
                <Link href="/signin" className="button-secondary !px-4 !py-2">
                  Get started <ArrowUpRight size={15} />
                </Link>
              )}
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
export function SiteFooter() {
  return (
    <footer className="border-t bg-white">
      <div className="container-page flex flex-col justify-between gap-4 py-8 text-sm sm:flex-row">
        <div>
          <Link href="/" className="font-semibold">
            PostParse
          </Link>
          <p className="mt-2 text-muted-foreground">
            A little clarity. A clearer next step.
          </p>
          <nav
            aria-label="Legal"
            className="mt-3 flex gap-5 text-muted-foreground"
          >
            <Link
              className="underline-offset-4 hover:underline"
              href="/privacy"
            >
              Privacy Policy
            </Link>
            <Link className="underline-offset-4 hover:underline" href="/terms">
              Terms of Use
            </Link>
          </nav>
        </div>
        <p className="max-w-sm text-muted-foreground">
          PostParse is not legal, medical, or tax advice.
        </p>
      </div>
    </footer>
  );
}

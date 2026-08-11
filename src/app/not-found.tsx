import type { Metadata } from "next";
import Link from "next/link";
import { BIZ, NAV_LINKS } from "@/lib/data";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { BeltStripe, ButtonLink, Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Page not found",
  description:
    "That page has moved or never existed. Find class times, programs, and how to start your 4-week trial at Troy Martial Arts in Troy, MI.",
};

// Rendered by the framework for any unmatched route, and emitted to
// out/404.html for static hosting. It sits outside the (site) route group, so
// the shared chrome is repeated here rather than inherited.
export default function NotFound() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-brand focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-white"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        <section className="bg-cream">
          <Container className="py-20 text-center lg:py-28">
            <p className="font-display text-7xl font-extrabold tracking-tight text-brand sm:text-8xl">
              404
            </p>
            <h1 className="mx-auto mt-4 max-w-xl font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              We can&apos;t find that page
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-lg leading-relaxed text-ink-soft/80">
              The link may be out of date — but the mat is still here. Try one of
              these, or call and we&apos;ll point you the right way.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <ButtonLink href="/">Back to home</ButtonLink>
              <ButtonLink href="/contact" variant="secondary">
                Start your free trial
              </ButtonLink>
            </div>
          </Container>
          <BeltStripe />
        </section>

        <section className="py-16">
          <Container>
            <h2 className="text-center text-xs font-bold uppercase tracking-widest text-ink-soft/70">
              Popular pages
            </h2>
            <ul className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-3">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-block rounded-full border border-ink/15 px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:border-brand hover:text-brand"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-10 text-center text-sm text-ink-soft">
              Still stuck? Call us at{" "}
              <a
                href={BIZ.phoneHref}
                className="font-bold text-brand hover:underline"
              >
                {BIZ.phone}
              </a>{" "}
              — {BIZ.address}
            </p>
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}

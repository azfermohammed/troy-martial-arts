import { BIZ } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

// LocalBusiness JSON-LD for the public marketing pages.
//
// Two deliberate omissions:
//
// - `aggregateRating`. The 4.9/648 figure is real Google data, but Google
//   treats rating markup a business publishes about itself as "self-serving"
//   and excludes it from rich results — at worst it earns a manual action.
//   The rating stays visible to humans on /reviews; it just isn't marked up.
//
// - `geo`. Precise coordinates would have to be invented here, and wrong
//   lat/long actively misdirects map results. Add real values from the Google
//   Business Profile listing before launch.
//
// Opening hours are derived from the class grid in lib/data.ts: weekday
// sessions run 4:30–8:20 PM (Friday starts later at 5:10), Saturday mornings
// run 9:00–11:20 AM.
const OPENING_HOURS = [
  { days: ["Monday", "Tuesday", "Wednesday", "Thursday"], opens: "16:30", closes: "20:20" },
  { days: ["Friday"], opens: "17:10", closes: "19:30" },
  { days: ["Saturday"], opens: "09:00", closes: "11:20" },
];

export function StructuredData() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SportsActivityLocation",
    "@id": absoluteUrl("/"),
    name: BIZ.name,
    legalName: BIZ.legalName,
    description: BIZ.mission,
    url: absoluteUrl("/"),
    telephone: BIZ.phone,
    foundingDate: String(BIZ.founded),
    address: {
      "@type": "PostalAddress",
      streetAddress: "1881 South Blvd W",
      addressLocality: "Troy",
      addressRegion: "MI",
      postalCode: "48098",
      addressCountry: "US",
    },
    openingHoursSpecification: OPENING_HOURS.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
    sport: "Taekwondo",
    hasMap: BIZ.mapsHref,
  };

  return (
    <script
      type="application/ld+json"
      // The payload is built from our own constants, never user input.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

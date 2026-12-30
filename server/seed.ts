/**
 * Carga inicial del catálogo de California Vibes: las 6 cepas en las 5 líneas
 * (CBG Flower 3.5G, CBG Flower 30ct 1G, Pre-Rolls 2-pack, Pre-Roll Tubes 1.5G y Disposables 1G), con la foto que viene
 * en el repo (client/public/products) y los datos impresos en los empaques.
 *
 * Es idempotente y aditivo. Un producto cuyo slug ya existe se deja tal cual,
 * así que correrlo contra una base que ya se editó desde el panel no puede
 * deshacer ese trabajo. Dos formas de correrlo, la misma lógica en las dos:
 *
 *   SEED_CATALOG=true                    (en Railway; corre una vez al arrancar)
 *   DATABASE_URL="…" pnpm seed           (desde una máquina que alcance la BD)
 *
 * Precios retail y mayorista del cliente; se cambian en /admin/products.
 * A los productos que crea les pone los COA que vienen en el sitio
 * (shared/bundledReports.ts); los demás reportes se suben desde /admin/lab-reports.
 */
import "dotenv/config";
import { bundledReportsFor } from "@shared/bundledReports";
import { LINES } from "@shared/lines";
import * as db from "./db";

/** Las seis cepas, con el color de su empaque. */
const STRAINS: { name: string; slug: string; accent: string }[] = [
  { name: "SoCal GAS", slug: "socal-gas", accent: "#ff6a2b" },
  { name: "OG Kush", slug: "og-kush", accent: "#f5b52e" },
  { name: "King Louis", slug: "king-louis", accent: "#ef3b3b" },
  { name: "Gelato", slug: "gelato", accent: "#3a9bff" },
  { name: "Toad Venom", slug: "toad-venom", accent: "#f03ea8" },
  { name: "Skunk OG", slug: "skunk-og", accent: "#3fcf5e" },
];

/** Tipo de cepa impreso en el tubo (los demás empaques no lo traen). */
const STRAIN_TYPE: Record<string, "indica" | "sativa" | "hybrid"> = {
  "socal-gas": "sativa",
  "og-kush": "hybrid",
  "king-louis": "indica",
  gelato: "hybrid",
  "toad-venom": "indica",
  "skunk-og": "sativa",
};

type SeedLine = {
  /** Marca el tipo de cepa (indica/sativa/hybrid) en esta línea. */
  withStrainType?: boolean;
  /** Debe coincidir con un nombre de shared/lines.ts. */
  collection: string;
  /** Prefijo del slug y del archivo de la foto. */
  prefix: string;
  subtitle: string;
  priceCents: number;
  wholesalePriceCents: number;
  describe: (name: string) => string;
  facts: string[];
};

const CATALOG: SeedLine[] = [
  {
    collection: "CBG Flower",
    prefix: "cbg-flower",
    subtitle: "3.5G jar · Premium indoor CBG flower",
    priceCents: 3499,
    wholesalePriceCents: 1750,
    describe: name =>
      `${name} premium indoor CBG flower, packed in our holographic 3.5 gram jar. Grown indoors, lab tested, pesticide free and THC free. Smoke less. Feel more.`,
    facts: [
      "Net weight: 3.5 G (0.123 oz)",
      "Type: Premium indoor CBG flower",
      "THC: Free",
      "Lab tested: Yes",
      "Pesticide free: Yes",
    ],
  },
  {
    collection: "CBG Flower 30ct Jars",
    prefix: "cbg-flower-30ct",
    subtitle: "30 count jar · 30 × 1G · Premium indoor CBG flower",
    // Sin precio todavía: sale como "Coming soon" hasta que se ponga en el panel.
    priceCents: 0,
    wholesalePriceCents: 0,
    describe: name =>
      `A 30 count display jar of ${name} premium indoor CBG flower: thirty individual one-gram jars. 100% hemp-derived, THC free, lab tested and pesticide free. Smoke less. Feel more.`,
    facts: [
      "Count: 30 jars",
      "Net weight: 30 × 1 G (30 G total)",
      "Type: Premium indoor CBG flower",
      "THC: Free",
      "Lab tested: Yes",
      "Pesticide free: Yes",
    ],
  },
  {
    collection: "Pre-Rolls",
    prefix: "pre-rolls",
    subtitle: "2-pack · 2 × 1G · Blue Lotus infused",
    priceCents: 1999,
    wholesalePriceCents: 999,
    describe: name =>
      `Two ${name} pre-rolls of our premium botanical blend, each one gram and infused with blue lotus. THC free and lab tested. Smoke less. Feel more.`,
    facts: [
      "Count: 2 pre-rolls",
      "Net weight: 2 × 1 G (2 G total)",
      "Blend: Premium botanical blend, blue lotus infused",
      "THC: Free",
      "Lab tested: Yes",
    ],
  },
  {
    collection: "Pre-Roll Tubes",
    prefix: "pre-roll-tube",
    subtitle: "1 pack · 1.5G · Blue Lotus infused",
    priceCents: 1499,
    wholesalePriceCents: 0,
    withStrainType: true,
    describe: name =>
      `One ${name} pre-roll of our premium botanical blend, 1.5 grams and infused with blue lotus, in its own tube. THC free and lab tested. Smoke less. Feel more.`,
    facts: [
      "Count: 1 pre-roll",
      "Net weight: 1 × 1.5 G (1.5 G total)",
      "Blend: Premium botanical blend, blue lotus infused",
      "THC: Free",
      "Lab tested: Yes",
    ],
  },
  {
    collection: "Disposables",
    prefix: "disposable",
    subtitle: "1G disposable · Blue Lotus infused",
    priceCents: 3999,
    wholesalePriceCents: 1750,
    describe: name =>
      `The ${name} disposable: a black and gold device holding one gram of premium botanical blend infused with blue lotus. THC free and lab tested. Smoke less. Feel more.`,
    facts: [
      "Net weight: 1 G (0.035 oz)",
      "Blend: Premium botanical blend, blue lotus infused",
      "THC: Free",
      "Lab tested: Yes",
    ],
  },
];

/** Pre-rolls 2 pack de 1.5G cada uno (3G en total), no de 1G como el resto de la línea. */
const PREROLL_1_5G: [string, string][] = [
  ["2 × 1G", "2 × 1.5G"],
  ["each one gram", "each 1.5 grams"],
  ["2 × 1 G (2 G total)", "2 × 1.5 G (3 G total)"],
];
const TEXT_OVERRIDES: Record<string, [string, string][]> = {
  "pre-rolls-og-kush": PREROLL_1_5G,
  "pre-rolls-socal-gas": PREROLL_1_5G,
};

export async function seedCatalog(): Promise<void> {
  let created = 0;

  for (const line of CATALOG) {
    // El orden de las líneas sale del mismo sitio que usa la web pública, para
    // que el panel y el sitio no puedan quedar ordenados distinto.
    const lineIndex = Math.max(
      0,
      LINES.findIndex(l => l.name === line.collection)
    );

    for (let i = 0; i < STRAINS.length; i++) {
      const s = STRAINS[i];
      const slug = `${line.prefix}-${s.slug}`;

      if (await db.getProductBySlug(slug)) {
        console.log(`= ${line.collection} / ${s.name} (already present)`);
        continue;
      }

      // Excepciones por producto al texto de la línea (igual que las migraciones 0012 y 0013).
      const fix = (text: string) =>
        (TEXT_OVERRIDES[slug] ?? []).reduce((t, [from, to]) => t.replace(from, to), text);

      await db.createProduct({
        slug,
        name: s.name,
        collection: line.collection,
        subtitle: fix(line.subtitle),
        strain: line.withStrainType ? STRAIN_TYPE[s.slug] ?? null : null,
        accentColor: s.accent,
        description: fix(line.describe(s.name)),
        facts: fix(line.facts.join("\n")),
        // La foto viaja con el sitio, así que no hay clave de R2 que borrar.
        imageUrl: `/products/${slug}.webp`,
        imageKey: null,
        priceCents: line.priceCents,
        wholesalePriceCents: line.wholesalePriceCents || null,
        compareAtCents: null,
        inStock: true,
        sortOrder: (lineIndex + 1) * 100 + i,
        published: true,
      });
      created++;
      console.log(`+ ${line.collection} / ${s.name}`);

      // Solo a productos recién creados: un reporte borrado desde el panel en
      // un producto que ya existía no debe reaparecer.
      const reports = bundledReportsFor(line.prefix, s.slug);
      const product = reports.length > 0 ? await db.getProductBySlug(slug) : null;
      for (const report of product ? reports : []) {
        await db.createLabReport({
          productId: product!.id,
          ...report,
          fileKey: "",
          published: true,
          sortOrder: 0,
        });
      }
    }
  }

  console.log(`[Seed] Done. ${created} product(s) added.`);
}

/**
 * Boot hook. Va detrás de SEED_CATALOG para que un redeploy no lo vuelva a
 * disparar en cada reinicio del contenedor: pones la variable, esperas el
 * deploy y la borras. Un fallo se registra y se traga: el catálogo es
 * contenido, y el sitio debe arrancar igual sin él.
 */
export async function seedCatalogIfRequested(): Promise<void> {
  if (process.env.SEED_CATALOG !== "true") return;
  try {
    console.log("[Seed] SEED_CATALOG is set — loading the California Vibes catalogue…");
    await seedCatalog();
  } catch (err) {
    console.error("[Seed] FAILED — the site will start without it:", err);
  }
}

/** CLI entry point: `pnpm seed`. */
const isCli =
  process.argv[1]?.endsWith("seed.ts") || process.argv[1]?.endsWith("seed.js");
if (isCli) {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set.");
    process.exit(1);
  }
  seedCatalog()
    .then(() => process.exit(0))
    .catch(err => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}

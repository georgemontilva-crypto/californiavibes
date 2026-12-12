/**
 * Certificados de análisis que vienen dentro del sitio (client/public/coa).
 *
 * Cada grupo es un juego de COA del mismo laboratorio y lote, y se asigna a las
 * líneas que lo comparten: el COA de flor vale para la flor de 3.5G y para el
 * frasco de 30ct de la misma cepa; el de vape, para los Disposables; el de pre-roll, para los Pre-Rolls
 * de 2 pack (no para Pre-Roll Tubes, que es otro producto).
 *
 * Las migraciones 0007 y 0008 los cargan en una base existente y el seed en una
 * base nueva. Desde /admin/lab-reports se pueden editar, ocultar o reemplazar.
 * Si cambias algo aquí, cambia también drizzle/0007_bundled_lab_reports.sql
 * o 0008 (el test de shared/shared.test.ts los compara).
 */
export type BundledReportGroup = {
  /** Prefijos del slug de producto (las líneas de server/seed.ts). */
  lines: string[];
  title: string;
  lab: string;
  batch: string;
  /** YYYY-MM-DD */
  testedOn: string;
  reports: {
    /** Slug de la cepa, igual que en server/seed.ts. */
    strain: string;
    fileUrl: string;
    fileName: string;
    sizeBytes: number;
  }[];
};

export const BUNDLED_REPORT_GROUPS: BundledReportGroup[] = [
  {
    lines: ["cbg-flower", "cbg-flower-30ct"],
    title: "Certificate of Analysis",
    lab: "HiRes Labs",
    batch: "PS270373-001",
    testedOn: "2026-11-02",
    reports: [
      { strain: "socal-gas", fileUrl: "/coa/flower/socal-gas.pdf", fileName: "SoCal_Gas_flower.pdf", sizeBytes: 344759 },
      { strain: "og-kush", fileUrl: "/coa/flower/og-kush.pdf", fileName: "OG_Kush.pdf", sizeBytes: 344992 },
      { strain: "king-louis", fileUrl: "/coa/flower/king-louis.pdf", fileName: "King_Louis.pdf", sizeBytes: 344643 },
      { strain: "gelato", fileUrl: "/coa/flower/gelato.pdf", fileName: "Gelato_flower.pdf", sizeBytes: 344455 },
      { strain: "toad-venom", fileUrl: "/coa/flower/toad-venom.pdf", fileName: "Toad_Venom.pdf", sizeBytes: 344550 },
    ],
  },
  {
    lines: ["disposable"],
    title: "Certificate of Analysis · Live Resin Vape",
    lab: "New Bloom Labs",
    batch: "3",
    testedOn: "2026-09-28",
    reports: [
      { strain: "socal-gas", fileUrl: "/coa/vape/socal-gas.pdf", fileName: "SoCal_Gas_vapes.pdf", sizeBytes: 570108 },
      { strain: "og-kush", fileUrl: "/coa/vape/og-kush.pdf", fileName: "OG_Kush_vape.pdf", sizeBytes: 570126 },
      { strain: "king-louis", fileUrl: "/coa/vape/king-louis.pdf", fileName: "King_Louis_vape.pdf", sizeBytes: 570117 },
      { strain: "gelato", fileUrl: "/coa/vape/gelato.pdf", fileName: "Gelato_vape.pdf", sizeBytes: 569921 },
      { strain: "toad-venom", fileUrl: "/coa/vape/toad-venom.pdf", fileName: "Toad_Venom_vape.pdf", sizeBytes: 569746 },
      { strain: "skunk-og", fileUrl: "/coa/vape/skunk-og.pdf", fileName: "Skunk_OG_vape.pdf", sizeBytes: 570207 },
    ],
  },
  {
    // Gelato todavía no tiene certificado de pre-roll.
    lines: ["pre-rolls"],
    title: "Certificate of Analysis · Pre-Rolls",
    lab: "HiRes Labs",
    batch: "PS270373-001",
    testedOn: "2026-11-02",
    reports: [
      { strain: "socal-gas", fileUrl: "/coa/pre-roll/socal-gas.pdf", fileName: "SoCal_Gas_pre-rolls.pdf", sizeBytes: 755937 },
      { strain: "og-kush", fileUrl: "/coa/pre-roll/og-kush.pdf", fileName: "OG_Kush_pre-rolls.pdf", sizeBytes: 808418 },
      { strain: "king-louis", fileUrl: "/coa/pre-roll/king-louis.pdf", fileName: "King_Louis_pre-rolls.pdf", sizeBytes: 784831 },
      { strain: "toad-venom", fileUrl: "/coa/pre-roll/toad-venom.pdf", fileName: "Toad_Venom_pre-rolls.pdf", sizeBytes: 782198 },
      { strain: "skunk-og", fileUrl: "/coa/pre-roll/skunk-og.pdf", fileName: "Skunk_OG_pre-rolls.pdf", sizeBytes: 795096 },
    ],
  },
];

/** The bundled reports that belong to one product, by its line and strain. */
export function bundledReportsFor(linePrefix: string, strain: string) {
  return BUNDLED_REPORT_GROUPS.filter(g => g.lines.includes(linePrefix)).flatMap(g =>
    g.reports
      .filter(r => r.strain === strain)
      .map(r => ({
        title: g.title,
        lab: g.lab,
        batch: g.batch,
        testedOn: g.testedOn,
        fileUrl: r.fileUrl,
        fileName: r.fileName,
        sizeBytes: r.sizeBytes,
      }))
  );
}

/**
 * Certificados de análisis que vienen dentro del sitio (client/public/coa).
 *
 * Cada grupo es un juego de COA del mismo laboratorio y lote, y se asigna a las
 * líneas que lo comparten: el COA de flor vale para la flor de 3.5G y para el
 * frasco de 30ct de la misma cepa; el de vape, para los Disposables; el de pre-roll, para todos los baretos
 * (Pre-Rolls de 2 pack y Pre-Roll Tubes).
 *
 * Las migraciones 0007, 0009 y 0010 los cargan en una base existente y el seed en una
 * base nueva. Desde /admin/lab-reports se pueden editar, ocultar o reemplazar.
 * Si cambias algo aquí, cambia también drizzle/0007_bundled_lab_reports.sql
 * 0009 o 0010 (el test de shared/shared.test.ts los compara).
 */
export type BundledReportGroup = {
  /** Prefijos del slug de producto (las líneas de server/seed.ts). */
  lines: string[];
  title: string;
  lab: string;
  /** Vacío si el certificado no trae número de lote. */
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
    // Un mismo COA (muestra "CBG 2 Flower", sin número de lote) para toda la
    // flor: el PDF es idéntico y solo cambia el nombre del archivo por cepa.
    // Reemplaza a los de HiRes Labs (coa/flower), que la migración 0010 oculta.
    lines: ["cbg-flower", "cbg-flower-30ct"],
    title: "Certificate of Analysis · CBG Flower",
    lab: "FESA Labs",
    batch: "",
    testedOn: "2026-08-21",
    reports: [
      { strain: "socal-gas", fileUrl: "/coa/flower-cbg/socal-gas.pdf", fileName: "SoCal_GAS.pdf", sizeBytes: 218354 },
      { strain: "og-kush", fileUrl: "/coa/flower-cbg/og-kush.pdf", fileName: "OG_Kush.pdf", sizeBytes: 218354 },
      { strain: "king-louis", fileUrl: "/coa/flower-cbg/king-louis.pdf", fileName: "King_Louis.pdf", sizeBytes: 218354 },
      { strain: "gelato", fileUrl: "/coa/flower-cbg/gelato.pdf", fileName: "Gelato.pdf", sizeBytes: 218354 },
      { strain: "toad-venom", fileUrl: "/coa/flower-cbg/toad-venom.pdf", fileName: "Toad_Venom.pdf", sizeBytes: 218354 },
      { strain: "skunk-og", fileUrl: "/coa/flower-cbg/skunk-og.pdf", fileName: "Skunk_OG.pdf", sizeBytes: 218354 },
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
    // Un mismo COA (muestra "CBG Preroll", sin número de lote) para todos los
    // baretos: el PDF es idéntico y solo cambia el nombre del archivo por cepa.
    // Reemplaza a los de HiRes Labs (coa/pre-roll), que la migración 0009 oculta.
    lines: ["pre-rolls", "pre-roll-tube"],
    title: "Certificate of Analysis · Pre-Rolls",
    lab: "FESA Labs",
    batch: "",
    testedOn: "2026-12-14",
    reports: [
      { strain: "socal-gas", fileUrl: "/coa/pre-roll-cbg/socal-gas.pdf", fileName: "SoCal_GAS.pdf", sizeBytes: 123461 },
      { strain: "og-kush", fileUrl: "/coa/pre-roll-cbg/og-kush.pdf", fileName: "OG_Kush.pdf", sizeBytes: 123461 },
      { strain: "king-louis", fileUrl: "/coa/pre-roll-cbg/king-louis.pdf", fileName: "King_Louis.pdf", sizeBytes: 123461 },
      { strain: "gelato", fileUrl: "/coa/pre-roll-cbg/gelato.pdf", fileName: "Gelato.pdf", sizeBytes: 123461 },
      { strain: "toad-venom", fileUrl: "/coa/pre-roll-cbg/toad-venom.pdf", fileName: "Toad_Venom.pdf", sizeBytes: 123461 },
      { strain: "skunk-og", fileUrl: "/coa/pre-roll-cbg/skunk-og.pdf", fileName: "Skunk_OG.pdf", sizeBytes: 123461 },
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
        batch: g.batch || null,
        testedOn: g.testedOn,
        fileUrl: r.fileUrl,
        fileName: r.fileName,
        sizeBytes: r.sizeBytes,
      }))
  );
}

import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BUNDLED_REPORT_GROUPS, bundledReportsFor } from "./bundledReports";
import { isHexColor, parseFacts } from "./const";
import { groupByLine, lineSlug, LINES } from "./lines";
import { parseMoney, parseStateList, shippingFor, subtotalOf } from "./store";

describe("parseFacts", () => {
  it("splits each line on the first colon only", () => {
    expect(parseFacts("Total THC: <10.0 mg\nRatio: 1:2")).toEqual([
      { label: "Total THC", value: "<10.0 mg" },
      { label: "Ratio", value: "1:2" },
    ]);
  });

  it("keeps a line without a colon instead of dropping it", () => {
    expect(parseFacts("Lab tested")).toEqual([{ label: "Lab tested", value: "" }]);
  });

  it("ignores blank lines and empty input", () => {
    expect(parseFacts("\n  \nA: 1\n")).toHaveLength(1);
    expect(parseFacts(null)).toEqual([]);
  });
});

describe("isHexColor", () => {
  it("accepts 3 and 6 digit hex", () => {
    expect(isHexColor("#a335f2")).toBe(true);
    expect(isHexColor("#FFF")).toBe(true);
  });

  it("rejects anything that could carry more than a colour", () => {
    expect(isHexColor("red")).toBe(false);
    expect(isHexColor("#a335f2; background:url(x)")).toBe(false);
    expect(isHexColor("#a335f")).toBe(false);
  });
});

describe("groupByLine", () => {
  const item = (collection: string | null) => ({ collection });

  it("orders known lines as declared, unknown ones after, Other last", () => {
    const groups = groupByLine([
      item(null),
      item("Zeta Line"),
      item(LINES[2].name),
      item(LINES[0].name),
    ]);
    expect(groups.map(g => g.name)).toEqual([
      LINES[0].name,
      LINES[2].name,
      "Zeta Line",
      "Other",
    ]);
  });

  it("derives a URL slug for a line the file doesn't know", () => {
    expect(lineSlug("Limited Drop #2")).toBe("limited-drop-2");
    expect(lineSlug(LINES[1].name)).toBe(LINES[1].slug);
  });
});

describe("store rules", () => {
  const rule = { shippingCents: 599, freeShippingOverCents: 7500 };

  it("charges flat shipping below the free threshold and none at or above it", () => {
    expect(shippingFor(7499, rule)).toBe(599);
    expect(shippingFor(7500, rule)).toBe(0);
    expect(shippingFor(0, rule)).toBe(0);
    expect(shippingFor(100, { shippingCents: 599, freeShippingOverCents: 0 })).toBe(599);
  });

  it("adds up a cart in cents", () => {
    expect(subtotalOf([{ priceCents: 1999, qty: 2 }, { priceCents: 2999, qty: 1 }])).toBe(6997);
  });

  it("parses typed prices and rejects junk", () => {
    expect(parseMoney("34.99")).toBe(3499);
    expect(parseMoney("$1,250")).toBe(125000);
    expect(parseMoney("5.5")).toBe(550);
    expect(parseMoney("abc")).toBeNull();
    expect(parseMoney("1.999")).toBeNull();
  });

  it("normalises a state list and drops unknown codes", () => {
    expect(parseStateList("la, tx ,  zz; LA")).toEqual(["LA", "TX"]);
  });
});

describe("bundled lab reports", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const sql = ["0007_bundled_lab_reports.sql", "0009_preroll_cbg_report.sql", "0010_flower_cbg_report.sql"]
    .map(f => readFileSync(path.join(root, "drizzle", f), "utf8"))
    .join("\n");

  it("ships every PDF in client/public, at the size it declares", () => {
    for (const group of BUNDLED_REPORT_GROUPS) {
      for (const r of group.reports) {
        expect(statSync(path.join(root, "client/public", r.fileUrl)).size).toBe(r.sizeBytes);
      }
    }
  });

  it("is loaded by migrations 0007/0009/0010 for every line that shares it", () => {
    for (const group of BUNDLED_REPORT_GROUPS) {
      for (const r of group.reports) {
        const stmt = sql.split("\n").find(l => l.includes(`,'${r.fileUrl}',`));
        expect(stmt, r.fileUrl).toBeDefined();
        expect(stmt).toContain(`'${group.lab}'`);
        expect(stmt).toContain(group.batch ? `'${group.batch}'` : ",NULL,");
        for (const line of group.lines) expect(stmt).toContain(`'${line}-${r.strain}'`);
      }
    }
  });

  it("gives the 3.5G and 30ct flower the same certificate", () => {
    expect(bundledReportsFor("cbg-flower", "gelato")).toEqual(
      bundledReportsFor("cbg-flower-30ct", "gelato")
    );
    expect(bundledReportsFor("disposable", "skunk-og")).toHaveLength(1);
  });

  it("gives every pre-roll and every flower jar one shared certificate per kind", () => {
    for (const line of ["pre-rolls", "pre-roll-tube", "cbg-flower", "cbg-flower-30ct"]) {
      for (const strain of ["socal-gas", "og-kush", "king-louis", "gelato", "toad-venom", "skunk-og"]) {
        const reports = bundledReportsFor(line, strain);
        expect(reports, `${line}-${strain}`).toHaveLength(1);
        expect(reports[0].lab).toBe("FESA Labs");
        expect(reports[0].batch).toBeNull();
      }
    }
  });
});

/* SIGNAL LAB sample data. Everything here is FICTIONAL sample data, labelled as such in the UI. */

export interface SampleDoc {
  id: string;
  label: string;
  type: string;
  text: string;
}

export const sampleDocs: SampleDoc[] = [
  {
    id: "invoice",
    label: "Invoice",
    type: "invoice",
    text: `TAX INVOICE
Invoice No: INV-2026-0418
Invoice Date: 14/11/2026
Due Date: 14/12/2026

Bill To: Kaveri Textiles Pvt Ltd, Nashik
GSTIN: 27AABCK1234M1Z5

Item                         Qty   Rate      Amount
Cotton yarn (40s)            120   210.00    25,200.00
Dye batch - indigo            15   980.00    14,700.00
Packing material              40    35.00     1,400.00

Subtotal                                     41,300.00
GST 18%                                       7,434.00
Total Amount Due                             48,734.00`,
  },
  {
    id: "po",
    label: "Purchase order",
    type: "purchase_order",
    text: `PURCHASE ORDER
PO Number: PO-88213
Date: 02/12/2026
Vendor: Deccan Office Supplies, Pune

Item                         Qty   Rate      Amount
A4 paper (ream)               50   260.00    13,000.00
Toner cartridge                6  2,450.00   14,700.00
Whiteboard markers            24    45.00     1,080.00

Subtotal                                     28,780.00
GST 18%                                       5,180.40
Total                                        34,960.40
Delivery by: 10/12/2026`,
  },
  {
    id: "leave",
    label: "Leave request",
    type: "leave_request",
    text: `To: HR Department
Subject: Leave application

Employee: Ananya Kulkarni
Employee ID: EMP-2291
Department: Analytics

I request leave from 22/12/2026 to 19/12/2026 for a family function.
Total days requested: 4
Reporting manager: R. Deshmukh

Regards,
Ananya`,
  },
];

/* ── Business Insight Explorer · fictional retail chain, FY sample ── */

export const regions = ["Pune", "Mumbai", "Nagpur", "Nashik"] as const;
export const categories = ["Electronics", "Apparel", "Grocery", "Home"] as const;
export const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

export type Region = (typeof regions)[number];
export type Category = (typeof categories)[number];

export interface SalesRow {
  month: (typeof months)[number];
  region: Region;
  category: Category;
  revenue: number; // ₹ thousands
  orders: number;
  returns: number;
}

/* Deterministic generator so the dataset is stable across renders (no Math.random). */
function seeded(n: number) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const regionBase: Record<Region, number> = { Pune: 1.15, Mumbai: 1.4, Nagpur: 0.8, Nashik: 0.7 };
const categoryBase: Record<Category, number> = { Electronics: 210, Apparel: 140, Grocery: 120, Home: 90 };
const seasonal = [0.9, 0.85, 0.95, 0.92, 0.88, 0.9, 0.95, 1.0, 1.05, 1.35, 1.25, 1.1]; // festive Oct–Nov
const returnRate: Record<Category, number> = { Electronics: 0.06, Apparel: 0.11, Grocery: 0.015, Home: 0.04 };

export const salesData: SalesRow[] = (() => {
  const rows: SalesRow[] = [];
  let i = 0;
  months.forEach((month, m) => {
    regions.forEach((region) => {
      categories.forEach((category) => {
        i++;
        const noise = 0.9 + seeded(i) * 0.2;
        const growth = 1 + m * 0.012;
        const revenue = Math.round(categoryBase[category] * regionBase[region] * seasonal[m] * noise * growth);
        const orders = Math.round(revenue * (category === "Grocery" ? 9 : category === "Electronics" ? 0.8 : 2.4));
        const returns = Math.round(orders * returnRate[category] * (0.8 + seeded(i + 999) * 0.4));
        rows.push({ month, region, category, revenue, orders, returns });
      });
    });
  });
  return rows;
})();

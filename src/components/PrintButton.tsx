"use client";

/** Opens the browser's print dialog, where "Save as PDF" saves the page as a PDF. */
export default function PrintButton({ label = "↓ Download PDF" }: { label?: string }) {
  return <button type="button" className="btn2" onClick={() => window.print()}>{label}</button>;
}

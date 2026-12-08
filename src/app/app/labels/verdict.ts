// Shared labels for FSSAI label check results.
export const VERDICT = {
  compliant: { label: "Compliant", tone: "good", note: "No failures found in what was supplied." },
  minor: { label: "Minor fixes", tone: "warn", note: "Small corrections needed before the next print run." },
  major: { label: "Major changes", tone: "bad", note: "The label must be changed before sale." },
} as const;

export const STATUS = {
  pass: { label: "Pass", tone: "good" },
  fail: { label: "Fail", tone: "bad" },
  warn: { label: "Check", tone: "warn" },
  na: { label: "N/A", tone: "na" },
} as const;

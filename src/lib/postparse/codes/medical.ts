// Reference explanations, not extracted findings. Match codes case-insensitively
// and retain the document's verbatim source before presenting a match as a result.
export const medicalCodes = {
  // Source: https://x12.org/codes/claim-adjustment-reason-codes
  // Interpretation: https://x12.org/resources/requests-for-interpretation/rfi-2052-casco45-being-used-denial
  "CO-45": {
    code: "CO-45",
    title: "A charge above the allowed amount",
    explanation:
      "The charge exceeds the fee schedule or allowed amount. This adjustment is not, by itself, a denial of your entire claim.",
    source:
      "Charge exceeds fee schedule/maximum allowable or contracted/legislated fee arrangement.",
    sourceUrl: "https://x12.org/codes/claim-adjustment-reason-codes",
    interpretationUrl:
      "https://x12.org/resources/requests-for-interpretation/rfi-2052-casco45-being-used-denial",
    verificationHint:
      "Check the explanation of benefits and ask your insurer what, if anything, you owe. Do not treat the adjustment as your balance.",
  },
  // Source: https://x12.org/codes/claim-adjustment-reason-codes
  "CO-16": {
    code: "CO-16",
    title: "Missing information or a billing error",
    explanation:
      "The claim is missing information or has a submission or billing error. Check the accompanying remark code for the specific issue.",
    source:
      "Claim/service lacks information or has submission/billing error(s).",
    sourceUrl: "https://x12.org/codes/claim-adjustment-reason-codes",
    verificationHint:
      "Ask your provider or insurer which information needs correcting. The reason code alone does not identify the missing detail.",
  },
} as const;

// Source: https://www.healthcare.gov/appeal-insurance-company-decision/internal-appeals/
// This source uses RECEIPT, not the printed notice date. A blanket printed-date
// + 180 calculation would misstate this rule. Keep it reference-only; never use
// today or infer receipt from the letter date to generate a personal deadline.
export const medicalAppealWindow = {
  label: "Internal insurance appeals",
  referenceDays: 180,
  startsFrom: "receipt_of_denial_notice",
  explanation:
    "For internal appeals covered by this guidance, Healthcare.gov describes 180 days from receiving a denial notice. Check your plan and letter; urgent cases can follow a different process.",
  source:
    "You must file your internal appeal within 180 days (6 months) of receiving notice that your claim was denied.",
  sourceUrl:
    "https://www.healthcare.gov/appeal-insurance-company-decision/internal-appeals/",
  date: null,
  confidence: "low",
  verificationHint:
    "Verify on your original letter. Confirm the applicable deadline and receipt date with your insurer; this reference is not your personal deadline.",
} as const;

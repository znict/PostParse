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

// Group codes say which party an adjustment applies to. Titles come from
// https://x12.org/codes/claim-adjustment-group-codes (checked 12/06/2026); that
// page lists titles only, so the explanations below stay deliberately general
// and always send the reader back to the explanation of benefits.
// CR is not listed on that page and is intentionally left unmatched.
export type ClaimGroup = { title: string; explanation: string };

export const claimGroupCodes: Record<string, ClaimGroup | undefined> = {
  CO: {
    title: "Contractual Obligation",
    explanation:
      "Group CO (Contractual Obligation) falls under the provider's agreement with the payer. These amounts are generally not billed to the patient.",
  },
  PR: {
    title: "Patient Responsibility",
    explanation:
      "Group PR (Patient Responsibility) means the payer assigned this amount to you.",
  },
  OA: {
    title: "Other Adjustment",
    explanation:
      "Group OA (Other Adjustment) is a general category. Check your explanation of benefits to see who is responsible for the amount.",
  },
  PI: {
    title: "Payor Initiated Reduction",
    explanation:
      "Group PI (Payor Initiated Reduction) means the payer reduced the amount on its own. Check your explanation of benefits to see who is responsible for the amount.",
  },
};

// Reason (CARC) wording below was checked against
// https://x12.org/codes/claim-adjustment-reason-codes on 12/06/2026; `source`
// is the code's official title or description. A group code plus one of these
// reasons is combined at lookup time, so "PR-1" and "CO-97" both resolve.
export type ClaimReason = {
  title: string;
  explanation: string;
  source: string;
  sourceUrl: string;
};

const CARC_URL = "https://x12.org/codes/claim-adjustment-reason-codes";

export const claimReasonCodes: Record<number, ClaimReason | undefined> = {
  1: {
    title: "Deductible amount",
    explanation:
      "This amount counts toward your deductible, the amount you pay before your plan starts paying.",
    source: "Deductible Amount",
    sourceUrl: CARC_URL,
  },
  2: {
    title: "Coinsurance amount",
    explanation:
      "This is your share of the cost, usually a percentage of the allowed amount.",
    source: "Coinsurance Amount",
    sourceUrl: CARC_URL,
  },
  3: {
    title: "Co-payment amount",
    explanation: "A fixed co-payment applies to this service.",
    source: "Co-payment Amount",
    sourceUrl: CARC_URL,
  },
  16: {
    title: "Missing information or a billing error",
    explanation:
      "The claim or service lacks information or has a submission or billing error. Check the accompanying remark code for the specific issue.",
    source:
      "Claim/service lacks information or has submission/billing error(s).",
    sourceUrl: CARC_URL,
  },
  18: {
    title: "Duplicate claim or service",
    explanation:
      "The payer treated this as an exact duplicate of a claim or service it already processed. Ask your provider whether the service was billed twice.",
    source: "Exact duplicate claim/service",
    sourceUrl: CARC_URL,
  },
  22: {
    title: "May be covered by another payer",
    explanation:
      "The payer says this care may be covered by another payer through coordination of benefits. Check whether you have other coverage on file.",
    source:
      "This care may be covered by another payer per coordination of benefits.",
    sourceUrl: CARC_URL,
  },
  29: {
    title: "Filing time limit expired",
    explanation:
      "The payer says the time limit for filing has expired. Ask your provider and your insurer who is responsible for the amount.",
    source: "The time limit for filing has expired.",
    sourceUrl: CARC_URL,
  },
  45: {
    title: "A charge above the allowed amount",
    explanation:
      "The charge exceeds the fee schedule, maximum allowable amount, or contracted fee arrangement.",
    source:
      "Charge exceeds fee schedule/maximum allowable or contracted/legislated fee arrangement.",
    sourceUrl: CARC_URL,
  },
  50: {
    title: "Not deemed medically necessary",
    explanation:
      "The payer decided this service is not medically necessary and did not cover it. Appeal rights may apply, so check the notice.",
    source:
      "These are non-covered services because this is not deemed a 'medical necessity' by the payer.",
    sourceUrl: CARC_URL,
  },
  96: {
    title: "Non-covered charge",
    explanation:
      "The payer did not cover this charge. Check the remark code and your plan documents.",
    source: "Non-covered charge(s).",
    sourceUrl: CARC_URL,
  },
  97: {
    title: "Included in another service",
    explanation:
      "The payer says this service is included in the payment for another service it already processed. Ask what it was combined with.",
    source:
      "The benefit for this service is included in the payment/allowance for another service/procedure that has already been adjudicated.",
    sourceUrl: CARC_URL,
  },
  109: {
    title: "Sent to the wrong payer",
    explanation:
      "The payer says this service is not covered by this payer or contractor and must go to the correct one. Check that your provider billed the right insurer.",
    source: "Claim/service not covered by this payer/contractor.",
    sourceUrl: CARC_URL,
  },
  119: {
    title: "Benefit maximum reached",
    explanation:
      "The benefit maximum for this time period or occurrence has been reached.",
    source:
      "Benefit maximum for this time period or occurrence has been reached.",
    sourceUrl: CARC_URL,
  },
  197: {
    title: "Prior authorization missing",
    explanation:
      "The payer says precertification, authorization, notification, or pre-treatment approval was absent. Ask your provider whether it was requested.",
    source: "Precertification/authorization/notification/pre-treatment absent.",
    sourceUrl: CARC_URL,
  },
  204: {
    title: "Not covered by your plan",
    explanation:
      "The service, equipment, or drug is not covered under your current benefit plan. Check your plan documents.",
    source:
      "This service/equipment/drug is not covered under the patient's current benefit plan",
    sourceUrl: CARC_URL,
  },
};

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

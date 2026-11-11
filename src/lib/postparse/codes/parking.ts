// NYC Department of Finance references apply to NYC only. A code from another
// city must not be matched to this table without confirming the jurisdiction.
// Fine amounts are deliberately omitted: use the amount on the original ticket.
export const parkingCodes = {
  // Source: https://www.nyc.gov/site/finance/vehicles/services-violation-codes.page
  "21": {
    code: "21",
    jurisdiction: "New York City",
    title: "Street-cleaning restrictions",
    explanation:
      "Parking where posted street-cleaning restrictions prohibit it. Check the sign, location, and time recorded on your ticket.",
    sourceUrl:
      "https://www.nyc.gov/site/finance/vehicles/services-violation-codes.page",
    verificationHint:
      "Verify the code and circumstances on your original NYC ticket. Restrictions and exceptions depend on the location and signs.",
  },
  // Source: https://www.nyc.gov/site/finance/vehicles/services-violation-codes.page
  "38": {
    code: "38",
    jurisdiction: "New York City",
    title: "Parking-meter receipt not displayed",
    explanation:
      "Failure to show a parking-meter receipt or tag in the windshield. Check your payment record and the applicable exceptions in the official rule.",
    sourceUrl:
      "https://www.nyc.gov/site/finance/vehicles/services-violation-codes.page",
    verificationHint:
      "Verify on your original NYC ticket. Check payment method, grace periods, and exceptions with NYC DOF before drawing a conclusion.",
  },
  // Source: https://www.nyc.gov/site/finance/vehicles/services-violation-codes.page
  "40": {
    code: "40",
    jurisdiction: "New York City",
    title: "Parking near a fire hydrant",
    explanation:
      "Stopping, standing, or parking too close to a fire hydrant. Review the location and the full official rule, including its exceptions.",
    sourceUrl:
      "https://www.nyc.gov/site/finance/vehicles/services-violation-codes.page",
    verificationHint:
      "Verify on your original NYC ticket. This short explanation does not replace the complete rule or establish whether the ticket is valid.",
  },
} as const;

// Source: https://www.nyc.gov/site/finance/vehicles/dispute-a-ticket.page
// This is the hearing-request window to avoid late penalties, not a claim that
// all dispute rights disappear afterward. Never apply it to non-NYC tickets.
export const parkingHearingWindow = {
  label: "NYC parking-ticket hearings",
  jurisdiction: "New York City",
  referenceDays: 30,
  startsFrom: "printed_ticket_issue_date",
  explanation:
    "NYC DOF says to request a hearing within 30 days after a ticket was issued to avoid late penalties. This is not a blanket cutoff for every dispute.",
  source:
    "To dispute a ticket, you must request a hearing within 30 days after the ticket was issued to avoid paying late penalties.",
  sourceUrl: "https://www.nyc.gov/site/finance/vehicles/dispute-a-ticket.page",
  date: null,
  confidence: "low",
  verificationHint:
    "Verify on your original ticket. Confirm the issue date, printed instructions, and case status with NYC DOF; never calculate from today.",
} as const;

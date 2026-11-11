// Source: https://www.irs.gov/individuals/understanding-your-cp2000-series-notice
// Timing source: https://www.irs.gov/taxtopics/tc652
export const taxCodes = {
  // Sources: https://www.irs.gov/individuals/understanding-your-cp2000-series-notice
  // https://www.irs.gov/taxtopics/tc652
  CP2000: {
    code: "CP2000",
    title: "A proposed change, not a bill",
    explanation:
      "The IRS found a difference between your return and information reported by others, such as an employer or bank. Review the proposed changes before you respond.",
    sourceUrl:
      "https://www.irs.gov/individuals/understanding-your-cp2000-series-notice",
    verificationHint:
      "Compare the notice with your records. Follow the response date and instructions printed on your original notice.",
    // Source: https://www.irs.gov/taxtopics/tc652
    responseWindow: {
      label: "CP2000 responses",
      referenceDays: 30,
      startsFrom: "printed_notice_date",
      explanation:
        "IRS guidance generally calls for a response within 30 days of the notice date for US residents. The date printed on your notice takes priority; different circumstances can change the window.",
      source:
        "Respond within 30 days of the date of the notice or 60 days if you live outside the United States for a quick resolution.",
      sourceUrl: "https://www.irs.gov/taxtopics/tc652",
      date: null,
      confidence: "low",
      verificationHint:
        "Verify on your original letter. Do not calculate from today or assume a response date when the printed notice date is missing.",
    },
  },
} as const;

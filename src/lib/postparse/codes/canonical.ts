// Documents print the same code in many shapes ("CO 45", "co-45", "CO45",
// "CP 2000"). Table keys use one canonical shape, so a printed variant must be
// rewritten before lookup or a valid code silently loses its explanation.
//
// A bare number such as "45" is never guessed into a group: the group (CO, PR,
// OA, PI) changes who owes the amount, so it stays unmatched.
const MEDICAL_CODE = /^(CO|PR|OA|PI|CR)\s*[-_:./]?\s*0*(\d{1,4})$/;
const TAX_NOTICE_CODE = /^CP\s*[-_.]?\s*(\d{2,4}[A-Z]?)$/;

export function canonicalizeCode(documentType: string, raw: string): string {
  const compact = raw.trim().replace(/\s+/g, " ").toUpperCase();

  if (documentType === "medical_bill") {
    const match = MEDICAL_CODE.exec(compact);
    return match ? `${match[1]}-${Number(match[2])}` : compact;
  }

  if (documentType === "tax_notice") {
    // Leading zeros are part of some IRS notice names (CP05), so keep them.
    const match = TAX_NOTICE_CODE.exec(compact);
    return match ? `CP${match[1]}` : compact;
  }

  return compact;
}

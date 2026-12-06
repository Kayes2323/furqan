// Umrah Journey — shared Bengali-digit formatting for counters.
// Pure helper, no I/O. Western digits are never shown in Umrah counters.
export function toBnDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

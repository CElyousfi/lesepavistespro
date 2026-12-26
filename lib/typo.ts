/**
 * French typography for displayed strings: no line break before « : ? ! ; »
 * nor inside the phone number. Only spaces become non-breaking spaces.
 */
export function fr(text: string): string {
  return text
    .replace(/ ([:?!;»])/g, '\u00a0$1')
    .replace(/« /g, '«\u00a0')
    .replace(/06 02 42 73 45/g, '06\u00a002\u00a042\u00a073\u00a045');
}

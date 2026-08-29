const MULTI_SPACE = /\s+/g;

const isAllowedChar = (ch: string): boolean => {
  const code = ch.codePointAt(0);
  if (code === undefined) {
    return false;
  }
  const isAscii = code <= 0x7f;
  const isCyrillic = code >= 0x0400 && code <= 0x04ff;
  return isAscii || isCyrillic;
};

export const sanitize = (input: string): string => {
  let stripped = '';
  for (const ch of input) {
    if (isAllowedChar(ch)) {
      stripped += ch;
    }
  }
  return stripped.replace(MULTI_SPACE, ' ').trim().toLowerCase();
};

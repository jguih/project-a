export interface ParsedAsciiArt {
  text: string;
  width: number;
  height: number;
}

function normalizeLineEndings(text: string): string {
  return text.replace(/\r\n?/g, '\n');
}

function stripSingleTrailingEof(text: string): string {
  return text.replace(/\n$/g, '');
}

export function parseAsciiArt(
  raw: string,
  tokens?: Record<string, string>,
): ParsedAsciiArt {
  let content = normalizeLineEndings(raw);
  content = stripSingleTrailingEof(content);

  // Optionally replace token before width padding
  if (tokens) {
    for (const [token, replacement] of Object.entries(tokens)) {
      content = content.replaceAll(token, replacement);
    }
  }

  if (content.length === 0) {
    return { text: '', width: 0, height: 0 };
  }

  // Split lines and compute max width
  const rawLines = content.split('\n');
  const widths = rawLines.map((line) => [...line].length);
  const width = Math.max(...widths);

  // Pad every row to the max width to guarantee a fixed rectangle
  const paddedLines = rawLines.map((line, i) => line + ' '.repeat(width - widths[i]));

  return {
    text: paddedLines.join('\n'),
    width,
    height: paddedLines.length,
  };
}

export function parseAsciiFrames(raw: string) {
  let content = normalizeLineEndings(raw);
  content = stripSingleTrailingEof(content);

  console.log(raw);
}

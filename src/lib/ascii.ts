type FrameMeta = { w: number; h: number; text: string };

function normalizeLineEndings(text: string): string {
  return text.replace(/\r\n?/g, '\n');
}

function stripSingleTrailingEof(text: string): string {
  return text.replace(/\n$/g, '');
}

const FRAME_HEADER_RE = /^\$\r?\n\$ @frame (?<id>\S+)\r?\n\$$/gm;
const FRAME_LINE_MARKER = '#';
const FRAME_LINE_PREFIX = '#  ';

function assertOnlyBlankLines(lines: readonly string[], context: string): void {
  const unexpected = lines.find((line) => line !== '');
  if (unexpected !== undefined) {
    throw new Error(`Unexpected content ${context}: ${JSON.stringify(unexpected)}`);
  }
}

function padLinesToMaxWidth(lines: readonly string[]): string[] {
  let maxWidth = 0;
  for (const line of lines) {
    if (line.length > maxWidth) maxWidth = line.length;
  }

  return lines.map((line) => line.padEnd(maxWidth, ' '));
}

function extractHashDelimitedFrame(block: string, id: string): FrameMeta {
  if (!/^\r?\n/.test(block)) {
    throw new Error(
      `Frame "${id}" is missing a line break after its closing "$" line.`,
    );
  }

  const lines = block.replace(/^\r?\n/, '').split(/\r?\n/);
  const frameLines: string[] = [];

  let endIndex = 0;
  for (; endIndex < lines.length; endIndex++) {
    const line = lines[endIndex];
    if (line === undefined || !line.startsWith(FRAME_LINE_MARKER)) break;

    if (line === FRAME_LINE_MARKER) {
      frameLines.push('');
      continue;
    }

    if (!line.startsWith(FRAME_LINE_PREFIX)) {
      throw new Error(
        `Frame "${id}" line ${endIndex + 1} must start with "${FRAME_LINE_PREFIX}" (or be "${FRAME_LINE_MARKER}" for an empty row): ${JSON.stringify(line)}`,
      );
    }

    frameLines.push(line.slice(FRAME_LINE_PREFIX.length).trimEnd());
  }

  if (frameLines.length === 0) {
    throw new Error(
      `Frame "${id}" has no "#"-prefixed lines directly after its header.`,
    );
  }

  assertOnlyBlankLines(lines.slice(endIndex), `after frame "${id}"`);
  const paddedFrameLines = padLinesToMaxWidth(frameLines);
  const frame = paddedFrameLines.join('\n');

  return {
    w: paddedFrameLines[0].length,
    h: paddedFrameLines.length,
    text: frame,
  };
}

export function parseAsciiFrames(raw: string): Record<string, FrameMeta> {
  let content = normalizeLineEndings(raw);
  content = stripSingleTrailingEof(content);

  const matches = [...content.matchAll(FRAME_HEADER_RE)];
  const firstMatch = matches[0];

  if (!firstMatch) {
    throw new Error('No valid ASCII frame headers found.');
  }

  const preamble = content.slice(0, firstMatch.index);
  if (preamble.length > 0) {
    assertOnlyBlankLines(preamble.split(/\r?\n/), 'before first frame header');
  }

  const frames: Record<string, FrameMeta> = Object.create(null);

  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    if (!match) {
      throw new Error(`Unexpected empty regex match at index ${i}.`);
    }

    const id = match.groups?.id;
    if (!id) {
      throw new Error(`Frame header at index ${match.index} is missing an id.`);
    }

    if (Object.hasOwn(frames, id)) {
      throw new Error(`Duplicate frame id "${id}".`);
    }

    const contentStart = match.index + match[0].length;
    const contentEnd = matches[i + 1]?.index ?? content.length;

    frames[id] = extractHashDelimitedFrame(content.slice(contentStart, contentEnd), id);
  }

  return frames;
}

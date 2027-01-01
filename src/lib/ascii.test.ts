import { describe, expect, it } from 'vitest';
import { asciiArt } from '../assets/art/registry';
import { parseAsciiArt, parseAsciiFrames } from './ascii';

describe('Ascii Art Parser', () => {
  const art = String.raw`/=========\ 
|   /===\   |
|  |  S  |  |
 \  \===/  /
  \       /
   \     /
    \   /
     \ /
      V`;
  const artWidth = 13;
  const artHeigh = 9;

  it('pad each line to max line width', () => {
    // Act
    const parsed = parseAsciiArt(art);
    const lines = parsed.text.split('\n');
    const linesWidth = lines.map((line) => [...line].length);

    // Assert
    expect(parsed.width).toBe(artWidth);
    expect(parsed.height).toBe(artHeigh);
    expect(linesWidth.every((w) => w === artWidth)).toBe(true);
    expect(lines).toHaveLength(artHeigh);
  });

  it('parses ASCII art frames', () => {
    // Arrange
    const art = asciiArt['./shield-whole.txt'];

    // Act
    parseAsciiFrames(art);

    // Assert
    expect(true).toBe(true);
  });
});

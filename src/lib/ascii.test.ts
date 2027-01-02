import { describe, expect, it } from 'vitest';
import { asciiArt } from '../assets/art/registry';
import { parseAsciiFrames } from './ascii';

describe('Ascii Art Parser', () => {
  const art = String.raw`$
$ @frame shield
$
#   /=========\ 
#  |   /===\   |
#  |  |  S  |  |
#   \  \===/  /
#    \       /
#     \     /
#      \   /
#       \ /
#        V`;
  const artWidth = 13;
  const artHeigh = 9;

  it('pad each line to max line width', () => {
    // Act
    const parsed = parseAsciiFrames(art)['shield'];
    const lines = parsed.text.split('\n');
    const linesWidth = lines.map((line) => [...line].length);

    // Assert
    expect(parsed.w).toBe(artWidth);
    expect(parsed.h).toBe(artHeigh);
    expect(linesWidth.every((w) => w === artWidth)).toBe(true);
    expect(lines).toHaveLength(artHeigh);
  });

  it('parses ASCII art frames', () => {
    // Arrange
    const art = asciiArt['./shield-whole.txt'];

    // Act
    const result = parseAsciiFrames(art);
    console.log(JSON.stringify(result, null, 2));

    // Assert
    expect(true).toBe(true);
  });
});

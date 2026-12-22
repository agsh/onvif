/**
 * What a device sends cannot hold up the process or stay in memory.
 *
 * @jest-environment node
 */

import { parseXml } from '../../src/utils/parser';

const text = (value: string) => parseXml(`<a>${value}</a>`).a;

describe('entities', () => {
  it('leaves stray ampersands and unknown references as they are, and decodes the rest', () => {
    expect(text('a & b &amp; c &unknown; &lt;&#65;&#x42;&gt; &&amp;; &')).toBe('a & b & c &unknown; <AB> &&; &');
  });

  it('takes a text of ampersands in linear time', () => {
    const size = 2 ** 20;
    const started = performance.now();
    expect(text(`${'&'.repeat(size)};`)).toHaveLength(size + 1);
    // Searching for the `;` anew at each `&` took several seconds.
    expect(performance.now() - started).toBeLessThan(1000);
  });
});

describe('names', () => {
  it('are converted alike once the name cache is full', () => {
    const names = Array.from({ length: 6000 }, (_, index) => `Name${index}`);
    const xml = `<a>${names.map((name) => `<${name}>1</${name}>`).join('')}</a>`;
    const keys = names.map((name) => name.replace('N', 'n'));
    expect(Object.keys(parseXml(xml).a)).toEqual(keys);
    expect(Object.keys(parseXml(xml).a)).toEqual(keys);
  });
});

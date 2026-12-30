import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatBookmark,
  normalizeBookmarkUrl,
  parseBookmarks,
} from '../src/lib/bookmarks.js';

test('normalizes URLs with and without https:// to the same saved value', () => {
  const withProtocol = normalizeBookmarkUrl('https://www.example.com');
  const withoutProtocol = normalizeBookmarkUrl('www.example.com');

  assert.equal(withProtocol, 'https://www.example.com/');
  assert.equal(withoutProtocol, withProtocol);
});

test('recovers from empty, corrupted, legacy, and non-array storage values', () => {
  for (const value of [
    null,
    '',
    '{not json',
    JSON.stringify(['https://www.example.com']),
    JSON.stringify({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
  ]) {
    assert.doesNotThrow(() => parseBookmarks(value));
    assert.deepEqual(parseBookmarks(value), []);
  }
});

test('drops malformed entries while retaining valid bookmarks', () => {
  const value = JSON.stringify([
    { url: 'https://www.example.com/', slug: 'mona-7fk2' },
    { url: 'javascript:alert(1)', slug: 'mona-8gh3' },
    { url: 'https://www.example.com/', slug: 'invalid' },
    null,
  ]);

  assert.deepEqual(parseBookmarks(value), [
    { url: 'https://www.example.com/', slug: 'mona-7fk2' },
  ]);
});

test('formats a bookmark with the exact " :: " separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com/', slug: 'mona-7fk2' }),
    'https://www.example.com/ :: mona-7fk2',
  );
});

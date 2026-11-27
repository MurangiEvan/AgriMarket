import assert from 'node:assert/strict';
import test from 'node:test';

import { safeUploadName } from './upload-names';

test('plain file names are kept', () => {
  assert.equal(safeUploadName('CIPC certificate (1).pdf', 'application/pdf'), 'CIPC certificate -1.pdf');
  assert.equal(safeUploadName('listing-photo.jpg', 'image/jpeg'), 'listing-photo.jpg');
});

test('accents, dashes, emoji and quotes become plain ASCII', () => {
  const name = safeUploadName('Bürger – “Tax” 🍅 2026.PDF', 'application/pdf');
  assert.match(name, /^[\x20-\x7e]+$/);
  assert.doesNotMatch(name, /["\\/]/);
  assert.equal(name, 'Burger - Tax - 2026.pdf');
});

test('a missing or unusable name still gives a file name with the right extension', () => {
  assert.equal(safeUploadName('', 'application/pdf'), 'upload.pdf');
  assert.equal(safeUploadName('🍅🍅', 'image/png'), 'upload.png');
  assert.equal(safeUploadName('scan', 'image/jpeg'), 'scan.jpg');
  assert.equal(safeUploadName('مستند.pdf', 'application/pdf'), 'upload.pdf');
});

test('very long names are shortened', () => {
  assert.ok(safeUploadName(`${'a'.repeat(300)}.pdf`, 'application/pdf').length <= 84);
});

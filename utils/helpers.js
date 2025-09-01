'use strict';

function generateRandomString(length = 8) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let out = '';
  for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function buildDummyFile(name = 'file.bin', sizeBytes = 1024, mimeType = 'application/octet-stream') {
  return {
    name,
    mimeType,
    buffer: Buffer.alloc(sizeBytes, 0),
  };
}

function smallPngFile(name = 'image.png') {
  // 1x1 transparent PNG
  const base64 =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAoMBgN4gAoMAAAAASUVORK5CYII=';
  return {
    name,
    mimeType: 'image/png',
    buffer: Buffer.from(base64, 'base64'),
  };
}

module.exports = {
  generateRandomString,
  buildDummyFile,
  smallPngFile,
};



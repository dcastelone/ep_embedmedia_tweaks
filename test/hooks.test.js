'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');

global.$ = {trim: (value) => String(value).trim()};
const hooks = require('../static/js/hooks');

test('converts supported YouTube and Vimeo URLs to sandboxable iframe markup', () => {
  const youtube = hooks.cleanEmbedCode('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10');
  const short = hooks.cleanEmbedCode('https://youtu.be/dQw4w9WgXcQ?t=10');
  const vimeo = hooks.cleanEmbedCode('https://vimeo.com/123456');
  assert.match(youtube, /^<iframe /);
  assert.match(youtube, /youtube-nocookie\.com\/embed\/dQw4w9WgXcQ\?t=10/);
  assert.match(short, /youtube-nocookie\.com\/embed\/dQw4w9WgXcQ\?t=10/);
  assert.match(vimeo, /player\.vimeo\.com\/video\/123456/);
});

test('rejects host-confusion URLs, unsupported schemes, markup, and scripts', () => {
  const rejected = [
    'https://evil.example/?next=youtube.com/watch?v=abc',
    'https://youtube.com.evil.example/watch?v=abc',
    'javascript:alert(1)',
    '<img src=x onerror=alert(1)>',
    '<script>alert(1)</script><iframe src="https://youtube.com"></iframe>',
  ];
  for (const value of rejected) assert.equal(hooks.cleanEmbedCode(value), null, value);
});

test('maps embed attributes to stable Etherpad classes', () => {
  assert.deepEqual(hooks.aceAttribsToClasses('', {key: 'embedMedia', value: 'encoded'}), ['embedMedia:encoded']);
  assert.equal(hooks.aceAttribsToClasses('', {key: 'bold', value: 'true'}), undefined);
});

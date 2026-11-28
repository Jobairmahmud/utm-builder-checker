// Run: node test.js
const assert = require('node:assert');
const { build, check, channelFor } = require('./utm.js');

assert.strictEqual(channelFor('google', 'cpc'), 'Paid Search');
assert.strictEqual(channelFor('facebook', 'paid_social'), 'Paid Social');
assert.strictEqual(channelFor('m.facebook.com', 'referral'), 'Organic Social');
assert.strictEqual(channelFor('newsletter', 'email'), 'Email');
assert.strictEqual(channelFor('partner', 'affiliate'), 'Affiliates');
assert.strictEqual(channelFor('google', 'organic'), 'Organic Search');
assert.strictEqual(channelFor('mysite', 'banner'), 'Display');
assert.strictEqual(channelFor('mysite', 'whatsapp_share'), 'Unassigned');
assert.strictEqual(channelFor('', ''), 'Direct');

assert.strictEqual(
  build('https://shop.com/sale', { utm_source: 'Facebook', utm_medium: 'paid social', utm_campaign: 'BFCM 2026' }),
  'https://shop.com/sale?utm_source=facebook&utm_medium=paid_social&utm_campaign=bfcm_2026',
);

const ok = check('https://shop.com/?utm_source=google&utm_medium=cpc&utm_campaign=brand');
assert.strictEqual(ok.issues.length, 0);
assert.strictEqual(ok.channel, 'Paid Search');

const bad = check('https://shop.com/#offer?utm_source=Facebook&utm_campain=x');
assert.ok(bad.issues.some((i) => i.msg.includes('Missing utm_source')), 'UTMs after # are not read');

const caps = check('https://shop.com/?utm_source=Facebook&utm_medium=CPC&utm_campain=x');
assert.ok(caps.issues.some((i) => i.msg.includes('utm_source has capitals')));
assert.ok(caps.issues.some((i) => i.msg.includes('"utm_campain" is not')));

assert.ok(check('not a url').issues[0].msg === 'Not a valid URL');
console.log('all tests passed');

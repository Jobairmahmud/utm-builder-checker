// UTM link builder and checker with GA4 default channel group prediction.
// Browser: window.UTM. Node: module.exports.
(function (root) {
  // shortcut: short source lists, not Google's full category file; extend these if a source lands in the wrong channel.
  const SEARCH = ['google', 'bing', 'yahoo', 'duckduckgo', 'baidu', 'yandex', 'ecosia', 'naver'];
  const SOCIAL = ['facebook', 'fb', 'instagram', 'ig', 'linkedin', 'twitter', 'x', 't.co', 'pinterest', 'reddit', 'snapchat', 'tiktok', 'threads', 'whatsapp', 'quora'];
  const VIDEO = ['youtube', 'vimeo', 'twitch', 'dailymotion'];
  const PAID_MEDIUM = /^(.*cp.*|ppc|retargeting|paid.*)$/;

  const has = (list, source) => list.some((s) => source === s || source.startsWith(s + '.') || source.endsWith('.' + s) || source.includes(s + '.com'));

  // Mirrors the order of GA4's default channel group rules (simplified).
  function channelFor(source = '', medium = '', campaign = '') {
    const s = source.toLowerCase(), m = medium.toLowerCase(), c = campaign.toLowerCase();
    if (!s && !m) return 'Direct';
    if (c.includes('cross-network')) return 'Cross-network';
    const paid = PAID_MEDIUM.test(m);
    if (has(SEARCH, s) && paid) return 'Paid Search';
    if (has(SOCIAL, s) && paid) return 'Paid Social';
    if (has(VIDEO, s) && paid) return 'Paid Video';
    if (['display', 'banner', 'expandable', 'interstitial', 'cpm'].includes(m)) return 'Display';
    if (paid) return 'Paid Other';
    if (has(SEARCH, s) || m === 'organic') return 'Organic Search';
    if (has(SOCIAL, s) || ['social', 'social-network', 'social-media', 'sm', 'social network', 'social media'].includes(m)) return 'Organic Social';
    if (has(VIDEO, s) || m.includes('video')) return 'Organic Video';
    if (/^e[-_ ]?mail$/.test(s) || /^e[-_ ]?mail$/.test(m)) return 'Email';
    if (m === 'affiliate') return 'Affiliates';
    if (['referral', 'app', 'link'].includes(m)) return 'Referral';
    if (m === 'audio') return 'Audio';
    if (s === 'sms' || m === 'sms') return 'SMS';
    if (m.endsWith('push') || m.includes('mobile') || m.includes('notification')) return 'Mobile Push';
    return 'Unassigned';
  }

  const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id'];
  const clean = (v) => String(v || '').trim().toLowerCase().replace(/\s+/g, '_');

  function build(baseUrl, params) {
    const url = new URL(baseUrl.trim());
    for (const k of KEYS) {
      const v = clean(params[k]);
      if (v) url.searchParams.set(k, v);
    }
    return url.toString();
  }

  function check(link) {
    const issues = [];
    let url;
    try { url = new URL(link.trim()); } catch { return { link, issues: [{ level: 'bad', msg: 'Not a valid URL' }], channel: '' }; }
    const raw = link.trim();
    const p = url.searchParams;
    const get = (k) => p.get(k) || '';
    if (!get('utm_source')) issues.push({ level: 'bad', msg: 'Missing utm_source' });
    if (!get('utm_medium')) issues.push({ level: 'bad', msg: 'Missing utm_medium' });
    if (!get('utm_campaign')) issues.push({ level: 'warn', msg: 'Missing utm_campaign' });
    for (const k of KEYS) {
      const v = get(k);
      if (v && v !== v.toLowerCase()) issues.push({ level: 'warn', msg: `${k} has capitals. GA4 treats "${v}" and "${v.toLowerCase()}" as different values` });
      if (/\s/.test(v)) issues.push({ level: 'warn', msg: `${k} contains spaces. Use _ or -` });
    }
    for (const k of p.keys()) {
      if (/^utm_/i.test(k) && !KEYS.includes(k)) issues.push({ level: 'bad', msg: `"${k}" is not a UTM parameter GA4 reads` });
    }
    if (url.hash && raw.indexOf('#') < raw.indexOf('?')) issues.push({ level: 'bad', msg: 'The # comes before the ?, so the UTMs are hidden inside the fragment' });
    if ((raw.match(/\?/g) || []).length > 1) issues.push({ level: 'bad', msg: 'More than one ? in the link. Join extra parameters with &' });
    if (get('gclid') || get('fbclid')) issues.push({ level: 'warn', msg: 'Contains a click ID. Never hard-code gclid or fbclid in links you share' });
    const channel = channelFor(get('utm_source'), get('utm_medium'), get('utm_campaign'));
    if (channel === 'Unassigned') issues.push({ level: 'warn', msg: `utm_medium "${get('utm_medium')}" does not match any GA4 channel, so this traffic shows as Unassigned` });
    if (channel === 'Paid Other' && (get('utm_source'))) issues.push({ level: 'warn', msg: `Source "${get('utm_source')}" is not a known search or social site, so paid traffic lands in Paid Other` });
    return { link: raw, issues, channel };
  }

  const api = { build, check, channelFor, KEYS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.UTM = api;
})(this);

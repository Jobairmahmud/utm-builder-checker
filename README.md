# UTM Builder and Checker

Build clean UTM links and see which GA4 channel each one will land in before you launch a campaign. You can also paste a list of existing links and find the ones that will show up as **Unassigned** or split into duplicate sources.

**[Try it live](https://jobairmahmud.github.io/utm-builder-checker/)**. It runs in your browser and sends nothing anywhere.

![Screenshot of the tool](screenshot.png)

## Why

Most "Unassigned" and "(not set)" traffic in GA4 comes from a few avoidable mistakes:

- `utm_medium=Paid Social` (capitals and a space) instead of `paid_social`
- A medium GA4 doesn't recognise, such as `share` or `whatsapp`
- UTMs placed after a `#`, where GA4 can't read them
- Typos such as `utm_campain`
- `Facebook` in one ad and `facebook` in another, which become two sources

## Features

- **Builder:** lowercases values and replaces spaces, then shows the predicted GA4 default channel group
- **Bulk checker:** one link per line, with a clear list of fixes for each link
- **Channel prediction:** follows the order of GA4's default channel group rules (Paid Search, Paid Social, Display, Email, Affiliates, Referral, SMS and more)

Channel prediction uses a short list of known search, social and video sites, so treat it as a close guide rather than Google's exact source list.

## Use it in code

```js
const { build, check } = require('./utm.js');
build('https://shop.com/', { utm_source: 'Google', utm_medium: 'cpc', utm_campaign: 'Brand' });
// https://shop.com/?utm_source=google&utm_medium=cpc&utm_campaign=brand
check('https://shop.com/?utm_source=google&utm_medium=cpc').channel; // 'Paid Search'
```

Run the tests with `node test.js`.

## About

Built by [Jobair Mahmud](https://jobairmahmud.com/), a GA4, server-side GTM and Meta CAPI tracking consultant.

MIT licensed.

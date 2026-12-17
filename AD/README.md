# AD — ORCHID Advertising System

Standalone frontend sandbox. Open index.html through a static web server or GitHub Pages. No build step or dependencies.

## Standard flows
- Rewarded: impression → foreground-only 15s countdown → ready → explicit claim → +100 demo coins. Daily cap 2, Asia/Taipei midnight; closing before claim grants nothing.
- Sponsor: impression → optional local sponsor preview → return detection (manual fallback) → foreground-only 3s countdown → explicit continue. Close always returns to lobby; no reward or real affiliate charge depends on outbound clicks. After 5 game starts, the demo presents this flow before each new start. Resume test also opens it.
- Banner: rotating animated house promotion, explicit click opens the existing game page; no synthetic clicks.

## Frontend contract
`window.OrchidAD.showReward()`, `showSponsor(resume = false)`, `getState()`. Listen for `orchid:ad` CustomEvent with detail {type, detail, at}. Events are local diagnostics, not advertiser verification. The sandbox does not modify any existing game.

Storage key: `orchid.ad.demo.v1`. State: day, balance, views, starts, cursor. Reward claim uses Web Locks when available. Without server validation, local storage can be edited or reset and cross-tab guarantees are limited.

## Manual QA
1. Open reward then close before 15s: balance unchanged.
2. Hide tab during countdown: elapsed time stops; returning resumes.
3. Complete and claim twice: balance +200; third claim unavailable.
4. Start five simulated games; sixth opens sponsor. Close or cancel: no start counted.
5. Open sponsor preview, return: 3s countdown, then explicitly continue. Alternatively skip external preview.
6. Click banner: corresponding game page opens. Reload: demo counters persist.
7. Reset local demo data and retest.

## Production boundary
Replace demo reward accounting with server-authoritative idempotent transactions; verify ad-provider completion through official callbacks. Use real affiliate destinations only under the applicable merchant agreement, with clear disclosure and independent voluntary outbound clicks; do not equate local click attempts with conversions. No real affiliate link, SDK, payment, personal data collection or remote event upload is enabled in this version.

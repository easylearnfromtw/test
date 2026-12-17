# ORI-AD — ORCHID Advertising System

Static frontend sandbox. No real affiliate billing, click verification or remote reward service.

## Two independent areas
- Upper animated house promotion: selected once before the opening morph, fixed throughout the dialog. Random draw without replacement across enabled games; avoids repeating the last game at the cycle boundary. Click opens that game in a new tab and never starts the countdown.
- Lower sponsor simulation: opens a same-origin mock landing page, detects return (manual fallback), then counts 3 seconds of foreground time. Reward mode automatically credits 100 demo coins at completion (unlimited sessions; daily count resets at Taipei midnight). Start/resume mode enables the explicit continue button. Close before completion grants nothing.
- Real affiliate URLs are not used in this sandbox. Real merchant click attribution is not established by local UI state; production integration requires applicable partner approval and server verification.

## Campaigns
BALL, TAIPEI EXODUS and ORトウオン point to existing repository routes. THE GENERAL points to the previously supplied external preview URL (current availability not verified). ROAM (western chess) remains configured but disabled until its URL is known.

## Motion
1.64s button → mascot → left/right gaze → dialog. 2.20s closing mascot swarm. Reduced-motion supported.

## API
`window.OrchidAD.showReward()`, `showSponsor(resume)`, `getState()`, `campaigns()`. Events: `orchid:ad`. Local storage: `orchid.ad.demo.v1`; no production anti-fraud guarantees.

## Manual QA
Verify all enabled campaigns appear once per cycle, no immediate repeat at the boundary, the top link never starts the timer, closing before the timer finishes grants nothing, returning after mock landing starts the countdown, rewards are credited only once and survive reload, and more than two separate sessions can be completed. Browser testing remains required.

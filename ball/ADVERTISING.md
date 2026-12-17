# BALL advertising inventory

18 double-sided sponsor boards in all nine venues. Sideboards: west-1 through west-5 and east-1 through east-5. Baselines: north-1 through north-4 and south-1 through south-4. All currently use the original ORCHID logo from dance music/orchid-logo.webp (local copy at assets/orchid-logo.webp).

Edit advertising.json: default creative applies everywhere. Each venue (peace, champs, ntu, times, paris, taipei101, ximen, shibuya, indoor) may override its default and individual slots. Example:

```json
{"default":{"image":"./assets/orchid-logo.webp","label":"ORCHID","background":"#f3f0e9"},"venues":{"peace":{"slots":{"west-1":{"image":"./assets/your-sponsor.webp","label":"Sponsor","background":"#ffffff"}}}}}
```

Use same-origin images, e.g. local WebP or PNG. A wide transparent logo (4:1 recommended) is drawn with preserved aspect ratio; label is fallback when loading fails. These are visual in-world placements, not clickable links, tracking, or paid advertisements. All boards are outside the play court and absent from collision logic.

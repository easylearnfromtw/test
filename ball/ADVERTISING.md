# BALL LED advertising inventory (v0.21)

18 single-sided LED boards per venue; displays face inward and tilt upward 45 degrees. Perimeter order alternates black and white continuously across the four corners. The local WebP artwork is a horizontal crop/re-layout of the two ORCHID logo images provided by the project owner (original cat mascot and original lettering). No generated substitute logo is used.

Edit advertising.json: themes are cycled by perimeter order. default overrides all themes; venue defaults and individual slots override those settings. Each creative supports image (same-origin PNG/WebP), background, foreground, label, animate (true/false), and fit (contain/cover). Existing slot IDs remain unchanged: west-1..5, east-1..5, north-1..4, south-1..4. Animated textures share a 15 Hz refresh; reduced motion disables sweep and drift. These are non-interactive visual props, not ad tracking or collision objects.

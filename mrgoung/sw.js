// Cache only this game's resources. Keep unrelated pages on the test site untouched.
const key = "mrgoung-v4";
const resources = [
  "./",
  "./app.js?v=paws4",
  "./engine.js",
  "./tiles.js",
  "./board.js?v=paws4",
  "./three.js",
  "./names.json",
  "./style.css?v=paws4",
  "./brush.woff2",
  "./coast.webp",
  "./avatars.webp",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(key)
      .then((cache) =>
        cache.addAll(
          resources.map((path) => new Request(path, { cache: "reload" })),
        ),
      ),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("mrgoung-") && k !== key)
            .map((k) => caches.delete(k)),
        ),
      ),
  ),
);
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (
    e.request.method !== "GET" ||
    !url.href.startsWith(self.registration.scope)
  )
    return;
  if (e.request.mode === "navigate") url.search = "";
  if (url.pathname.endsWith("/index.html"))
    url.pathname = url.pathname.slice(0, -10);
  e.respondWith(
    fetch(e.request, {
      cache: e.request.mode === "navigate" ? "no-cache" : "default",
    }).catch(
      async () =>
        (await (await caches.open(key)).match(url.href)) || Response.error(),
    ),
  );
});

// Cache only this game's resources. Keep unrelated pages on the test site untouched.
const key = "mrgoung-v1";
const resources = [
  "./",
  "./app.js",
  "./engine.js",
  "./tiles.js",
  "./board.js",
  "./three.js",
  "./names.json",
  "./style.css",
  "./brush.woff2",
  "./coast.webp",
  "./avatars.webp",
];
self.addEventListener("install", (e) =>
  e.waitUntil(caches.open(key).then((cache) => cache.addAll(resources))),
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
  url.search = "";
  if (url.pathname.endsWith("/index.html"))
    url.pathname = url.pathname.slice(0, -10);
  e.respondWith(
    fetch(e.request).catch(
      async () =>
        (await (await caches.open(key)).match(url.href)) || Response.error(),
    ),
  );
});

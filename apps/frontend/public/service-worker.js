const CACHE_NAME = "eduplay___BUILD_TIMESTAMP__";
const ASSETS = [
    ".html",
    "/assets/",
    "/meta/",
    "/fonts/",
    ".webp",
    ".png",
    "favicon.ico",
];

self.addEventListener("fetch", (event) => {
    const url = event.request.url;

    if (!url.startsWith("http")) return;
    if (ASSETS.some((asset) => url.includes(asset))) {
        event.respondWith(
            caches.match(event.request).then((cached) => {
                return (
                    cached ||
                    fetch(event.request).then((response) => {
                        const clone = response.clone();
                        caches
                            .open(CACHE_NAME)
                            .then((cache) => cache.put(event.request, clone));
                        return response;
                    })
                );
            }),
        );
    }
});

// Install event
self.addEventListener("install", () => {
    self.skipWaiting();
});

// Update event
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) => {
                return Promise.all(
                    keys
                        .filter(
                            (key) =>
                                key.startsWith("bootcamp_") &&
                                key !== CACHE_NAME,
                        )
                        .map((key) => caches.delete(key)),
                );
            })
            .then(() => self.clients.claim()),
    );
});

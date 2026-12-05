const CACHE_NAME = "notes-ios-v7"; 
const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "../../assets/lucide.min.js",
    "./app.js",
    "./manifest.json",
    "./icon.jpg"
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
    );
});

self.addEventListener("fetch", (event) => {
    event.respondWith(
        caches.match(event.request).then((response) => response || fetch(event.request))
    );
});
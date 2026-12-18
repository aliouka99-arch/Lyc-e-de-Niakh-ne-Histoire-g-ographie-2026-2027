const CACHE_NAME = "niakhene-hg-v2-v46";
const APP_SHELL = [
  "./",
  "./index.html",
  "./annonces.json",
  "./examens-blancs.html",
  "./mes-favoris.html",
  "./cartotheque.html",
  "./dictionnaire-hg.html",
  "./fiches-revision.html",
  "./infos-utiles.html",
  "./exercices.html",
  "./exercices-ia.html",
  "./epreuves-bac.html",
  "./bac-2010.pdf",
  "./bac-2011.pdf",
  "./bac-2012.pdf",
  "./annales-bac.html",
  "./methodologie.html",
  "./formules-geographie.html",
  "./entrainement-calculs-geographie.html",
  "./compositions.html",
  "./compositions-second-semestre.html",
  "./Compilation_second_semestre_pages_1_a_38.pdf",
  "./ui.css",
  "./supports.html",
  "./ressources.html",
  "./personnages-historiques.js",
  "./questions.js",
  "./manifest.webmanifest",
  "./icon.svg",
  "./anim.css?v=2",
  "./anim.js?v=1"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(APP_SHELL.map(url => new Request(url, { cache: "reload" })))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(async () => {
        return (await caches.match(request)) || (await caches.match("./index.html"));
      })
    );
    return;
  }

  // En ligne, récupérer les fichiers récents ; hors ligne, utiliser le cache.
  event.respondWith(
    fetch(request).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      return Response.error();
    })
  );
});

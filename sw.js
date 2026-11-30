/* DesignerFlow v4: application-shell cache only; user financial data stays
   in Firestore and account-scoped browser storage, never the shell cache. */
const CACHE_NAME = "designerflow-shell-v13";
const SHELL_FILES = [
  "./",
  "./index.html",
  "./assets/orizon-theme.css?v=mobile-sidebar-v1",
  "./assets/invoice.css?v=2",
  "./assets/home.css?v=fullscreen-v1",
  "./assets/home-inspiration.js?v=fullscreen-v1",
  "./assets/home-backgrounds/coast-01.webp",
  "./assets/backup-folder.js",
  "./assets/studio.js",
  "./assets/google-drive.js",
  "./assets/services/adobecreativecloud.svg",
  "./assets/services/canva.svg",
  "./assets/services/claude-color.svg",
  "./assets/services/envato.svg",
  "./assets/services/figma-color.svg",
  "./assets/services/gemini-color.svg",
  "./assets/services/googledrive.svg",
  "./assets/services/midjourney.svg",
  "./assets/services/notion.svg",
  "./assets/services/openai.svg",
  "./assets/services/perplexity-color.svg",
  "./icons/designerflow.svg",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(key => key.startsWith("designerflow-shell-") && key !== CACHE_NAME)
      .map(key => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const req=event.request;
  if(req.method!=="GET" || new URL(req.url).origin!==self.location.origin)return;
  event.respondWith(
    fetch(req).then(response=>{
      if(response.ok){
        const copy=response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.put(req,copy)));
      }
      return response;
    }).catch(async()=>{
      const cached=await caches.match(req);
      if(cached)return cached;
      if(req.mode==="navigate")return caches.match("./index.html");
      return Response.error();
    })
  );
});

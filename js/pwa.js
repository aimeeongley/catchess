/* pwa.js: makes Cat Chess installable and playable offline when it's on a website.
   ("PWA" stands for Progressive Web App: a website that can be installed like an app.)
   It starts the service worker in sw.js. When index.html is opened straight from a folder,
   browsers don't allow service workers, so this quietly does nothing and the game works as normal. */
(function () {
  const onWebsite = location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
  if (!onWebsite || !("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(err => {
      if (typeof logProblem === "function") logProblem("offline support (service worker)", err);
    });
  });
})();

// Doorway from the old address: drop any older copy of this app the phone kept (never the saved settings or forecast),
// then open the app fresh with the settings still in the link.
(async () => {
  const go = () => location.replace('../' + location.hash);
  const late = setTimeout(go, 3000);
  try { for (const k of await caches.keys()) if (!k.startsWith('forecast')) await caches.delete(k); } catch {}
  try { for (const r of await navigator.serviceWorker.getRegistrations()) if (!/\/admin\/$/.test(r.scope)) await r.unregister(); } catch {}
  clearTimeout(late); go();
})();

// Configure the same-origin analytics script before its first page view.
window.va = window.va || function () {
  (window.vaq = window.vaq || []).push(arguments);
};
window.va('beforeSend', (event) => {
  const url = new URL(event.url, location.origin);
  if (url.origin !== location.origin || !['/', '/app', '/app/'].includes(url.pathname)) return null;
  url.search = '';
  url.hash = '';
  return { ...event, url: url.href };
});

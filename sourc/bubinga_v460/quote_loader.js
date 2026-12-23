(() => {
  function install() {
    const parent = document.head || document.documentElement;
    if (!parent) return false;
    // Install passive asset metadata observer before quote socket hooks.
    for (const file of ['asset_discovery.js','quote_stream.js','quote_stream_v2.js']) {
      const script = document.createElement('script');
      script.src = chrome.runtime.getURL(file);
      script.async = false;
      script.onload = script.onerror = () => script.remove();
      parent.appendChild(script);
    }
    return true;
  }
  if (!install()) {
    const observer = new MutationObserver(() => { if (install()) observer.disconnect(); });
    observer.observe(document, {childList: true});
  }
})();

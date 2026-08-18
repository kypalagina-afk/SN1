(() => {
  "use strict";

  const requests = new Map();
  const loaded = new Set();

  function normalizeEntry(entry) {
    const source = typeof entry === "string" ? { url: entry } : entry;
    if (!source?.url) throw new Error("Asset entry requires a URL");
    return {
      url: new URL(source.url, document.baseURI).href,
      bytes: Math.max(1, Number(source.bytes) || 1),
    };
  }

  function loadImage(entry) {
    const asset = normalizeEntry(entry);
    if (loaded.has(asset.url)) return Promise.resolve(asset);
    if (requests.has(asset.url)) return requests.get(asset.url);

    const request = new Promise((resolve, reject) => {
      const image = new Image();
      let settled = false;
      const finish = async () => {
        if (settled) return;
        settled = true;
        image.removeEventListener("load", finish);
        image.removeEventListener("error", fail);
        try { await image.decode?.(); } catch (_error) { }
        loaded.add(asset.url);
        resolve(asset);
      };
      const fail = () => {
        if (settled) return;
        settled = true;
        image.removeEventListener("load", finish);
        image.removeEventListener("error", fail);
        reject(new Error(`Не удалось загрузить ресурс: ${asset.url}`));
      };
      image.decoding = "async";
      image.addEventListener("load", finish);
      image.addEventListener("error", fail);
      image.src = asset.url;
      if (image.complete) {
        if (image.naturalWidth) finish();
        else fail();
      }
    });

    requests.set(asset.url, request);
    request.catch(() => requests.delete(asset.url));
    return request;
  }

  function createLoadingScreen({ element, textElement, show, defaultText = "Загрузка…" }) {
    if (!element) throw new Error("Loading screen element is required");
    const initialText = textElement?.textContent || defaultText;
    return Object.freeze({
      show(message = initialText) {
        if (textElement) textElement.textContent = message;
        element.setAttribute("aria-busy", "true");
        show?.();
      },
      progress({ completedBytes, totalBytes }) {
        const value = totalBytes ? Math.round((completedBytes / totalBytes) * 100) : 100;
        element.dataset.loadingProgress = String(value);
        element.setAttribute("aria-valuenow", String(value));
      },
      ready() {
        element.setAttribute("aria-busy", "false");
        element.dataset.loadingProgress = "100";
      },
      fail(error) {
        element.setAttribute("aria-busy", "false");
        if (textElement) textElement.textContent = error?.message || "Не удалось загрузить игру";
      },
      reset() {
        if (textElement) textElement.textContent = initialText;
        element.removeAttribute("data-loading-progress");
        element.removeAttribute("aria-valuenow");
      },
    });
  }

  function create({ bundles, screen }) {
    const bundleRequests = new Map();
    const readyBundles = new Set();

    function entriesFor(name) {
      const entries = bundles?.[name];
      if (!Array.isArray(entries)) throw new Error(`Неизвестный пакет ресурсов: ${name}`);
      const unique = new Map(entries.map((entry) => {
        const asset = normalizeEntry(entry);
        return [asset.url, asset];
      }));
      return [...unique.values()];
    }

    function start(name) {
      if (readyBundles.has(name)) return Promise.resolve();
      if (bundleRequests.has(name)) return bundleRequests.get(name);
      const entries = entriesFor(name);
      const totalBytes = entries.reduce((sum, entry) => sum + entry.bytes, 0);
      let completedBytes = 0;
      screen?.progress({ completedBytes, totalBytes });
      const request = Promise.all(entries.map((entry) => loadImage(entry).then(() => {
        completedBytes += entry.bytes;
        screen?.progress({ completedBytes, totalBytes });
      }))).then(() => {
        readyBundles.add(name);
        screen?.ready();
      }).catch((error) => {
        bundleRequests.delete(name);
        throw error;
      });
      bundleRequests.set(name, request);
      return request;
    }

    async function ensure(name, { blocking = true, message } = {}) {
      if (readyBundles.has(name)) return;
      if (blocking) screen?.show(message);
      try {
        await start(name);
      } catch (error) {
        if (blocking) screen?.fail(error);
        throw error;
      }
    }

    function warm(name) {
      return ensure(name, { blocking: false }).catch(() => undefined);
    }

    function hydrate(root = document) {
      root.querySelectorAll("img[data-asset-src]").forEach((image) => {
        image.src = image.dataset.assetSrc;
        delete image.dataset.assetSrc;
      });
    }

    return Object.freeze({
      ensure,
      warm,
      hydrate,
      isReady: (name) => readyBundles.has(name),
    });
  }

  window.HeavenAssetLoader = Object.freeze({ create, createLoadingScreen });
})();

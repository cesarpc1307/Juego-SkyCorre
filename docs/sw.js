/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "402b66900e731ca748771b6fc5e7a068"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "856718d67cd23602be55b01b4f81388c"
  }, {
    "url": "pwa-512x512.png",
    "revision": "bee3c600801f73d628a5c86889168b8f"
  }, {
    "url": "pwa-192x192.png",
    "revision": "8012591333cf131316ac4995a728c218"
  }, {
    "url": "index.html",
    "revision": "73d4844dc17c1f653327c4b1a909cb0d"
  }, {
    "url": "favicon.svg",
    "revision": "6efb280e4a991a35e20c5021efb64ee4"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "0c3d0216ebbb1b59f6fff216e98b0a0c"
  }, {
    "url": "assets/sky_corre_cover_v2_1796567113335-JMFw_tLW.jpg",
    "revision": null
  }, {
    "url": "assets/index-CM3Uc3Em.css",
    "revision": null
  }, {
    "url": "assets/index-BDkbov4-.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "0c3d0216ebbb1b59f6fff216e98b0a0c"
  }, {
    "url": "favicon.svg",
    "revision": "6efb280e4a991a35e20c5021efb64ee4"
  }, {
    "url": "pwa-192x192.png",
    "revision": "8012591333cf131316ac4995a728c218"
  }, {
    "url": "pwa-512x512.png",
    "revision": "bee3c600801f73d628a5c86889168b8f"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "856718d67cd23602be55b01b4f81388c"
  }, {
    "url": "manifest.webmanifest",
    "revision": "6dc3062446bb379c78dde40ec074b044"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));

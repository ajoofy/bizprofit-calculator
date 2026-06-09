const CACHE_NAME = "bizprofit-v1";

const LOCAL_FILES = [

    "./",
    "./index.html",

    "./manifest.json",

    "./icon-192.png",
    "./icon-512.png",

    "./assets/react.production.min.js",
    "./assets/react-dom.production.min.js",
    "./assets/babel.min.js",

    "./assets/jspdf.umd.min.js",
    "./assets/jspdf.plugin.autotable.min.js",

    "./assets/xlsx.full.min.js",

    "./assets/chart.umd.min.js"
];

const TAILWIND_CDN =
    "https://cdn.tailwindcss.com";



self.addEventListener("install", event => {

    event.waitUntil(

        caches.open(CACHE_NAME)
            .then(cache => {

                return cache.addAll(LOCAL_FILES);

            })

    );

    self.skipWaiting();

});



self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys().then(keys => {

            return Promise.all(

                keys.map(key => {

                    if (key !== CACHE_NAME) {

                        return caches.delete(key);

                    }

                })

            );

        })

    );

    self.clients.claim();

});



self.addEventListener("fetch", event => {

    const url = event.request.url;



    /*
    Tailwind CDN
    Stale While Revalidate
    */

    if (url.includes("cdn.tailwindcss.com")) {

        event.respondWith(

            caches.match(event.request)
                .then(cachedResponse => {

                    const networkFetch = fetch(event.request)
                        .then(networkResponse => {

                            caches.open(CACHE_NAME)
                                .then(cache => {

                                    cache.put(
                                        event.request,
                                        networkResponse.clone()
                                    );

                                });

                            return networkResponse;

                        })
                        .catch(() => cachedResponse);

                    return cachedResponse || networkFetch;

                })

        );

        return;

    }



    /*
    Local Assets
    Cache First
    */

    event.respondWith(

        caches.match(event.request)
            .then(cachedResponse => {

                if (cachedResponse) {

                    return cachedResponse;

                }

                return fetch(event.request)
                    .then(networkResponse => {

                        if (
                            event.request.method === "GET"
                        ) {

                            caches.open(CACHE_NAME)
                                .then(cache => {

                                    cache.put(
                                        event.request,
                                        networkResponse.clone()
                                    );

                                });

                        }

                        return networkResponse;

                    });

            })

    );

});
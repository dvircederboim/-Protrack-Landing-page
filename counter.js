// ProTrack visit counter beacon. No cookies, no personal data:
// sends only the page path, the referrer and utm_source if present.
(function () {
  try {
    var utm = "";
    try {
      utm = new URLSearchParams(window.location.search).get("utm_source") || "";
    } catch (e) {}
    var payload = JSON.stringify({
      path: window.location.pathname,
      ref: document.referrer || "",
      utm: utm,
    });
    var url = "https://protrack-counter.dvircederboim.workers.dev/hit";
    if (navigator.sendBeacon) {
      navigator.sendBeacon(url, new Blob([payload], { type: "text/plain" }));
    } else {
      fetch(url, {
        method: "POST",
        headers: { "content-type": "text/plain" },
        body: payload,
        keepalive: true,
      }).catch(function () {});
    }
  } catch (e) {}
})();

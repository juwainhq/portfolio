/* preview.html redirect helper — keeps old links working. */
(function () {
  if (new URLSearchParams(location.search).get("preview") === "1") {
    location.replace("index.html?preview=1");
  }
})();

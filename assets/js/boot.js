/* Theme bootstrap — runs before the stylesheet paints to avoid a flash. */
(function () {
  var root = document.documentElement;
  var theme = "archive";
  try {
    var stored = localStorage.getItem("archive-theme");
    if (stored) theme = stored;
    if (theme === "variant" && localStorage.getItem("archive-variant") !== "1") theme = "archive";
    if (["archive", "atrium", "variant"].indexOf(theme) === -1) theme = "archive";
  } catch (e) { theme = "archive"; }
  root.setAttribute("data-theme", theme);
  root.classList.add("js");
})();

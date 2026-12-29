/* Antonov Outdoor – Herkunft des Besuchers merken (woher kam die Anfrage?)
   Keine personenbezogenen Daten: nur Quelle (z. B. Google-Anzeige, Google-Suche, Instagram), Kampagne, Suchbegriff,
   Klick-Kennung der Anzeige und die Einstiegsseite. Bleibt im Browser und wird nur mit einer Anfrage mitgeschickt.
   Gespeichert in sessionStorage (nur dieser Besuch); mit „Alle akzeptieren“ zusätzlich 30 Tage in localStorage.
   Bezahlte Klicks (utm/gclid/fbclid) überschreiben immer; Suche/Verweis nur „direkt“; interne Seitenwechsel nie. */
(function () {
  var KEY = "ao_quelle", TAGE = 30;
  function lies() {
    var x = null;
    try { x = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!x) try { var l = JSON.parse(localStorage.getItem(KEY) || "null"); if (l && Date.now() - l.zeit < TAGE * 864e5) x = l; } catch (e) {}
    return x;
  }
  function erkenne() {
    var q; try { q = new URLSearchParams(location.search); } catch (e) { q = { get: function () { return null; } }; }
    var gclid = q.get("gclid") || q.get("gbraid") || q.get("wbraid") || "", fbclid = q.get("fbclid") || "", us = q.get("utm_source") || "";
    var ref = ""; try { ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch (e) {}
    if (/(^|\.)antonov-outdoor\.(de|com)$/.test(ref)) return null; // Seitenwechsel innerhalb der Website
    var n;
    if (us || gclid || fbclid) {
      var src = (us || (gclid ? "google" : "meta")).toLowerCase();
      n = { source: src, medium: q.get("utm_medium") || (gclid ? "cpc" : fbclid ? "paid" : ""), campaign: q.get("utm_campaign") || "", term: q.get("utm_term") || "", content: q.get("utm_content") || "", gclid: gclid, bezahlt: true };
    } else if (ref) {
      if (/(^|\.)google\./.test(ref)) n = { source: "google", medium: "organisch" };
      else if (/(^|\.)(bing|duckduckgo|ecosia|yahoo|search\.brave|qwant|startpage)\./.test(ref)) n = { source: ref.split(".")[0], medium: "organisch" };
      else if (/instagram\./.test(ref)) n = { source: "instagram", medium: "social" };
      else if (/(facebook|fb)\./.test(ref)) n = { source: "facebook", medium: "social" };
      else if (/kleinanzeigen\./.test(ref)) n = { source: "kleinanzeigen", medium: "verweis" };
      else n = { source: ref, medium: "verweis" };
    } else n = { source: "direkt", medium: "" };
    n.landing = location.pathname; n.ref = ref; n.zeit = Date.now();
    return n;
  }
  function speichere(x) {
    try { sessionStorage.setItem(KEY, JSON.stringify(x)); } catch (e) {}
    try { if (localStorage.getItem("ao_cookie") === "alle") localStorage.setItem(KEY, JSON.stringify(x)); } catch (e) {}
  }
  try {
    var alt = lies(), neu = erkenne();
    if (neu && (neu.bezahlt || !alt || (alt.source === "direkt" && neu.source !== "direkt"))) speichere(neu);
    else if (alt) speichere(alt); // nach Cookie-Zustimmung auch dauerhaft merken
  } catch (e) {}
  window.aoQuelle = lies;
})();

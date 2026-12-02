/* Forge: the "How to" sheet.
   Anything in the app with a data-howto="Exercise Name" attribute opens it.
   Reads window.FORGE_HOWTO (howto.js), window.FORGE_PICS and window.FORGE_CREDITS (pics.js).
   Colours come from the app's own list, so it follows whichever theme is set. */
(function () {
  "use strict";

  var CSS = [
    ".hw-i{flex:0 0 auto;width:24px;height:24px;border-radius:50%;border:1.5px solid var(--faint);color:var(--muted);background:none;font:700 13px/1 Inter,system-ui,sans-serif;display:inline-flex;align-items:center;justify-content:center;position:relative;padding:0;cursor:pointer}",
    "button.hw-i::before{content:'';position:absolute;inset:-10px}",
    ".hw-how{display:inline-flex;align-items:center;gap:7px;margin-top:9px;height:34px;padding:0 13px 0 6px;border-radius:17px;border:1px solid var(--line);background:var(--surface-2);color:var(--text);font:700 13px/1 Inter,system-ui,sans-serif;cursor:pointer}",
    ".hw-how .hw-i{width:22px;height:22px;font-size:12px}",
    "[data-howto]{cursor:pointer}",
    ".hw-wrap{position:fixed;inset:0;z-index:72;background:rgba(10,12,16,.5);display:flex;align-items:flex-end;justify-content:center}",
    ".hw-wrap[hidden]{display:none}",
    ".hw-sheet{width:100%;max-width:540px;max-height:calc(100% - 56px);display:flex;flex-direction:column;background:var(--bg);color:var(--text);border-radius:26px 26px 0 0;box-shadow:var(--shadow);animation:hwUp .28s var(--ease)}",
    "@keyframes hwUp{from{transform:translateY(40px)}to{transform:none}}",
    "@media (prefers-reduced-motion:reduce){.hw-sheet{animation:none}}",
    ".hw-grab{flex:0 0 auto;width:40px;height:5px;border-radius:3px;background:var(--surface-3);margin:10px auto 2px}",
    ".hw-head{display:flex;align-items:flex-start;gap:12px;padding:8px 18px 12px}",
    ".hw-head h2{flex:1;margin:0;font-size:30px;line-height:1.08}",
    ".hw-close{flex:0 0 auto;height:40px;padding:0 15px;border-radius:20px;border:1px solid var(--line);background:var(--surface);color:var(--text);font:700 14px/1 Inter,system-ui,sans-serif;cursor:pointer}",
    ".hw-body{overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:0 18px 16px}",
    ".hw-pic{display:block;position:relative;width:100%;aspect-ratio:4/3;padding:0;border:1px solid var(--line);border-radius:16px;overflow:hidden;background:#fff;cursor:pointer}",
    ".hw-pic img{display:block;width:100%;height:100%}",
    ".hw-tag{position:absolute;left:10px;bottom:10px;padding:5px 9px;border-radius:10px;background:rgba(20,22,26,.72);color:#fff;font:700 12px/1 Inter,system-ui,sans-serif}",
    ".hw-note{margin:7px 2px 0;font-size:12.5px;color:var(--muted)}",
    ".hw-d{margin:14px 0 0;font-size:16px;line-height:1.45;font-weight:500}",
    ".hw-body h3{margin:20px 0 8px;font:700 12px/1 Inter,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}",
    ".hw-steps{list-style:none;margin:0;padding:0;counter-reset:hw}",
    ".hw-steps li{counter-increment:hw;display:flex;gap:12px;align-items:flex-start;padding:7px 0;font-size:15px;line-height:1.45}",
    ".hw-steps li::before{content:counter(hw);flex:0 0 auto;width:28px;height:28px;border-radius:50%;background:var(--surface);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;font:700 13px/1 Inter,system-ui,sans-serif}",
    ".hw-w{margin:0;padding:12px 14px;border-radius:14px;background:var(--volt-soft);border:1px solid var(--volt-line);font-size:15px;line-height:1.45}",
    ".hw-cred{margin-top:18px;font-size:12.5px;color:var(--muted)}",
    ".hw-cred summary{cursor:pointer;padding:6px 0;font-weight:600}",
    ".hw-cred ul{margin:4px 0 0;padding-left:18px}.hw-cred li{margin:4px 0}.hw-cred a{color:inherit}",
    ".hw-foot{flex:0 0 auto;padding:12px 18px calc(14px + var(--safe-bottom));border-top:1px solid var(--line);background:var(--bg)}",
    ".hw-demo{display:flex;align-items:center;justify-content:center;gap:9px;height:54px;border-radius:27px;background:var(--volt);color:var(--ink);font:700 16px/1 Inter,system-ui,sans-serif;text-decoration:none}",
    ".hw-foot p{margin:8px 0 0;text-align:center;font-size:12px;color:var(--muted)}"
  ].join("\n");

  var style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);

  var wrap = null, timer = null, lastFocus = null, bodyOverflow = "";

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function build() {
    wrap = document.createElement("div");
    wrap.className = "hw-wrap";
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="hw-sheet" role="dialog" aria-modal="true" aria-labelledby="hwName">' +
        '<div class="hw-grab"></div>' +
        '<div class="hw-head"><h2 class="disp" id="hwName"></h2><button class="hw-close" type="button">Close</button></div>' +
        '<div class="hw-body"></div>' +
        '<div class="hw-foot"><a class="hw-demo" target="_blank" rel="noopener">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>Watch a demo</a>' +
          '<p>Opens a YouTube search for this exercise</p></div>' +
      '</div>';
    document.body.appendChild(wrap);
    wrap.addEventListener("click", function (e) {
      if (e.target === wrap || e.target.closest(".hw-close")) close();
    });
  }

  function stopPictures() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  function open(name) {
    var HOWTO = window.FORGE_HOWTO || {}, PICS = window.FORGE_PICS || {}, CREDITS = window.FORGE_CREDITS || [];
    var how = HOWTO[name], pic = PICS[name], srcs = (pic && pic.src) || [];
    if (!wrap) build();
    stopPictures();

    var html = "";
    if (srcs.length) {
      html += '<button class="hw-pic" type="button" aria-label="' + (srcs.length > 1 ? "Switch picture" : "Picture") + '">' +
        '<img alt="" src="' + esc(srcs[0]) + '" style="object-fit:' + (pic.fit === "contain" ? "contain" : "cover") + '">' +
        (srcs.length > 1 ? '<span class="hw-tag">1 / ' + srcs.length + "</span>" : "") + "</button>";
      if (pic.note) html += '<p class="hw-note">' + esc(pic.note) + "</p>";
    }
    if (how) {
      html += '<p class="hw-d">' + esc(how.d) + "</p><h3>How to do it</h3><ol class=\"hw-steps\">" +
        how.s.map(function (s) { return "<li><span>" + esc(s) + "</span></li>"; }).join("") +
        '</ol><h3>Watch for</h3><p class="hw-w">' + esc(how.w) + "</p>";
    } else {
      html += '<p class="hw-d">There are no written steps for this one yet. The demo below shows it.</p>';
    }
    if (srcs.length && CREDITS.length) {
      html += '<details class="hw-cred"><summary>Picture credits</summary><ul>' + CREDITS.map(function (c) {
        return '<li><a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.who) + "</a>" +
          (c.what ? ", " + esc(c.what) : "") + ". " + esc(c.license) + ".</li>";
      }).join("") + "</ul></details>";
    }

    wrap.querySelector("#hwName").textContent = name;
    var body = wrap.querySelector(".hw-body");
    body.innerHTML = html;
    body.scrollTop = 0;
    wrap.querySelector(".hw-demo").href =
      "https://www.youtube.com/results?search_query=" + encodeURIComponent("how to do " + name);

    var box = body.querySelector(".hw-pic");
    if (box) {
      var img = box.querySelector("img"), tag = box.querySelector(".hw-tag"), i = 0;
      img.addEventListener("error", function () {       // no signal and not saved yet: drop the picture
        stopPictures();
        box.hidden = true;
        var note = body.querySelector(".hw-note");
        if (note) note.hidden = true;
      });
      if (srcs.length > 1) {
        new Image().src = srcs[1];
        var show = function (n) {
          i = n % srcs.length;
          img.src = srcs[i];
          tag.textContent = (i + 1) + " / " + srcs.length;
        };
        var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!still) timer = setInterval(function () { show(i + 1); }, 1600);
        box.addEventListener("click", function () { stopPictures(); show(i + 1); });
      }
    }

    if (wrap.hidden) {
      lastFocus = document.activeElement;
      bodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      wrap.hidden = false;
    }
    wrap.querySelector(".hw-close").focus();
  }

  function close() {
    if (!wrap || wrap.hidden) return;
    stopPictures();
    wrap.hidden = true;
    document.body.style.overflow = bodyOverflow;
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-howto]");
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    open(t.getAttribute("data-howto"));
  }, true);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && wrap && !wrap.hidden) close();
  });
})();

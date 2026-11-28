(() => {
  "use strict";
  const style = document.createElement("style");
  style.textContent = [
    "#earthquake-music{position:fixed;z-index:2147483000;right:12px;bottom:12px;width:min(350px,calc(100vw - 24px));color:#f7f8fb;font:14px/1.45 system-ui,sans-serif}",
    "#earthquake-music *{box-sizing:border-box}",
    "#earthquake-music .em-toggle{display:block;margin-left:auto;border:1px solid #53627b;border-radius:999px;padding:10px 16px;color:white;background:#172235;box-shadow:0 4px 18px #0008;font-weight:700}",
    "#earthquake-music .em-panel{margin-top:8px;padding:14px;border:1px solid #40516d;border-radius:16px;background:rgba(13,21,35,.97);box-shadow:0 8px 30px #0009;max-height:65vh;overflow:auto}",
    "#earthquake-music .em-head,#earthquake-music .em-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0}",
    "#earthquake-music button{border:1px solid #52627b;border-radius:9px;padding:9px 11px;color:white;background:#263750;font:inherit}",
    "#earthquake-music input{min-width:0;flex:1;width:100%;border:1px solid #52627b;border-radius:9px;padding:10px;color:white;background:#0b1422;font:inherit;font-size:16px}",
    "#earthquake-music .em-hint,#earthquake-music .em-status{font-size:12px;color:#c5d2e5}",
    "#earthquake-music .em-player{margin-top:12px;overflow:hidden;border-radius:10px;background:#000}",
    "#earthquake-music iframe{display:block;width:100%;aspect-ratio:16/9;border:0}",
    "@media(max-width:480px){#earthquake-music{right:8px;bottom:8px;width:calc(100vw - 16px)}}"
  ].join("");
  document.head.appendChild(style);

  const root = document.createElement("section");
  root.id = "earthquake-music";
  root.innerHTML = '<button class="em-toggle" type="button" aria-expanded="false">♫ 音楽</button>' +
    '<div class="em-panel" hidden><div class="em-head"><strong>YouTube Music プレイヤー</strong><button class="em-close" type="button">閉じる</button></div>' +
    '<form class="em-search"><div class="em-row"><input class="em-query" type="search" placeholder="曲名・アーティスト名" aria-label="曲名・アーティスト名"><button type="submit">検索</button></div></form>' +
    '<p class="em-hint">検索結果はYouTube Musicで開きます。曲の共有URLをコピーして下に貼り付けてください。</p>' +
    '<form class="em-load"><div class="em-row"><input class="em-url" type="url" placeholder="YouTube / YouTube Music のURL" aria-label="曲のURL"><button type="submit">再生</button></div></form>' +
    '<div class="em-player" hidden></div><div class="em-row"><button class="em-stop" type="button" hidden>停止</button><button class="em-open" type="button">YouTube Musicを開く</button></div>' +
    '<div class="em-status" role="status">曲を検索してURLを貼り付けてください。</div></div>';
  document.body.appendChild(root);

  const toggle = root.querySelector(".em-toggle");
  const panel = root.querySelector(".em-panel");
  const query = root.querySelector(".em-query");
  const urlInput = root.querySelector(".em-url");
  const player = root.querySelector(".em-player");
  const status = root.querySelector(".em-status");
  const stop = root.querySelector(".em-stop");

  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "♫ 音楽プレイヤー" : "♫ 音楽";
  }
  toggle.addEventListener("click", () => setOpen(panel.hidden));
  root.querySelector(".em-close").addEventListener("click", () => setOpen(false));

  function searchMusic(term) {
    const value = String(term || "").trim();
    if (!value) {
      status.textContent = "曲名またはアーティスト名を入力してください。";
      return;
    }
    const target = "https://music.youtube.com/search?q=" + encodeURIComponent(value);
    window.open(target, "_blank", "noopener");
    status.textContent = "YouTube Musicで曲を選び、共有URLをコピーして下の欄に貼り付けてください。";
  }
  root.querySelector(".em-search").addEventListener("submit", event => {
    event.preventDefault();
    searchMusic(query.value);
  });
  root.querySelector(".em-open").addEventListener("click", () => searchMusic(query.value));

  function getVideoId(raw) {
    let u;
    try { u = new URL(raw.trim()); } catch (_) { return null; }
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtu.be") return u.pathname.split("/").filter(Boolean)[0] || null;
    if (!["youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com"].includes(host)) return null;
    const v = u.searchParams.get("v");
    if (v) return v;
    const parts = u.pathname.split("/").filter(Boolean);
    if (["embed", "shorts", "live"].includes(parts[0]) && parts[1]) return parts[1];
    return null;
  }

  root.querySelector(".em-load").addEventListener("submit", event => {
    event.preventDefault();
    const id = getVideoId(urlInput.value);
    if (!id || !/^[\w-]{11}$/.test(id)) {
      status.textContent = "YouTubeまたはYouTube Musicの動画URLを確認してください。";
      return;
    }
    player.replaceChildren();
    const frame = document.createElement("iframe");
    frame.title = "YouTube music player";
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?playsinline=1&rel=0";
    player.appendChild(frame);
    player.hidden = false;
    stop.hidden = false;
    status.textContent = "プレイヤーを読み込みました。再生ボタンを押してください。";
  });

  stop.addEventListener("click", () => {
    player.replaceChildren();
    player.hidden = true;
    stop.hidden = true;
    status.textContent = "再生を停止しました。";
  });
})();
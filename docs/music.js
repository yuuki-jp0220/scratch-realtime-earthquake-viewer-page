(() => {
  "use strict";
  const style = document.createElement("style");
  style.textContent = \`
    #earthquake-music { position:fixed; z-index:2147483000; right:12px; bottom:12px; width:min(350px,calc(100vw - 24px)); color:#f7f8fb; font:14px/1.45 system-ui,sans-serif; user-select:text; }
    #earthquake-music * { box-sizing:border-box; }
    #earthquake-music .em-toggle { display:block; margin-left:auto; border:1px solid #53627b; border-radius:999px; padding:10px 16px; color:white; background:#172235; box-shadow:0 4px 18px #0008; font-weight:700; }
    #earthquake-music .em-panel { margin-top:8px; padding:14px; border:1px solid #40516d; border-radius:16px; background:rgba(13,21,35,.97); box-shadow:0 8px 30px #0009; backdrop-filter:blur(12px); max-height:min(68vh,560px); overflow-y:auto; }
    #earthquake-music .em-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px; }
    #earthquake-music .em-title { font-size:15px; font-weight:750; }
    #earthquake-music .em-close, #earthquake-music button.em-action { border:1px solid #52627b; border-radius:9px; padding:8px 10px; color:#fff; background:#263750; font:inherit; }
    #earthquake-music .em-hint { color:#bac6d8; font-size:12px; margin:8px 0 10px; }
    #earthquake-music .em-row { display:flex; gap:7px; margin:7px 0; }
    #earthquake-music input { min-width:0; flex:1; width:100%; border:1px solid #52627b; border-radius:9px; padding:10px; color:#fff; background:#0b1422; font:inherit; font-size:16px; }
    #earthquake-music input::placeholder { color:#9ba9bc; }
    #earthquake-music .em-action { white-space:nowrap; cursor:pointer; }
    #earthquake-music .em-action:active, #earthquake-music .em-close:active { filter:brightness(1.25); }
    #earthquake-music .em-player { margin-top:12px; overflow:hidden; border-radius:10px; background:#000; }
    #earthquake-music iframe { display:block; width:100%; aspect-ratio:16/9; border:0; }
    #earthquake-music .em-status { min-height:18px; color:#d6e3f7; font-size:12px; margin-top:8px; overflow-wrap:anywhere; }
    @media (max-width:480px) { #earthquake-music { right:8px; bottom:8px; width:calc(100vw - 16px); } #earthquake-music .em-panel { max-height:62vh; } }
  \`;
  document.head.appendChild(style);
  const root = document.createElement("section");
  root.id = "earthquake-music";
  root.innerHTML = \`
    <button class="em-toggle" type="button" aria-expanded="false">♫ 音楽</button>
    <div class="em-panel" hidden>
      <div class="em-head"><div class="em-title">YouTube Music プレイヤー</div><button class="em-close" type="button" aria-label="閉じる">閉じる</button></div>
      <form class="em-search"><div class="em-row"><input class="em-query" type="search" placeholder="曲名・アーティスト名" aria-label="曲名・アーティスト名" autocomplete="off"><button class="em-action" type="submit">検索</button></div></form>
      <p class="em-hint">検索するとYouTube Musicの公式検索画面が開きます。曲の共有URLをコピーして、下に貼り付けてください。</p>
      <form class="em-load"><div class="em-row"><input class="em-url" type="url" placeholder="YouTube / YouTube Music のURL" aria-label="YouTubeまたはYouTube MusicのURL"><button class="em-action" type="submit">再生</button></div></form>
      <div class="em-player" hidden></div>
      <div class="em-row"><button class="em-action em-stop" type="button" hidden>停止</button><button class="em-action em-open" type="button">YouTube Musicを開く</button></div>
      <div class="em-status" role="status" aria-live="polite">曲を検索してURLを貼り付けると、ここで再生できます。</div>
    </div>\`;
  document.body.appendChild(root);
  const toggle=root.querySelector(".em-toggle"), panel=root.querySelector(".em-panel");
  const query=root.querySelector(".em-query"), urlInput=root.querySelector(".em-url");
  const player=root.querySelector(".em-player"), status=root.querySelector(".em-status");
  const stopButton=root.querySelector(".em-stop");
  let lastQuery="";
  function setOpen(open){ panel.hidden=!open; toggle.setAttribute("aria-expanded",String(open)); toggle.textContent=open?"♫ 音楽プレイヤー":"♫ 音楽"; }
  toggle.addEventListener("click",()=>setOpen(panel.hidden));
  root.querySelector(".em-close").addEventListener("click",()=>setOpen(false));
  function openMusicSearch(term){
    const q=(term||"").trim();
    if(!q){status.textContent="曲名またはアーティスト名を入力してください。";return;}
    lastQuery=q;
    const target="https://music.youtube.com/search?q="+encodeURIComponent(q);
    const win=window.open(target,"_blank","noopener,noreferrer");
    if(!win) window.location.href=target;
    status.textContent="YouTube Musicで曲を選び、共有URLをコピーして下の欄に貼り付けてください。";
  }
  root.querySelector(".em-search").addEventListener("submit",e=>{e.preventDefault();openMusicSearch(query.value);});
  root.querySelector(".em-open").addEventListener("click",()=>openMusicSearch(query.value||lastQuery));
  function extractVideoId(raw){
    let u; try{u=new URL(raw.trim());}catch(_){return null;}
    const host=u.hostname.replace(/^www\\./,"").toLowerCase();
    if(host==="youtu.be") return u.pathname.split("/").filter(Boolean)[0]||null;
    if(!["youtube.com","m.youtube.com","music.youtube.com","youtube-nocookie.com"].includes(host)) return null;
    const v=u.searchParams.get("v"); if(v)return v;
    const p=u.pathname.split("/").filter(Boolean);
    if(["embed","shorts","live"].includes(p[0])&&p[1])return p[1];
    return null;
  }
  root.querySelector(".em-load").addEventListener("submit",e=>{
    e.preventDefault();
    const id=extractVideoId(urlInput.value);
    if(!id||!/^[\\w-]{11}$/.test(id)){status.textContent="URLを読み取れませんでした。YouTubeまたはYouTube Musicの曲のURLを貼り付けてください。";return;}
    player.replaceChildren();
    const frame=document.createElement("iframe");
    frame.title="YouTube music playback";
    frame.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen=true;
    frame.referrerPolicy="strict-origin-when-cross-origin";
    frame.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(id)+"?playsinline=1&rel=0";
    player.appendChild(frame); player.hidden=false; stopButton.hidden=false;
    status.textContent="公式プレイヤーを読み込みました。再生ボタンを押してください。";
  });
  stopButton.addEventListener("click",()=>{player.replaceChildren();player.hidden=true;stopButton.hidden=true;status.textContent="再生を停止しました。";});
})();
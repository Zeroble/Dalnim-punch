(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))o(s);new MutationObserver(s=>{for(const c of s)if(c.type==="childList")for(const d of c.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&o(d)}).observe(document,{childList:!0,subtree:!0});function e(s){const c={};return s.integrity&&(c.integrity=s.integrity),s.referrerPolicy&&(c.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?c.credentials="include":s.crossOrigin==="anonymous"?c.credentials="omit":c.credentials="same-origin",c}function o(s){if(s.ep)return;s.ep=!0;const c=e(s);fetch(s.href,c)}})();const $t=`<main class="game-shell">
  <section class="game-frame" aria-label="달님이 펀치">
    <div class="stage-wrap">
      <canvas class="game-canvas" aria-label="달님이 펀치 게임 화면"></canvas>
      <div class="hud" aria-live="polite">
        <div class="hud-left">
          <div class="hud-score-row" data-play-hud hidden>
            <div class="hud-pill">
              <span class="hud-label">점수</span>
              <span class="hud-value" data-score>0</span>
            </div>
            <div class="hud-pill combo-pill" data-combo-pill>
              <span class="hud-label">콤보</span>
              <span class="hud-value combo-value" data-combo>0</span>
            </div>
          </div>
          <div class="hud-tool-row">
            <button
              class="sound-toggle"
              data-sound-toggle
              type="button"
              aria-pressed="true"
              aria-label="소리 끄기"
            >
              <img
                data-sound-toggle-icon
                src="/assets/images/yes_sound.svg"
                alt=""
              />
            </button>
            <button
              class="nickname-button"
              data-nickname-open
              type="button"
              aria-label="닉네임 설정"
            >
              <img src="/assets/images/pencil.svg" alt="" />
            </button>
          </div>
          <button
            class="quick-restart-button"
            data-quick-restart
            type="button"
            aria-label="빠른 재시작"
            hidden
          >
            <img src="/assets/images/restart.svg" alt="" />
          </button>
        </div>
        <div class="hud-pill" data-play-hud hidden>
          <span class="hud-label">남은 시간</span>
          <span class="hud-value" data-time>__GAME_SECONDS__</span>
        </div>
      </div>
      <div class="overlay" data-main-overlay>
        <img class="main-logo" src="/assets/images/logo.png" alt="" />
        <div class="menu-panel">
          <div class="menu-actions">
            <button
              class="main-image-button"
              data-start
              type="button"
              aria-label="게임 시작"
            >
              <img src="/assets/images/btn_start.png" alt="" />
            </button>
            <button
              class="main-image-button"
              data-show-explanation
              type="button"
              aria-label="설명 보기"
            >
              <img src="/assets/images/btn_describe.png" alt="" />
            </button>
            <button
              class="main-image-button"
              data-main-rankings
              type="button"
              aria-label="랭킹 보기"
            >
              <img src="/assets/images/btn_ranking.png" alt="" />
            </button>
          </div>
        </div>
        <div class="start-credit" aria-label="달님이 찻잔과 S.owl">
          <span class="credit-brand">
            <img
              class="credit-logo daljan-logo"
              src="/assets/images/daljan.png"
              alt=""
            />
            <span>달님이 찻잔</span>
          </span>
          <span class="credit-x">X</span>
          <span class="credit-brand sowl-brand">
            <img
              class="credit-logo sowl-logo"
              src="/assets/images/sowl.png"
              alt=""
            />
            <span>S.owl</span>
          </span>
        </div>
      </div>
      <div class="overlay nickname-overlay" data-nickname-overlay hidden>
        <div
          class="nickname-panel"
          role="dialog"
          aria-modal="true"
          aria-label="닉네임 설정"
        >
          <div class="modal-head">
            <h2>닉네임 설정</h2>
            <button
              class="icon-button"
              data-close-nickname
              type="button"
              aria-label="닉네임 설정 닫기"
            >
              <img src="/assets/images/close.svg" alt="" />
            </button>
          </div>
          <form class="nickname-form" data-nickname-form>
            <label class="ranking-label" for="nickname-name">랭킹 닉네임</label>
            <div class="ranking-input-row">
              <input
                id="nickname-name"
                class="ranking-input"
                data-nickname-input
                type="text"
                inputmode="text"
                autocomplete="nickname"
                maxlength="3"
                placeholder="ABC"
              />
              <button class="ranking-submit" data-nickname-submit type="submit">
                저장
              </button>
            </div>
            <p class="ranking-message" data-nickname-message>
              알파벳 3글자만 사용할 수 있어요.
            </p>
          </form>
        </div>
      </div>
      <div class="overlay explanation-overlay" data-explanation-overlay hidden>
        <div
          class="explanation-panel"
          role="dialog"
          aria-modal="true"
          aria-label="게임 설명"
        >
          <div class="modal-head">
            <h2>설명 보기</h2>
            <button
              class="icon-button"
              data-close-explanation
              type="button"
              aria-label="설명 닫기"
            >
              <img src="/assets/images/close.svg" alt="" />
            </button>
          </div>
          <div class="explanation-pages">
            <section class="explanation-page" data-explanation-page>
              <div class="swipe-guide">
                <div class="swipe-side">
                  <img src="/assets/images/normal_glass.png" alt="유리컵" />
                  <span>왼쪽</span>
                </div>
                <div class="swipe-side">
                  <img src="/assets/images/normal_fish.png" alt="생선" />
                  <span>오른쪽</span>
                </div>
              </div>
              <p>
                유리컵은 왼쪽을,
                <br />
                생선은 오른쪽을 클릭해요!
                <br />
                (방향키로도 가능)
              </p>
            </section>
            <section class="explanation-page" data-explanation-page hidden>
              <table class="score-table">
                <thead>
                  <tr>
                    <th>물건</th>
                    <th>맞춤</th>
                    <th>틀림</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <img src="/assets/images/normal_glass.png" alt="" />일반
                      유리컵
                    </td>
                    <td>+1</td>
                    <td>-3</td>
                  </tr>
                  <tr>
                    <td>
                      <img src="/assets/images/normal_fish.png" alt="" />일반
                      생선
                    </td>
                    <td>+1</td>
                    <td>-3</td>
                  </tr>
                  <tr>
                    <td>
                      <img src="/assets/images/golden_glass.png" alt="" />황금
                      유리컵
                    </td>
                    <td>+3</td>
                    <td>-9</td>
                  </tr>
                  <tr>
                    <td>
                      <img src="/assets/images/golden_fish.png" alt="" />황금
                      생선
                    </td>
                    <td>+3</td>
                    <td>-9</td>
                  </tr>
                </tbody>
              </table>
            </section>
            <section class="explanation-page" data-explanation-page hidden>
              <div class="combo-guide">
                <div class="combo-rule-card">
                  <strong>연속 정답시</strong>
                  <span>콤보가 쌓여요</span>
                </div>
                <div class="combo-rule-card is-bonus">
                  <strong>5콤보마다</strong>
                  <span>+1점</span>
                </div>
              </div>
            </section>
          </div>
          <div class="explanation-foot">
            <button
              class="secondary-button"
              data-explanation-prev
              type="button"
            >
              이전
            </button>
            <span data-explanation-page-label>1 / 3</span>
            <button
              class="secondary-button"
              data-explanation-next
              type="button"
            >
              다음
            </button>
          </div>
        </div>
      </div>
      <div class="overlay" data-result-overlay hidden>
        <div class="result-panel">
          <p class="result-score"><span data-final-score>0</span>점</p>
          <div class="result-stats" aria-label="게임 결과 통계">
            <div class="result-stat">
              <span class="result-stat-label">정답</span>
              <span class="result-stat-value" data-final-correct>0</span>
            </div>
            <div class="result-stat">
              <span class="result-stat-label">실수</span>
              <span class="result-stat-value" data-final-miss>0</span>
            </div>
            <div class="result-stat">
              <span class="result-stat-label">최고콤보</span>
              <span class="result-stat-value" data-final-max-combo>0</span>
            </div>
          </div>
          <form class="ranking-form" data-ranking-form>
            <label class="ranking-label" for="ranking-name">랭킹 이름</label>
            <div class="ranking-input-row">
              <input
                id="ranking-name"
                class="ranking-input"
                data-ranking-name
                type="text"
                inputmode="text"
                autocomplete="nickname"
                maxlength="3"
                placeholder="ABC"
              />
              <button class="ranking-submit" data-ranking-submit type="submit">
                저장
              </button>
            </div>
            <p class="ranking-message" data-ranking-message>
              알파벳 3글자만 사용할 수 있어요.
            </p>
          </form>
          <div class="ranking-result" data-ranking-result hidden>
            <p class="ranking-percent" data-ranking-percent></p>
            <div
              class="ranking-chart"
              data-ranking-chart
              aria-label="점수 분포 그래프"
            ></div>
            <button
              class="result-image-button"
              data-full-rankings
              type="button"
              aria-label="전체 랭킹"
            >
              <img src="/assets/images/btn_ranking.png" alt="" />
            </button>
          </div>
          <button
            class="result-image-button"
            data-restart
            type="button"
            aria-label="다시 시작"
          >
            <img src="/assets/images/btn_resatrt.png" alt="" />
          </button>
        </div>
      </div>
      <div class="overlay rankings-overlay" data-rankings-overlay hidden>
        <div
          class="rankings-modal"
          role="dialog"
          aria-modal="true"
          aria-label="전체 랭킹"
        >
          <div class="modal-head">
            <h2>전체 랭킹</h2>
            <button
              class="icon-button"
              data-close-rankings
              type="button"
              aria-label="전체 랭킹 닫기"
            >
              <img src="/assets/images/close.svg" alt="" />
            </button>
          </div>
          <ol
            class="ranking-list full-ranking-list"
            data-full-ranking-list
          ></ol>
        </div>
      </div>
    </div>
  </section>
</main>
`,Dn="/api/analytics/event",Ut=3e4,Ht=Qt(),jt=performance.now();let yn=0,Bn=!1;function Yt(){Z("session_start"),yn=window.setInterval(()=>{Z("heartbeat")},Ut)}function Wt(){Z("game_start")}function Xt(n){Z("game_finish",n)}function zt(n){Bn||(Bn=!0,yn&&window.clearInterval(yn),Z("page_hide",{...n,sessionDurationMs:Zt()},!0))}function Z(n,t={},e=!1){const o=JSON.stringify({...Kt(n),...t});if(e&&navigator.sendBeacon){const s=new Blob([o],{type:"application/json"});if(navigator.sendBeacon(Dn,s))return}fetch(Dn,{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json"},body:o,keepalive:e}).catch(()=>{})}function Kt(n){return{type:n,sessionId:Ht,clientCreatedAt:new Date().toISOString(),path:`${window.location.pathname}${window.location.search}`,referrer:document.referrer,language:navigator.language,visibilityState:document.visibilityState,viewport:{width:window.innerWidth,height:window.innerHeight},screen:{width:window.screen.width,height:window.screen.height}}}function Zt(){return Math.max(0,Math.round(performance.now()-jt))}function Qt(){if(crypto.randomUUID)return crypto.randomUUID();const n=new Uint8Array(16);return crypto.getRandomValues(n),Array.from(n,t=>t.toString(16).padStart(2,"0")).join("")}const Xn="dalnim-ranking-name";async function Jt(){try{const n=await fetch("/api/rankings/session",{method:"POST",headers:{Accept:"application/json"}});if(!n.ok)throw new Error("Failed to create ranking session.");const t=await n.json();return typeof t.token=="string"?t.token:null}catch{return null}}async function Vt(n,t,e){const o=await fetch("/api/rankings",{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json"},body:JSON.stringify({token:n,name:t,score:e})}),s=await o.json();if(!o.ok)throw new Error("error"in s&&s.error?s.error:"랭킹 저장에 실패했어요.");return s}async function ne(){const n=await fetch("/api/rankings",{headers:{Accept:"application/json"}});if(!n.ok)throw new Error("Failed to load rankings.");const t=await n.json();return Array.isArray(t.rankings)?t.rankings:[]}function wn(n){return/^[A-Z]{3}$/u.test(n)&&n!=="SEX"}function Q(n){return n.replace(/[^A-Za-z]/gu,"").slice(0,3).toUpperCase()}function rn(){try{const n=localStorage.getItem(Xn),t=Q(n??"");return wn(t)?t:""}catch{return""}}function zn(n){try{localStorage.setItem(Xn,n)}catch{}}const cn=30,te='"PF Stardust 3.0", sans-serif',En=10,ee=En+3,Kn=5.8,tn=500,$n=tn*3,ae=420,se=680,Zn=380,oe=1,ie=3,re=-3,ce=-9,le=5,de=500,C={background:"/assets/images/background.jpg",catPunch:"/assets/images/cat_punch.png",normalFish:"/assets/images/normal_fish.png",goldenFish:"/assets/images/golden_fish.png",normalGlass:"/assets/images/normal_glass.png",goldenGlass:"/assets/images/golden_glass.png",glassShardLayers:["/assets/images/glass_floor_stage_1.png","/assets/images/glass_floor_stage_2.png","/assets/images/glass_floor_stage_3.png","/assets/images/glass_floor_stage_4.png","/assets/images/glass_floor_stage_5.png"]},ue={get:"/assets/audio/get.wav",hit:"/assets/audio/hit.wav",bip:"/assets/audio/bip.wav"},ge="/assets/audio/bgm-game.mp3",me=.82,Qn="dalnim-sound-enabled",en={x:552,y:0},kn={x:220,y:1449},an={x:kn.x-en.x,y:kn.y-en.y},Un=Math.hypot(an.x,an.y),Hn={x:an.x/Un,y:an.y/Un},jn={x:Hn.y,y:-Hn.x},Yn=200,pe=0,Wn={x:400,y:18},Jn=110,fe=.7,he=30,be=520,ve=560,Vn=[{x:0,y:-40,rotation:.36,scale:1,isGolden:!1},{x:-96,y:30,rotation:-.38,scale:1,isGolden:!1},{x:-44,y:-8,rotation:.2,scale:1,isGolden:!0},{x:28,y:-20,rotation:-.22,scale:1,isGolden:!1},{x:-4,y:42,rotation:.04,scale:1,isGolden:!1}],r=document.querySelector("#app");if(!r)throw new Error("App root was not found.");r.innerHTML=$t.replace("__GAME_SECONDS__",String(cn));const R=r.querySelector(".game-canvas"),Sn=r.querySelector(".stage-wrap"),nt=r.querySelector("[data-score]"),tt=r.querySelector("[data-combo]"),et=r.querySelector("[data-time]"),at=Array.from(r.querySelectorAll("[data-play-hud]")),A=r.querySelector("[data-sound-toggle]"),st=r.querySelector("[data-sound-toggle-icon]"),Y=r.querySelector("[data-nickname-open]"),v=r.querySelector("[data-quick-restart]"),ot=r.querySelector("[data-main-overlay]"),J=r.querySelector("[data-result-overlay]"),it=r.querySelector("[data-final-score]"),rt=r.querySelector("[data-final-correct]"),ct=r.querySelector("[data-final-miss]"),lt=r.querySelector("[data-final-max-combo]"),dt=r.querySelector("[data-start]"),ut=r.querySelector("[data-show-explanation]"),O=r.querySelector("[data-explanation-overlay]"),gt=r.querySelector("[data-close-explanation]"),q=r.querySelector("[data-nickname-overlay]"),mt=r.querySelector("[data-close-nickname]"),pt=r.querySelector("[data-nickname-form]"),h=r.querySelector("[data-nickname-input]"),N=r.querySelector("[data-nickname-message]"),An=r.querySelector("[data-explanation-prev]"),_n=r.querySelector("[data-explanation-next]"),ft=r.querySelector("[data-explanation-page-label]"),H=Array.from(r.querySelectorAll("[data-explanation-page]")),ht=r.querySelector("[data-main-rankings]"),bt=r.querySelector("[data-restart]"),F=r.querySelector("[data-ranking-form]"),u=r.querySelector("[data-ranking-name]"),S=r.querySelector("[data-ranking-submit]"),b=r.querySelector("[data-ranking-message]"),j=r.querySelector("[data-ranking-result]"),ln=r.querySelector("[data-ranking-percent]"),dn=r.querySelector("[data-ranking-chart]"),vt=r.querySelector("[data-full-rankings]"),y=r.querySelector("[data-rankings-overlay]"),yt=r.querySelector("[data-close-rankings]"),X=r.querySelector("[data-full-ranking-list]");if(!R||!Sn||!nt||!tt||!et||at.length===0||!A||!st||!Y||!v||!ot||!J||!it||!rt||!ct||!lt||!dt||!ut||!O||!gt||!q||!mt||!pt||!h||!N||!An||!_n||!ft||H.length===0||!ht||!bt||!F||!u||!S||!b||!j||!ln||!dn||!vt||!y||!yt||!X)throw new Error("Game UI was not created correctly.");const i=R.getContext("2d");if(!i)throw new Error("Canvas 2D context is not available.");const a={screen:"main",score:0,combo:0,correctCount:0,missCount:0,maxCombo:0,timeLeft:cn,items:[],feedback:null,punch:null,countdownStartedAt:0,lastCountdownBeep:0,startedAt:0,lastFrameAt:performance.now(),nextItemId:1};let f,Cn=!1,k=xe();const sn=Se();let T=null,$=null;const kt={get:null,hit:null,bip:null};let Ln=0,U=null,z=[],E=0,St=0,xt=Number.POSITIVE_INFINITY,M=1,P=[Number.NEGATIVE_INFINITY],I=0,K=[],wt={width:1,height:1},l=null;function ye(){return Promise.all([L(C.background),L(C.catPunch),L(C.normalFish),L(C.goldenFish),L(C.normalGlass),L(C.goldenGlass),Promise.all(C.glassShardLayers.map(L))]).then(([n,t,e,o,s,c,d])=>({background:n,catPunch:t,glassShardLayers:d,itemSprites:{fish:{normal:e,golden:o},glass:{normal:s,golden:c}}}))}function L(n){return new Promise((t,e)=>{const o=new Image;o.onload=()=>t(o),o.onerror=()=>e(new Error(`Failed to load ${n}`)),o.src=n})}function Mn(){if(T)return T;const n=window.AudioContext??window.webkitAudioContext;return n?(T=new n,T):null}function ke(){if($)return $;const n=Mn();return n?($=Promise.all(Object.entries(ue).map(async([t,e])=>{try{const s=await(await fetch(e)).arrayBuffer();kt[t]=await n.decodeAudioData(s)}catch(o){console.warn(o instanceof Error?o.message:`Failed to load sound ${e}`)}})).then(()=>{}),$):($=Promise.resolve(),$)}function Se(){const n=new Audio(ge);return n.loop=!0,n.preload="auto",n.volume=.15,n.muted=!k,n}function on(n){if(!k)return;In();const t=Mn(),e=kt[n];if(!t||!e)return;const o=t.createBufferSource(),s=t.createGain();o.buffer=e,s.gain.value=me,o.connect(s),s.connect(t.destination),o.start()}function In(){if(!k)return;const n=Mn();n&&(n.state==="suspended"&&n.resume().catch(()=>{}),ke())}function V(){k&&(In(),sn.paused&&sn.play().catch(()=>{}))}function xe(){try{return localStorage.getItem(Qn)!=="off"}catch{return!0}}function we(n){try{localStorage.setItem(Qn,n?"on":"off")}catch{}}function Ee(n,t=!0){k=n,sn.muted=!n,n?(In(),V()):(sn.pause(),T==null||T.suspend().catch(()=>{})),t&&we(n),Et()}function Et(){A.setAttribute("aria-pressed",String(k)),A.setAttribute("aria-label",k?"소리 끄기":"소리 켜기"),st.src=k?"/assets/images/yes_sound.svg":"/assets/images/no_sound.svg"}function Rn(n=0){E=Math.max(0,Math.min(H.length-1,n)),O.hidden=!1,At()}function un(){O.hidden=!0}function Ae(){const n=rn();q.hidden=!1,h.value=n,N.textContent=n?"현재 닉네임을 바꿀 수 있어요.":"알파벳 3글자만 사용할 수 있어요.",N.classList.remove("is-error"),h.focus({preventScroll:!0}),h.select()}function gn(){q.hidden=!0}function Pn(){const n=rn();Y.setAttribute("aria-label",n?`닉네임 변경: ${n}`:"닉네임 설정")}function At(){H.forEach((n,t)=>{n.hidden=t!==E}),An.disabled=E===0,_n.textContent=E===H.length-1?"닫기":"다음",ft.textContent=`${E+1} / ${H.length}`}function _t(n=ee){const t=Math.random(),e=t<.5?"fish":"glass",o=t<.05||t>=.5&&t<.55,s={id:a.nextItemId,type:e,isGolden:o,progress:n};return a.nextItemId+=1,s}function Ct(){for(;_e()<En;)a.items.push(_t())}function _e(){return a.items.filter(n=>!n.removing).length}function mn(){const n=performance.now();a.screen="countdown",a.score=0,a.combo=0,a.correctCount=0,a.missCount=0,a.maxCombo=0,a.timeLeft=cn,a.items=[],a.feedback=null,a.punch=null,a.countdownStartedAt=n,a.lastCountdownBeep=3,a.startedAt=0,a.lastFrameAt=n,a.nextItemId=1,M=1,P=[Number.NEGATIVE_INFINITY],I=0,K=[],xt=n+5e3,U=null,z=[],un(),gn(),Fe(),Rt(),V(),on("bip");for(let t=0;t<En;t+=1)a.items.push(_t(t+1));pn(),G(),Wt()}function Ce(n){a.screen="playing",a.startedAt=n,a.lastFrameAt=n,pn(),G()}function Le(){a.screen="finished",a.timeLeft=0,a.feedback=null,a.punch=null,St=performance.now()+de,it.textContent=String(a.score),rt.textContent=String(a.correctCount),ct.textContent=String(a.missCount),lt.textContent=String(a.maxCombo),Xt(Lt()),Ge(),pn(),G()}function Lt(n=performance.now()){return{score:a.score,correctCount:a.correctCount,missCount:a.missCount,maxCombo:a.maxCombo,durationMs:a.startedAt>0?Math.round(n-a.startedAt):0}}function Me(){return a.screen==="main"?void 0:Lt()}function pn(){ot.hidden=a.screen!=="main",J.hidden=a.screen!=="finished",Y.hidden=a.screen!=="main",A.hidden=a.screen==="finished",A.disabled=a.screen==="finished",Ie(),Mt(),Pn()}function Ie(){const n=a.screen==="countdown"||a.screen==="playing";for(const t of at)t.hidden=!n}function Mt(){const n=performance.now()<xt,e=(a.screen==="countdown"||a.screen==="playing")&&!n,o=!e,s=!e,c=n?"게임 시작 5초 후 재시작 가능":"빠른 재시작";(l==null?void 0:l.quickRestartHidden)!==o&&(v.hidden=o),(l==null?void 0:l.quickRestartDisabled)!==s&&(v.disabled=s),(l==null?void 0:l.quickRestartLabel)!==c&&v.setAttribute("aria-label",c),l={score:(l==null?void 0:l.score)??"",combo:(l==null?void 0:l.combo)??"",time:(l==null?void 0:l.time)??"",quickRestartHidden:o,quickRestartDisabled:s,quickRestartLabel:c}}function Nn(n){performance.now()>=St||(n.preventDefault(),n.stopPropagation(),n.stopImmediatePropagation())}function Re(){if(!(!a.punch&&!a.items.some(n=>n.removing))){a.punch=null,a.items=a.items.filter(n=>!n.removing);for(let n=0;n<a.items.length;n+=1)a.items[n].progress=n+1;Ct()}}function xn(n){if(a.screen!=="playing")return;const t=a.items.find(s=>!s.removing);if(!t)return;const e=t.type==="glass"?"left":"right",o=performance.now();if(n===e){Re();const s=a.items.find(c=>!c.removing);if(!s)return;on("get"),a.combo+=1,a.correctCount+=1,a.maxCombo=Math.max(a.maxCombo,a.combo),a.score+=Pe(s),a.punch={direction:n,startedAt:o,itemProgress:s.progress},s.removing={direction:n,startedAt:o}}else on("hit"),a.combo=0,a.missCount+=1,a.score=Math.max(0,a.score+(t.isGolden?ce:re)),a.feedback={startedAt:o};G()}function Pe(n){const t=n.isGolden?ie:oe,e=a.combo%le===0?1:0;return t+e}function Ne(n){const t=Math.min((n-a.lastFrameAt)/1e3,.05);if(a.lastFrameAt=n,a.screen==="playing"){const e=(n-a.startedAt)/1e3;a.timeLeft=Math.max(0,cn-e);let o=0;for(const s of a.items){if(s.removing)continue;const c=o+1;s.progress+=(c-s.progress)*Math.min(1,t*10),o+=1}a.items=a.items.filter(s=>s.removing?n-s.removing.startedAt<Gt(s):!0),Ct(),a.feedback&&n-a.feedback.startedAt>520&&(a.feedback=null),a.punch&&n-a.punch.startedAt>Zn&&(a.punch=null),a.timeLeft<=0&&Le()}else if(a.screen==="countdown"){const e=n-a.countdownStartedAt,o=It(e);e<$n&&o!==a.lastCountdownBeep&&(a.lastCountdownBeep=o,on("bip")),e>=$n&&Ce(n)}G()}function G(){const n=String(a.score),t=String(a.combo),e=String(Math.ceil(a.timeLeft));(l==null?void 0:l.score)!==n&&(nt.textContent=n),(l==null?void 0:l.combo)!==t&&(tt.textContent=t),(l==null?void 0:l.time)!==e&&(et.textContent=e),Mt(),l={score:n,combo:t,time:e,quickRestartHidden:(l==null?void 0:l.quickRestartHidden)??v.hidden,quickRestartDisabled:(l==null?void 0:l.quickRestartDisabled)??v.disabled,quickRestartLabel:(l==null?void 0:l.quickRestartLabel)??v.getAttribute("aria-label")??""}}function Te(n){const t=Math.max(0,Math.floor(Number(n)||0));return a.score=t,G(),Cn&&qn(),a.score}function Oe(){window.dalnimGame={getScore:()=>a.score,setScore:Te}}function It(n){return Math.max(1,3-Math.floor(n/tn))}async function Rt(){U=await Jt()}async function qe(){if(U)return U;if(await Rt(),!U)throw new Error("랭킹 서버와 연결하지 못했어요. 다시 시도해 주세요.");return U}function Fe(){F.hidden=!1,j.hidden=!0,u.value=rn(),u.disabled=!1,S.disabled=!1,S.textContent="저장",b.textContent="알파벳 3글자만 사용할 수 있어요.",b.classList.remove("is-error"),ln.textContent="",dn.innerHTML="",X.innerHTML="",y.hidden=!0}function Ge(){const n=rn();if(n){F.hidden=!0,j.hidden=!1,ln.textContent=`${n} 이름으로 랭킹을 저장하고 있어요.`,dn.innerHTML="",Pt(n,!0);return}F.hidden=!1,j.hidden=!0,u.value="",u.disabled=!1,S.disabled=!1,S.textContent="저장",b.textContent="이름을 저장하면 온라인 랭킹에 기록돼요.",b.classList.remove("is-error"),u.focus({preventScroll:!0})}async function De(n){const t=await qe();return Vt(t,n,a.score)}async function Pt(n,t){try{const e=await De(n);t&&zn(n),Be(e)}catch(e){F.hidden=!1,j.hidden=!0,u.value=n,u.disabled=!1,S.disabled=!1,S.textContent="저장",b.textContent=e instanceof Error?e.message:"랭킹을 저장하지 못했어요.",b.classList.add("is-error")}}function Be(n){z=n.rankings,F.hidden=!0,j.hidden=!1,$e(n.summary)}function $e(n){const t=n.total.toLocaleString("ko-KR"),e=n.percentile?n.percentile.toFixed(1):"-";ln.textContent=`전체 ${t}명중, 상위 ${e}%`,Ue(n)}function Ue(n){const t=Math.max(1,...n.histogram.map(d=>d.count)),e=n.markerPercent??0,o=n.histogram.map((d,p)=>{const g=n.histogram.length<=1?50:6+p/(n.histogram.length-1)*88,m=88-d.count/t*72;return{x:g,y:m,bucket:d}}),s=He(o),c=6+Math.min(100,Math.max(0,e))/100*88;dn.innerHTML=`
    <svg class="chart-graph" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline class="chart-grid-line" points="6,16 94,16"></polyline>
      <polyline class="chart-grid-line" points="6,52 94,52"></polyline>
      <polyline class="chart-grid-line" points="6,88 94,88"></polyline>
      <path class="chart-line-shadow" d="${s}"></path>
      <path class="chart-line" d="${s}"></path>
      <line class="score-marker-line" x1="${c}" y1="12" x2="${c}" y2="90"></line>
    </svg>
  `}function He(n){if(n.length===0)return"";if(n.length===1){const e=n[0];return`M ${e.x.toFixed(2)} ${e.y.toFixed(2)}`}const t=[`M ${n[0].x.toFixed(2)} ${n[0].y.toFixed(2)}`];for(let e=0;e<n.length-1;e+=1){const o=n[e],s=n[e+1],c=n[e-1]??o,d=n[e+2]??s,p=.18,g={x:o.x+(s.x-c.x)*p,y:o.y+(s.y-c.y)*p},m={x:s.x-(d.x-o.x)*p,y:s.y-(d.y-o.y)*p};t.push(`C ${g.x.toFixed(2)} ${g.y.toFixed(2)}, ${m.x.toFixed(2)} ${m.y.toFixed(2)}, ${s.x.toFixed(2)} ${s.y.toFixed(2)}`)}return t.join(" ")}function vn(n,t,e){if(t.length===0){n.innerHTML=`<li class="ranking-empty">${e}</li>`;return}n.innerHTML=t.map(o=>`
        <li class="ranking-row">
          <span class="ranking-rank">${o.rank}</span>
          <span class="ranking-name">${je(o.name)}</span>
          <span class="ranking-score">${o.score}점</span>
        </li>
      `).join("")}async function Nt(){y.hidden=!1,vn(X,z,"랭킹을 불러오는 중이에요.");try{z=await ne(),vn(X,z,"아직 랭킹이 없어요.")}catch{vn(X,[],"랭킹을 불러오지 못했어요.")}}function je(n){return n.replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}function Tt(){const n=R.getBoundingClientRect(),t=Math.min(window.devicePixelRatio||1,2),e=Math.max(1,n.width),o=Math.max(1,n.height),s=Math.max(1,Math.floor(e*t)),c=Math.max(1,Math.floor(o*t));(R.width!==s||R.height!==c)&&(R.width=s,R.height=c),i.setTransform(t,0,0,t,0,0),wt={width:e,height:o,dpr:t}}function Ye(){Tt(),Cn&&qn()}function We(n,t){const e=Math.max(n/f.background.width,t/f.background.height),o=f.background.width*e,s=f.background.height*e;return{drawX:(n-o)/2,drawY:(t-s)/2,drawWidth:o,drawHeight:s,scale:e}}function Tn(n,t,e){return{x:e.drawX+n*e.scale,y:e.drawY+t*e.scale}}function On(n){const e=900-Math.max(-.15,Math.min(1.7,n))*860,o=e/f.background.height;return{x:en.x+(kn.x-en.x)*o+jn.x*Yn,y:e+jn.y*Yn}}function qn(){const{width:n,height:t}=wt,e=We(n,t);i.clearRect(0,0,n,t),Ze(e),Qe(e),Ke(e),a.punch&&ea(e,a.punch,t),a.feedback&&aa(a.feedback,n,t),a.screen==="countdown"&&Xe(n,t),a.screen==="main"&&ze(e)}function Xe(n,t){const e=performance.now()-a.countdownStartedAt,o=It(e),s=e%tn/tn,c=1+(1-nn(s))*.42;i.save(),i.fillStyle="rgba(24, 14, 8, 0.28)",i.fillRect(0,0,n,t),i.translate(n/2,t/2),i.scale(c,c),i.font=`1000 ${110*Math.min(1.2,Math.max(.78,n/420))}px ${te}`,i.textAlign="center",i.textBaseline="middle",i.lineWidth=9,i.strokeStyle="rgba(86, 45, 12, 0.78)",i.fillStyle="#fff0a8",i.strokeText(String(o),0,0),i.fillText(String(o),0,0),i.restore()}function ze(n){const t=[{id:-1,type:"glass",isGolden:!1,progress:1},{id:-2,type:"fish",isGolden:!1,progress:2},{id:-3,type:"glass",isGolden:!0,progress:3}];for(const e of t)Ft(e,n,performance.now())}function Ke(n){const t=performance.now();for(let e=a.items.length-1;e>=0;e-=1)Ft(a.items[e],n,t)}function Ze(n){const t=performance.now(),e=na(t);for(let o=0;o<e;o+=1){const s=f.glassShardLayers[o],c=Math.min(1,Math.max(0,(t-K[o])/ve));i.save(),i.globalAlpha=nn(c),i.drawImage(s,n.drawX,n.drawY,n.drawWidth,n.drawHeight),i.restore()}}function Qe(n){const t=On(pe),e=Tn(t.x,t.y,n),o=qt(n),s=e.x+Wn.x*n.scale,c=e.y+Wn.y*n.scale,d=performance.now(),p=Je(d);for(let g=0;g<p;g+=1){const m=Vn[g],D=Math.min(1,Math.max(0,(d-P[g])/be)),x=nn(D),_=Jn*o*m.scale*(.72+x*.28),w=_,W=m.isGolden?f.itemSprites.fish.golden:f.itemSprites.fish.normal;i.save(),i.globalAlpha=x,i.translate(s+m.x*n.scale,c+m.y*n.scale),i.rotate(m.rotation),i.drawImage(W,-_/2,-w/2,_,w),i.restore()}}function Je(n){const t=Ve();if(t<M&&(M=t,P=P.slice(0,t)),t>M){for(let e=M;e<t;e+=1)P[e]=n;M=t}return P.length===0&&(P[0]=Number.NEGATIVE_INFINITY),M}function Ve(){const n=Ot();return Math.min(Vn.length,1+Math.floor(n/2))}function na(n){const t=ta();if(t<I&&(I=t,K=K.slice(0,t)),t>I){for(let e=I;e<t;e+=1)K[e]=n;I=t}return I}function ta(){const n=Ot(),t=Math.ceil(n/2);return Math.min(f.glassShardLayers.length,t)}function Ot(){return Math.floor(a.score/he)}function qt(n){return Math.max(1.12,Math.min(1.62,n.scale*1.38))}function Ft(n,t,e){let o=n.progress,s=1,c=0,d=0,p=n.type==="fish"?-.18:0,g=0;if(n.removing){const Bt=Gt(n),B=Math.min(1,(e-n.removing.startedAt)/Bt),Gn=n.removing.direction==="left"?-1:1;g=B,c=Gn*B*(n.type==="fish"?240:150),d=n.removing.direction==="left"?B*76:-B*28,p+=Gn*B*.9,s=1-B}const m=On((o-1)/Kn),D=Tn(m.x,m.y,t),x=Math.max(1.44,Math.min(2.16,t.scale*1.84)),_=f.itemSprites[n.type][n.isGolden?"golden":"normal"],w=(n.type==="fish"?128:82)*x,W=Jn*qt(t)*fe,fn=n.removing&&n.type==="fish"?Math.max(0,(g-.5)/.5):0,hn=n.removing&&n.type==="fish"?1-nn(fn)*(1-W/w):1,bn=w*hn,Fn=bn;i.save(),i.globalAlpha=s,i.translate(D.x+c*x,D.y+d*x),i.rotate(p),i.drawImage(_,-bn/2,-Fn/2,bn,Fn),i.restore()}function Gt(n){return n.type==="fish"?se:ae}function ea(n,t,e){const o=performance.now()-t.startedAt,s=Math.min(1,o/Zn),c=On((t.itemProgress-1)/Kn),d=Tn(c.x,c.y,n),p=t.direction==="left"?-1:1,g=300*n.scale,m=g*(f.catPunch.height/f.catPunch.width),D=nn(s),x=d.x,_=e+44*n.scale,w=p*-.52,W=p*1.92,fn=w+(W-w)*D,hn=Math.min(1,s*8,(1-s)*8);i.save(),i.globalAlpha=Math.max(0,hn),i.translate(x,_),i.rotate(fn),t.direction==="left"&&i.scale(-1,1),i.drawImage(f.catPunch,-g*.52,-m*.96,g,m),i.restore()}function aa(n,t,e){const o=performance.now()-n.startedAt,s=Math.min(1,o/520);i.save(),i.globalAlpha=Math.max(0,.34*(1-s)),i.fillStyle="#ff3d2f",i.fillRect(0,0,t,e),i.restore()}function nn(n){return 1-(1-n)**3}function Dt(n){Ne(n),qn(),Ln=requestAnimationFrame(Dt)}dt.addEventListener("click",mn);ut.addEventListener("click",()=>{Rn()});gt.addEventListener("click",un);An.addEventListener("click",()=>{Rn(E-1)});_n.addEventListener("click",()=>{if(E===H.length-1){un();return}Rn(E+1)});O.addEventListener("pointerdown",n=>{n.target===O&&un()});A.addEventListener("pointerdown",n=>{n.stopPropagation()});A.addEventListener("click",n=>{n.stopPropagation(),Ee(!k)});Y.addEventListener("pointerdown",n=>{n.stopPropagation()});Y.addEventListener("click",n=>{n.stopPropagation(),Ae()});mt.addEventListener("click",gn);q.addEventListener("pointerdown",n=>{n.target===q&&gn()});v.addEventListener("pointerdown",n=>{n.stopPropagation()});v.addEventListener("click",n=>{n.stopPropagation(),!v.disabled&&mn()});ht.addEventListener("click",()=>{Nt()});bt.addEventListener("click",mn);J.addEventListener("pointerdown",Nn,{capture:!0});J.addEventListener("pointerup",Nn,{capture:!0});J.addEventListener("click",Nn,{capture:!0});u.addEventListener("input",()=>{const n=Q(u.value);u.value!==n&&(u.value=n)});h.addEventListener("input",()=>{const n=Q(h.value);h.value!==n&&(h.value=n)});pt.addEventListener("submit",n=>{n.preventDefault();const t=Q(h.value);if(h.value=t,!wn(t)){N.textContent="SEX를 제외한 알파벳 3글자만 가능해요.",N.classList.add("is-error");return}zn(t),u.value=t,N.textContent=`${t} 닉네임으로 저장했어요.`,N.classList.remove("is-error"),Pn(),gn()});F.addEventListener("submit",n=>{n.preventDefault();const t=Q(u.value);if(u.value=t,!wn(t)){b.textContent="닉네임은 SEX를 제외한 알파벳 3글자만 가능해요.",b.classList.add("is-error");return}S.disabled=!0,u.disabled=!0,S.textContent="저장 중",b.textContent="랭킹을 저장하고 있어요.",b.classList.remove("is-error"),Pt(t,!0)});vt.addEventListener("click",()=>{Nt()});yt.addEventListener("click",()=>{y.hidden=!0});y.addEventListener("pointerdown",n=>{n.target===y&&(y.hidden=!0)});window.addEventListener("pointerdown",V,{once:!0});window.addEventListener("keydown",V,{once:!0});Sn.addEventListener("pointerdown",n=>{if(a.screen!=="playing")return;n.preventDefault();const t=Sn.getBoundingClientRect(),e=n.clientX-t.left<t.width/2?"left":"right";xn(e)});window.addEventListener("keydown",n=>{const t=n.target;if(!(t instanceof HTMLInputElement||t instanceof HTMLTextAreaElement||t instanceof HTMLSelectElement||t instanceof HTMLElement&&t.isContentEditable)){if((n.key==="a"||n.key==="A"||n.key==="ArrowLeft")&&(n.preventDefault(),xn("left")),(n.key==="d"||n.key==="D"||n.key==="ArrowRight")&&(n.preventDefault(),xn("right")),(n.key==="Enter"||n.key===" ")&&a.screen!=="playing"){if(!O.hidden||!q.hidden||!y.hidden||document.activeElement===h||document.activeElement===Y||document.activeElement===u||document.activeElement===A||document.activeElement===v)return;n.preventDefault(),mn()}n.key==="Escape"&&(O.hidden=!0,q.hidden=!0,y.hidden=!0)}});window.addEventListener("resize",Ye);pn();G();Et();Pn();At();Oe();Yt();ye().then(n=>{f=n,Cn=!0,Tt(),V(),Ln=requestAnimationFrame(Dt)}).catch(n=>{console.error(n instanceof Error?n.message:"이미지를 불러오지 못했어요.")});window.addEventListener("pagehide",()=>{zt(Me()),cancelAnimationFrame(Ln)});

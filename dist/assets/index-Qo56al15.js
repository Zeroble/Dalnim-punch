(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))o(s);new MutationObserver(s=>{for(const c of s)if(c.type==="childList")for(const d of c.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&o(d)}).observe(document,{childList:!0,subtree:!0});function e(s){const c={};return s.integrity&&(c.integrity=s.integrity),s.referrerPolicy&&(c.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?c.credentials="include":s.crossOrigin==="anonymous"?c.credentials="omit":c.credentials="same-origin",c}function o(s){if(s.ep)return;s.ep=!0;const c=e(s);fetch(s.href,c)}})();const Ot=`<main class="game-shell">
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
`,Hn="dalnim-ranking-name";async function Ft(){try{const n=await fetch("/api/rankings/session",{method:"POST",headers:{Accept:"application/json"}});if(!n.ok)throw new Error("Failed to create ranking session.");const t=await n.json();return typeof t.token=="string"?t.token:null}catch{return null}}async function Gt(n,t,e){const o=await fetch("/api/rankings",{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json"},body:JSON.stringify({token:n,name:t,score:e})}),s=await o.json();if(!o.ok)throw new Error("error"in s&&s.error?s.error:"랭킹 저장에 실패했어요.");return s}async function Bt(){const n=await fetch("/api/rankings",{headers:{Accept:"application/json"}});if(!n.ok)throw new Error("Failed to load rankings.");const t=await n.json();return Array.isArray(t.rankings)?t.rankings:[]}function xn(n){return/^[A-Z]{3}$/u.test(n)&&n!=="SEX"}function Z(n){return n.replace(/[^A-Za-z]/gu,"").slice(0,3).toUpperCase()}function on(){try{const n=localStorage.getItem(Hn),t=Z(n??"");return xn(t)?t:""}catch{return""}}function jn(n){try{localStorage.setItem(Hn,n)}catch{}}const rn=30,Dt='"PF Stardust 3.0", sans-serif',Sn=10,$t=Sn+3,Xn=5.8,nn=500,Fn=nn*3,Ut=420,Ht=680,Yn=380,jt=1,Xt=3,Yt=-3,Wt=-9,zt=5,Kt=500,L={background:"/assets/images/background.jpg",catPunch:"/assets/images/cat_punch.png",normalFish:"/assets/images/normal_fish.png",goldenFish:"/assets/images/golden_fish.png",normalGlass:"/assets/images/normal_glass.png",goldenGlass:"/assets/images/golden_glass.png",glassShardLayers:["/assets/images/glass_floor_stage_1.png","/assets/images/glass_floor_stage_2.png","/assets/images/glass_floor_stage_3.png","/assets/images/glass_floor_stage_4.png","/assets/images/glass_floor_stage_5.png"]},Zt={get:"/assets/audio/get.wav",hit:"/assets/audio/hit.wav",bip:"/assets/audio/bip.wav"},Qt="/assets/audio/bgm-game.mp3",Jt=.82,Wn="dalnim-sound-enabled",tn={x:552,y:0},vn={x:220,y:1449},en={x:vn.x-tn.x,y:vn.y-tn.y},Gn=Math.hypot(en.x,en.y),Bn={x:en.x/Gn,y:en.y/Gn},Dn={x:Bn.y,y:-Bn.x},$n=200,Vt=0,Un={x:400,y:18},zn=110,ne=.7,te=30,ee=520,ae=560,Kn=[{x:0,y:-40,rotation:.36,scale:1,isGolden:!1},{x:-96,y:30,rotation:-.38,scale:1,isGolden:!1},{x:-44,y:-8,rotation:.2,scale:1,isGolden:!0},{x:28,y:-20,rotation:-.22,scale:1,isGolden:!1},{x:-4,y:42,rotation:.04,scale:1,isGolden:!1}],r=document.querySelector("#app");if(!r)throw new Error("App root was not found.");r.innerHTML=Ot.replace("__GAME_SECONDS__",String(rn));const I=r.querySelector(".game-canvas"),yn=r.querySelector(".stage-wrap"),Zn=r.querySelector("[data-score]"),Qn=r.querySelector("[data-combo]"),Jn=r.querySelector("[data-time]"),Vn=Array.from(r.querySelectorAll("[data-play-hud]")),A=r.querySelector("[data-sound-toggle]"),nt=r.querySelector("[data-sound-toggle-icon]"),X=r.querySelector("[data-nickname-open]"),v=r.querySelector("[data-quick-restart]"),tt=r.querySelector("[data-main-overlay]"),Q=r.querySelector("[data-result-overlay]"),et=r.querySelector("[data-final-score]"),at=r.querySelector("[data-final-correct]"),st=r.querySelector("[data-final-miss]"),ot=r.querySelector("[data-final-max-combo]"),it=r.querySelector("[data-start]"),rt=r.querySelector("[data-show-explanation]"),q=r.querySelector("[data-explanation-overlay]"),ct=r.querySelector("[data-close-explanation]"),O=r.querySelector("[data-nickname-overlay]"),lt=r.querySelector("[data-close-nickname]"),dt=r.querySelector("[data-nickname-form]"),h=r.querySelector("[data-nickname-input]"),N=r.querySelector("[data-nickname-message]"),En=r.querySelector("[data-explanation-prev]"),wn=r.querySelector("[data-explanation-next]"),ut=r.querySelector("[data-explanation-page-label]"),H=Array.from(r.querySelectorAll("[data-explanation-page]")),gt=r.querySelector("[data-main-rankings]"),mt=r.querySelector("[data-restart]"),F=r.querySelector("[data-ranking-form]"),u=r.querySelector("[data-ranking-name]"),x=r.querySelector("[data-ranking-submit]"),b=r.querySelector("[data-ranking-message]"),j=r.querySelector("[data-ranking-result]"),cn=r.querySelector("[data-ranking-percent]"),ln=r.querySelector("[data-ranking-chart]"),pt=r.querySelector("[data-full-rankings]"),y=r.querySelector("[data-rankings-overlay]"),ft=r.querySelector("[data-close-rankings]"),W=r.querySelector("[data-full-ranking-list]");if(!I||!yn||!Zn||!Qn||!Jn||Vn.length===0||!A||!nt||!X||!v||!tt||!Q||!et||!at||!st||!ot||!it||!rt||!q||!ct||!O||!lt||!dt||!h||!N||!En||!wn||!ut||H.length===0||!gt||!mt||!F||!u||!x||!b||!j||!cn||!ln||!pt||!y||!ft||!W)throw new Error("Game UI was not created correctly.");const i=I.getContext("2d");if(!i)throw new Error("Canvas 2D context is not available.");const a={screen:"main",score:0,combo:0,correctCount:0,missCount:0,maxCombo:0,timeLeft:rn,items:[],feedback:null,punch:null,countdownStartedAt:0,lastCountdownBeep:0,startedAt:0,lastFrameAt:performance.now(),nextItemId:1};let f,An=!1,k=re();const an=ie();let T=null,$=null;const ht={get:null,hit:null,bip:null};let _n=0,U=null,z=[],w=0,bt=0,vt=Number.POSITIVE_INFINITY,M=1,P=[Number.NEGATIVE_INFINITY],R=0,K=[],yt={width:1,height:1},l=null;function se(){return Promise.all([C(L.background),C(L.catPunch),C(L.normalFish),C(L.goldenFish),C(L.normalGlass),C(L.goldenGlass),Promise.all(L.glassShardLayers.map(C))]).then(([n,t,e,o,s,c,d])=>({background:n,catPunch:t,glassShardLayers:d,itemSprites:{fish:{normal:e,golden:o},glass:{normal:s,golden:c}}}))}function C(n){return new Promise((t,e)=>{const o=new Image;o.onload=()=>t(o),o.onerror=()=>e(new Error(`Failed to load ${n}`)),o.src=n})}function Ln(){if(T)return T;const n=window.AudioContext??window.webkitAudioContext;return n?(T=new n,T):null}function oe(){if($)return $;const n=Ln();return n?($=Promise.all(Object.entries(Zt).map(async([t,e])=>{try{const s=await(await fetch(e)).arrayBuffer();ht[t]=await n.decodeAudioData(s)}catch(o){console.warn(o instanceof Error?o.message:`Failed to load sound ${e}`)}})).then(()=>{}),$):($=Promise.resolve(),$)}function ie(){const n=new Audio(Qt);return n.loop=!0,n.preload="auto",n.volume=.15,n.muted=!k,n}function sn(n){if(!k)return;Cn();const t=Ln(),e=ht[n];if(!t||!e)return;const o=t.createBufferSource(),s=t.createGain();o.buffer=e,s.gain.value=Jt,o.connect(s),s.connect(t.destination),o.start()}function Cn(){if(!k)return;const n=Ln();n&&(n.state==="suspended"&&n.resume().catch(()=>{}),oe())}function J(){k&&(Cn(),an.paused&&an.play().catch(()=>{}))}function re(){try{return localStorage.getItem(Wn)!=="off"}catch{return!0}}function ce(n){try{localStorage.setItem(Wn,n?"on":"off")}catch{}}function le(n,t=!0){k=n,an.muted=!n,n?(Cn(),J()):(an.pause(),T==null||T.suspend().catch(()=>{})),t&&ce(n),kt()}function kt(){A.setAttribute("aria-pressed",String(k)),A.setAttribute("aria-label",k?"소리 끄기":"소리 켜기"),nt.src=k?"/assets/images/yes_sound.svg":"/assets/images/no_sound.svg"}function Mn(n=0){w=Math.max(0,Math.min(H.length-1,n)),q.hidden=!1,xt()}function dn(){q.hidden=!0}function de(){const n=on();O.hidden=!1,h.value=n,N.textContent=n?"현재 닉네임을 바꿀 수 있어요.":"알파벳 3글자만 사용할 수 있어요.",N.classList.remove("is-error"),h.focus({preventScroll:!0}),h.select()}function un(){O.hidden=!0}function Rn(){const n=on();X.setAttribute("aria-label",n?`닉네임 변경: ${n}`:"닉네임 설정")}function xt(){H.forEach((n,t)=>{n.hidden=t!==w}),En.disabled=w===0,wn.textContent=w===H.length-1?"닫기":"다음",ut.textContent=`${w+1} / ${H.length}`}function St(n=$t){const t=Math.random(),e=t<.5?"fish":"glass",o=t<.05||t>=.5&&t<.55,s={id:a.nextItemId,type:e,isGolden:o,progress:n};return a.nextItemId+=1,s}function Et(){for(;ue()<Sn;)a.items.push(St())}function ue(){return a.items.filter(n=>!n.removing).length}function gn(){const n=performance.now();a.screen="countdown",a.score=0,a.combo=0,a.correctCount=0,a.missCount=0,a.maxCombo=0,a.timeLeft=rn,a.items=[],a.feedback=null,a.punch=null,a.countdownStartedAt=n,a.lastCountdownBeep=3,a.startedAt=0,a.lastFrameAt=n,a.nextItemId=1,M=1,P=[Number.NEGATIVE_INFINITY],R=0,K=[],vt=n+5e3,U=null,z=[],dn(),un(),xe(),_t(),J(),sn("bip");for(let t=0;t<Sn;t+=1)a.items.push(St(t+1));mn(),G()}function ge(n){a.screen="playing",a.startedAt=n,a.lastFrameAt=n,mn(),G()}function me(){a.screen="finished",a.timeLeft=0,a.feedback=null,a.punch=null,bt=performance.now()+Kt,et.textContent=String(a.score),at.textContent=String(a.correctCount),st.textContent=String(a.missCount),ot.textContent=String(a.maxCombo),Se(),mn(),G()}function mn(){tt.hidden=a.screen!=="main",Q.hidden=a.screen!=="finished",X.hidden=a.screen!=="main",A.hidden=a.screen==="finished",A.disabled=a.screen==="finished",pe(),wt(),Rn()}function pe(){const n=a.screen==="countdown"||a.screen==="playing";for(const t of Vn)t.hidden=!n}function wt(){const n=performance.now()<vt,e=(a.screen==="countdown"||a.screen==="playing")&&!n,o=!e,s=!e,c=n?"게임 시작 5초 후 재시작 가능":"빠른 재시작";(l==null?void 0:l.quickRestartHidden)!==o&&(v.hidden=o),(l==null?void 0:l.quickRestartDisabled)!==s&&(v.disabled=s),(l==null?void 0:l.quickRestartLabel)!==c&&v.setAttribute("aria-label",c),l={score:(l==null?void 0:l.score)??"",combo:(l==null?void 0:l.combo)??"",time:(l==null?void 0:l.time)??"",quickRestartHidden:o,quickRestartDisabled:s,quickRestartLabel:c}}function In(n){performance.now()>=bt||(n.preventDefault(),n.stopPropagation(),n.stopImmediatePropagation())}function fe(){if(!(!a.punch&&!a.items.some(n=>n.removing))){a.punch=null,a.items=a.items.filter(n=>!n.removing);for(let n=0;n<a.items.length;n+=1)a.items[n].progress=n+1;Et()}}function kn(n){if(a.screen!=="playing")return;const t=a.items.find(s=>!s.removing);if(!t)return;const e=t.type==="glass"?"left":"right",o=performance.now();if(n===e){fe();const s=a.items.find(c=>!c.removing);if(!s)return;sn("get"),a.combo+=1,a.correctCount+=1,a.maxCombo=Math.max(a.maxCombo,a.combo),a.score+=he(s),a.punch={direction:n,startedAt:o,itemProgress:s.progress},s.removing={direction:n,startedAt:o}}else sn("hit"),a.combo=0,a.missCount+=1,a.score=Math.max(0,a.score+(t.isGolden?Wt:Yt)),a.feedback={startedAt:o};G()}function he(n){const t=n.isGolden?Xt:jt,e=a.combo%zt===0?1:0;return t+e}function be(n){const t=Math.min((n-a.lastFrameAt)/1e3,.05);if(a.lastFrameAt=n,a.screen==="playing"){const e=(n-a.startedAt)/1e3;a.timeLeft=Math.max(0,rn-e);let o=0;for(const s of a.items){if(s.removing)continue;const c=o+1;s.progress+=(c-s.progress)*Math.min(1,t*10),o+=1}a.items=a.items.filter(s=>s.removing?n-s.removing.startedAt<Nt(s):!0),Et(),a.feedback&&n-a.feedback.startedAt>520&&(a.feedback=null),a.punch&&n-a.punch.startedAt>Yn&&(a.punch=null),a.timeLeft<=0&&me()}else if(a.screen==="countdown"){const e=n-a.countdownStartedAt,o=At(e);e<Fn&&o!==a.lastCountdownBeep&&(a.lastCountdownBeep=o,sn("bip")),e>=Fn&&ge(n)}G()}function G(){const n=String(a.score),t=String(a.combo),e=String(Math.ceil(a.timeLeft));(l==null?void 0:l.score)!==n&&(Zn.textContent=n),(l==null?void 0:l.combo)!==t&&(Qn.textContent=t),(l==null?void 0:l.time)!==e&&(Jn.textContent=e),wt(),l={score:n,combo:t,time:e,quickRestartHidden:(l==null?void 0:l.quickRestartHidden)??v.hidden,quickRestartDisabled:(l==null?void 0:l.quickRestartDisabled)??v.disabled,quickRestartLabel:(l==null?void 0:l.quickRestartLabel)??v.getAttribute("aria-label")??""}}function ve(n){const t=Math.max(0,Math.floor(Number(n)||0));return a.score=t,G(),An&&Tn(),a.score}function ye(){window.dalnimGame={getScore:()=>a.score,setScore:ve}}function At(n){return Math.max(1,3-Math.floor(n/nn))}async function _t(){U=await Ft()}async function ke(){if(U)return U;if(await _t(),!U)throw new Error("랭킹 서버와 연결하지 못했어요. 다시 시도해 주세요.");return U}function xe(){F.hidden=!1,j.hidden=!0,u.value=on(),u.disabled=!1,x.disabled=!1,x.textContent="저장",b.textContent="알파벳 3글자만 사용할 수 있어요.",b.classList.remove("is-error"),cn.textContent="",ln.innerHTML="",W.innerHTML="",y.hidden=!0}function Se(){const n=on();if(n){F.hidden=!0,j.hidden=!1,cn.textContent=`${n} 이름으로 랭킹을 저장하고 있어요.`,ln.innerHTML="",Lt(n,!0);return}F.hidden=!1,j.hidden=!0,u.value="",u.disabled=!1,x.disabled=!1,x.textContent="저장",b.textContent="이름을 저장하면 온라인 랭킹에 기록돼요.",b.classList.remove("is-error"),u.focus({preventScroll:!0})}async function Ee(n){const t=await ke();return Gt(t,n,a.score)}async function Lt(n,t){try{const e=await Ee(n);t&&jn(n),we(e)}catch(e){F.hidden=!1,j.hidden=!0,u.value=n,u.disabled=!1,x.disabled=!1,x.textContent="저장",b.textContent=e instanceof Error?e.message:"랭킹을 저장하지 못했어요.",b.classList.add("is-error")}}function we(n){z=n.rankings,F.hidden=!0,j.hidden=!1,Ae(n.summary)}function Ae(n){const t=n.total.toLocaleString("ko-KR"),e=n.percentile?n.percentile.toFixed(1):"-";cn.textContent=`전체 ${t}명중, 상위 ${e}%`,_e(n)}function _e(n){const t=Math.max(1,...n.histogram.map(d=>d.count)),e=n.markerPercent??0,o=n.histogram.map((d,p)=>{const g=n.histogram.length<=1?50:6+p/(n.histogram.length-1)*88,m=88-d.count/t*72;return{x:g,y:m,bucket:d}}),s=Le(o),c=6+Math.min(100,Math.max(0,e))/100*88;ln.innerHTML=`
    <svg class="chart-graph" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline class="chart-grid-line" points="6,16 94,16"></polyline>
      <polyline class="chart-grid-line" points="6,52 94,52"></polyline>
      <polyline class="chart-grid-line" points="6,88 94,88"></polyline>
      <path class="chart-line-shadow" d="${s}"></path>
      <path class="chart-line" d="${s}"></path>
      <line class="score-marker-line" x1="${c}" y1="12" x2="${c}" y2="90"></line>
    </svg>
  `}function Le(n){if(n.length===0)return"";if(n.length===1){const e=n[0];return`M ${e.x.toFixed(2)} ${e.y.toFixed(2)}`}const t=[`M ${n[0].x.toFixed(2)} ${n[0].y.toFixed(2)}`];for(let e=0;e<n.length-1;e+=1){const o=n[e],s=n[e+1],c=n[e-1]??o,d=n[e+2]??s,p=.18,g={x:o.x+(s.x-c.x)*p,y:o.y+(s.y-c.y)*p},m={x:s.x-(d.x-o.x)*p,y:s.y-(d.y-o.y)*p};t.push(`C ${g.x.toFixed(2)} ${g.y.toFixed(2)}, ${m.x.toFixed(2)} ${m.y.toFixed(2)}, ${s.x.toFixed(2)} ${s.y.toFixed(2)}`)}return t.join(" ")}function bn(n,t,e){if(t.length===0){n.innerHTML=`<li class="ranking-empty">${e}</li>`;return}n.innerHTML=t.map(o=>`
        <li class="ranking-row">
          <span class="ranking-rank">${o.rank}</span>
          <span class="ranking-name">${Ce(o.name)}</span>
          <span class="ranking-score">${o.score}점</span>
        </li>
      `).join("")}async function Ct(){y.hidden=!1,bn(W,z,"랭킹을 불러오는 중이에요.");try{z=await Bt(),bn(W,z,"아직 랭킹이 없어요.")}catch{bn(W,[],"랭킹을 불러오지 못했어요.")}}function Ce(n){return n.replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}function Mt(){const n=I.getBoundingClientRect(),t=Math.min(window.devicePixelRatio||1,2),e=Math.max(1,n.width),o=Math.max(1,n.height),s=Math.max(1,Math.floor(e*t)),c=Math.max(1,Math.floor(o*t));(I.width!==s||I.height!==c)&&(I.width=s,I.height=c),i.setTransform(t,0,0,t,0,0),yt={width:e,height:o,dpr:t}}function Me(){Mt(),An&&Tn()}function Re(n,t){const e=Math.max(n/f.background.width,t/f.background.height),o=f.background.width*e,s=f.background.height*e;return{drawX:(n-o)/2,drawY:(t-s)/2,drawWidth:o,drawHeight:s,scale:e}}function Pn(n,t,e){return{x:e.drawX+n*e.scale,y:e.drawY+t*e.scale}}function Nn(n){const e=900-Math.max(-.15,Math.min(1.7,n))*860,o=e/f.background.height;return{x:tn.x+(vn.x-tn.x)*o+Dn.x*$n,y:e+Dn.y*$n}}function Tn(){const{width:n,height:t}=yt,e=Re(n,t);i.clearRect(0,0,n,t),Te(e),qe(e),Ne(e),a.punch&&De(e,a.punch,t),a.feedback&&$e(a.feedback,n,t),a.screen==="countdown"&&Ie(n,t),a.screen==="main"&&Pe(e)}function Ie(n,t){const e=performance.now()-a.countdownStartedAt,o=At(e),s=e%nn/nn,c=1+(1-V(s))*.42;i.save(),i.fillStyle="rgba(24, 14, 8, 0.28)",i.fillRect(0,0,n,t),i.translate(n/2,t/2),i.scale(c,c),i.font=`1000 ${110*Math.min(1.2,Math.max(.78,n/420))}px ${Dt}`,i.textAlign="center",i.textBaseline="middle",i.lineWidth=9,i.strokeStyle="rgba(86, 45, 12, 0.78)",i.fillStyle="#fff0a8",i.strokeText(String(o),0,0),i.fillText(String(o),0,0),i.restore()}function Pe(n){const t=[{id:-1,type:"glass",isGolden:!1,progress:1},{id:-2,type:"fish",isGolden:!1,progress:2},{id:-3,type:"glass",isGolden:!0,progress:3}];for(const e of t)Pt(e,n,performance.now())}function Ne(n){const t=performance.now();for(let e=a.items.length-1;e>=0;e-=1)Pt(a.items[e],n,t)}function Te(n){const t=performance.now(),e=Ge(t);for(let o=0;o<e;o+=1){const s=f.glassShardLayers[o],c=Math.min(1,Math.max(0,(t-K[o])/ae));i.save(),i.globalAlpha=V(c),i.drawImage(s,n.drawX,n.drawY,n.drawWidth,n.drawHeight),i.restore()}}function qe(n){const t=Nn(Vt),e=Pn(t.x,t.y,n),o=It(n),s=e.x+Un.x*n.scale,c=e.y+Un.y*n.scale,d=performance.now(),p=Oe(d);for(let g=0;g<p;g+=1){const m=Kn[g],B=Math.min(1,Math.max(0,(d-P[g])/ee)),S=V(B),_=zn*o*m.scale*(.72+S*.28),E=_,Y=m.isGolden?f.itemSprites.fish.golden:f.itemSprites.fish.normal;i.save(),i.globalAlpha=S,i.translate(s+m.x*n.scale,c+m.y*n.scale),i.rotate(m.rotation),i.drawImage(Y,-_/2,-E/2,_,E),i.restore()}}function Oe(n){const t=Fe();if(t<M&&(M=t,P=P.slice(0,t)),t>M){for(let e=M;e<t;e+=1)P[e]=n;M=t}return P.length===0&&(P[0]=Number.NEGATIVE_INFINITY),M}function Fe(){const n=Rt();return Math.min(Kn.length,1+Math.floor(n/2))}function Ge(n){const t=Be();if(t<R&&(R=t,K=K.slice(0,t)),t>R){for(let e=R;e<t;e+=1)K[e]=n;R=t}return R}function Be(){const n=Rt(),t=Math.ceil(n/2);return Math.min(f.glassShardLayers.length,t)}function Rt(){return Math.floor(a.score/te)}function It(n){return Math.max(1.12,Math.min(1.62,n.scale*1.38))}function Pt(n,t,e){let o=n.progress,s=1,c=0,d=0,p=n.type==="fish"?-.18:0,g=0;if(n.removing){const qt=Nt(n),D=Math.min(1,(e-n.removing.startedAt)/qt),On=n.removing.direction==="left"?-1:1;g=D,c=On*D*(n.type==="fish"?240:150),d=n.removing.direction==="left"?D*76:-D*28,p+=On*D*.9,s=1-D}const m=Nn((o-1)/Xn),B=Pn(m.x,m.y,t),S=Math.max(1.44,Math.min(2.16,t.scale*1.84)),_=f.itemSprites[n.type][n.isGolden?"golden":"normal"],E=(n.type==="fish"?128:82)*S,Y=zn*It(t)*ne,pn=n.removing&&n.type==="fish"?Math.max(0,(g-.5)/.5):0,fn=n.removing&&n.type==="fish"?1-V(pn)*(1-Y/E):1,hn=E*fn,qn=hn;i.save(),i.globalAlpha=s,i.translate(B.x+c*S,B.y+d*S),i.rotate(p),i.drawImage(_,-hn/2,-qn/2,hn,qn),i.restore()}function Nt(n){return n.type==="fish"?Ht:Ut}function De(n,t,e){const o=performance.now()-t.startedAt,s=Math.min(1,o/Yn),c=Nn((t.itemProgress-1)/Xn),d=Pn(c.x,c.y,n),p=t.direction==="left"?-1:1,g=300*n.scale,m=g*(f.catPunch.height/f.catPunch.width),B=V(s),S=d.x,_=e+44*n.scale,E=p*-.52,Y=p*1.92,pn=E+(Y-E)*B,fn=Math.min(1,s*8,(1-s)*8);i.save(),i.globalAlpha=Math.max(0,fn),i.translate(S,_),i.rotate(pn),t.direction==="left"&&i.scale(-1,1),i.drawImage(f.catPunch,-g*.52,-m*.96,g,m),i.restore()}function $e(n,t,e){const o=performance.now()-n.startedAt,s=Math.min(1,o/520);i.save(),i.globalAlpha=Math.max(0,.34*(1-s)),i.fillStyle="#ff3d2f",i.fillRect(0,0,t,e),i.restore()}function V(n){return 1-(1-n)**3}function Tt(n){be(n),Tn(),_n=requestAnimationFrame(Tt)}it.addEventListener("click",gn);rt.addEventListener("click",()=>{Mn()});ct.addEventListener("click",dn);En.addEventListener("click",()=>{Mn(w-1)});wn.addEventListener("click",()=>{if(w===H.length-1){dn();return}Mn(w+1)});q.addEventListener("pointerdown",n=>{n.target===q&&dn()});A.addEventListener("pointerdown",n=>{n.stopPropagation()});A.addEventListener("click",n=>{n.stopPropagation(),le(!k)});X.addEventListener("pointerdown",n=>{n.stopPropagation()});X.addEventListener("click",n=>{n.stopPropagation(),de()});lt.addEventListener("click",un);O.addEventListener("pointerdown",n=>{n.target===O&&un()});v.addEventListener("pointerdown",n=>{n.stopPropagation()});v.addEventListener("click",n=>{n.stopPropagation(),!v.disabled&&gn()});gt.addEventListener("click",()=>{Ct()});mt.addEventListener("click",gn);Q.addEventListener("pointerdown",In,{capture:!0});Q.addEventListener("pointerup",In,{capture:!0});Q.addEventListener("click",In,{capture:!0});u.addEventListener("input",()=>{const n=Z(u.value);u.value!==n&&(u.value=n)});h.addEventListener("input",()=>{const n=Z(h.value);h.value!==n&&(h.value=n)});dt.addEventListener("submit",n=>{n.preventDefault();const t=Z(h.value);if(h.value=t,!xn(t)){N.textContent="SEX를 제외한 알파벳 3글자만 가능해요.",N.classList.add("is-error");return}jn(t),u.value=t,N.textContent=`${t} 닉네임으로 저장했어요.`,N.classList.remove("is-error"),Rn(),un()});F.addEventListener("submit",n=>{n.preventDefault();const t=Z(u.value);if(u.value=t,!xn(t)){b.textContent="닉네임은 SEX를 제외한 알파벳 3글자만 가능해요.",b.classList.add("is-error");return}x.disabled=!0,u.disabled=!0,x.textContent="저장 중",b.textContent="랭킹을 저장하고 있어요.",b.classList.remove("is-error"),Lt(t,!0)});pt.addEventListener("click",()=>{Ct()});ft.addEventListener("click",()=>{y.hidden=!0});y.addEventListener("pointerdown",n=>{n.target===y&&(y.hidden=!0)});window.addEventListener("pointerdown",J,{once:!0});window.addEventListener("keydown",J,{once:!0});yn.addEventListener("pointerdown",n=>{if(a.screen!=="playing")return;n.preventDefault();const t=yn.getBoundingClientRect(),e=n.clientX-t.left<t.width/2?"left":"right";kn(e)});window.addEventListener("keydown",n=>{const t=n.target;if(!(t instanceof HTMLInputElement||t instanceof HTMLTextAreaElement||t instanceof HTMLSelectElement||t instanceof HTMLElement&&t.isContentEditable)){if((n.key==="a"||n.key==="A"||n.key==="ArrowLeft")&&(n.preventDefault(),kn("left")),(n.key==="d"||n.key==="D"||n.key==="ArrowRight")&&(n.preventDefault(),kn("right")),(n.key==="Enter"||n.key===" ")&&a.screen!=="playing"){if(!q.hidden||!O.hidden||!y.hidden||document.activeElement===h||document.activeElement===X||document.activeElement===u||document.activeElement===A||document.activeElement===v)return;n.preventDefault(),gn()}n.key==="Escape"&&(q.hidden=!0,O.hidden=!0,y.hidden=!0)}});window.addEventListener("resize",Me);mn();G();kt();Rn();xt();ye();se().then(n=>{f=n,An=!0,Mt(),J(),_n=requestAnimationFrame(Tt)}).catch(n=>{console.error(n instanceof Error?n.message:"이미지를 불러오지 못했어요.")});window.addEventListener("pagehide",()=>{cancelAnimationFrame(_n)});

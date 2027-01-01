{
  const hd = document.querySelector('.hd'), home = document.body.classList.contains('home');
  const onScroll = () => hd.classList.toggle('solid', !home || scrollY > innerHeight * 0.8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const btn = document.querySelector('.mbtn'), menu = document.getElementById('menu');
  btn.addEventListener('click', () => {
    const open = menu.hidden; menu.hidden = !open;
    btn.setAttribute('aria-expanded', open); btn.textContent = open ? '닫기' : '메뉴';
    document.body.classList.toggle('menu-open', open); document.body.style.overflow = open ? 'hidden' : '';
  });

  const hero = document.querySelector('.hero');
  if (hero) {
    const fs = [...hero.querySelectorAll('.hero-f')], bs = [...hero.querySelectorAll('.hero-n button')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, DUR = 5000;
    let cur = 0, t = null, left = DUR, started = 0;
    hero.style.setProperty('--dur', DUR / 1000 + 's');
    const show = i => {
      cur = (i + fs.length) % fs.length;
      fs.forEach((f, k) => f.classList.toggle('on', k === cur));
      requestAnimationFrame(() => fs.forEach((f, k) => f.classList.toggle('z', k === cur)));
      bs.forEach((b, k) => { b.classList.remove('on'); if (k === cur) { void b.offsetWidth; b.classList.add('on'); } });
      const nx = fs[(cur + 1) % fs.length].querySelector('img'); nx.loading = 'eager';
      left = DUR; run();
    };
    const run = () => { clearTimeout(t); if (still || fs.length < 2) return; started = Date.now(); t = setTimeout(() => show(cur + 1), left); };
    bs.forEach((b, k) => b.addEventListener('click', () => show(k)));
    const pause = () => { clearTimeout(t); left -= Date.now() - started; hero.classList.add('paused'); };
    const resume = () => { hero.classList.remove('paused'); run(); };
    document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume());
    let went = false;
    const go = () => { if (went) return; went = true; requestAnimationFrame(() => { document.documentElement.classList.add('ready'); show(0); setTimeout(() => document.documentElement.classList.add('settled'), 2000); }); };
    const first = fs[0] && fs[0].querySelector('img');
    if (!first || first.complete) go(); else { first.addEventListener('load', go, { once: true }); setTimeout(go, 1500); }
  } else document.documentElement.classList.add('ready');

  const still2 = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(pointer: coarse)').matches;
  if (hero && !still2 && !touch) {
    let tk = false;
    const par = () => { tk = false; const p = Math.min(Math.max(scrollY / hero.offsetHeight, 0), 1); hero.style.setProperty('--p', p.toFixed(3)); };
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(par); } }, { passive: true }); par();
  }
  if ('IntersectionObserver' in window && !still2) {
    const groups = ['.stm-t p', '.sec p', '.sec .more', '.scn-b', '.cats-g', '.scn-s', '.band span', '.wk-g', '.inf-p > div', '.pj-n', '.pj-t'];
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const t = e.target; t.classList.add('in'); io.unobserve(t); setTimeout(() => t.classList.add('done'), 2600); } }), { rootMargin: '0px 0px -8% 0px' });
    // 맨 위에서 열 때 첫 화면에 보이는 것은 그대로 두고, 새로고침으로 중간 위치에서 열릴 때는 보이는 부분도 다시 떠오르게 합니다
    const skip = el => { const r = el.getBoundingClientRect(); return r.bottom < 0 || (r.top < innerHeight * .92 && scrollY < 40); };
    const mark = (el, d) => { if (skip(el)) return; el.classList.add('rv'); if (d) el.style.setProperty('--d', d + 's'); el.getBoundingClientRect(); io.observe(el); };
    const markH = (el, d) => { if (skip(el)) return; el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map((h, k) => '<span class="ln" style="--k:' + k + '"><i>' + h + '</i></span>').join(''); el.classList.add('rv-h'); if (d) el.style.setProperty('--d', d + 's'); el.getBoundingClientRect(); io.observe(el); };
    document.querySelectorAll('.stm h2, .sec h2').forEach(el => markH(el, 0));
    document.querySelectorAll('.stm-f li').forEach((el, k) => mark(el, .2 + k * .12));
    document.querySelectorAll('.cats-g .cat').forEach((el, k) => mark(el, k * .18));
    document.querySelectorAll('.scn-i:not([data-clone])').forEach((el, k) => mark(el, Math.min(k, 3) * .15));
    groups.forEach(g => document.querySelectorAll(g).forEach(el => { if (!el.querySelector('.cat, .scn-i')) mark(el, .25); }));
    // 사진이 스크롤보다 천천히 움직이는 효과
    const pxs = [...document.querySelectorAll('.cat, .band')];
    if (pxs.length && !touch) {
      pxs.forEach(el => el.classList.add('px'));
      // 목표 위치를 향해 조금씩 따라가도록 해서 스크롤이 끊겨도 사진은 부드럽게 움직입니다
      const cur = pxs.map(() => null); let running = false;
      const target = el => { const vh = innerHeight, r = el.getBoundingClientRect(); const c = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2); return -Math.max(-1.2, Math.min(1.2, c)) * (el.classList.contains('band') ? 7 : 4); };
      const step = () => { let moving = false; pxs.forEach((el, k) => { const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; const t = target(el); if (cur[k] === null) cur[k] = t; const d = t - cur[k]; if (Math.abs(d) > .01) { cur[k] += d * .09; moving = true; } else cur[k] = t; el.style.setProperty('--py', cur[k].toFixed(3) + '%'); }); if (moving) requestAnimationFrame(step); else running = false; };
      const kick = () => { if (!running) { running = true; requestAnimationFrame(step); } };
      addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); kick();
    }
  }

  const s = document.querySelector('.scn-s');
  if (s) {
    const step = () => s.querySelector('.scn-i').offsetWidth + 14;
    // 부드럽게 미끄러지다 멈추는 이동 (끝으로 갈수록 천천히)
    let anim = 0;
    // v0: 손을 놓을 때의 속도(px/ms). 그 속도에서 이어서 시작해 끝에서 멈추는 곡선이라 놓는 순간 튀지 않음
    const glide = (to, v0) => {
      cancelAnimationFrame(anim);
      const max = s.scrollWidth - s.clientWidth;
      to = Math.max(0, Math.min(max, to));
      const from = s.scrollLeft, d = to - from, t0 = performance.now();
      if (Math.abs(d) < 1) { s.classList.remove('drag'); return; }
      let dur = Math.min(1000, Math.max(650, Math.abs(d) * 1.2));
      if (v0 && v0 * Math.sign(d) > 0) dur = Math.max(420, Math.min(dur, 3 * Math.abs(d) / Math.abs(v0)));
      const m = v0 == null ? 1.6 : Math.max(0, Math.min(3, (v0 * Math.sign(d)) * dur / Math.abs(d)));
      const h = t => m * t + (3 - 2 * m) * t * t + (m - 2) * t * t * t;
      s.classList.add('drag');
      const tick = now => {
        const t = Math.min(1, (now - t0) / dur);
        s.scrollLeft = from + d * h(t);
        if (t < 1) anim = requestAnimationFrame(tick); else { s.classList.remove('drag'); wrap(); }
      };
      anim = requestAnimationFrame(tick);
    };
    const snapTo = x => { const w = step(); return Math.round(x / w) * w; };
    // 끝없이 이어지게: 같은 목록을 여러 번 깔고, 멈췄을 때 가운데 묶음의 같은 자리로 몰래 옮깁니다.
    // 쉬지 않고 계속 넘겨도 끝에 닿지 않도록 앞뒤로 다섯 묶음씩 둡니다
    const loopN = s.querySelectorAll('.scn-i:not([data-clone])').length;
    const setW = () => loopN * step();
    const MID = 5;
    if (loopN && s.querySelector('[data-clone]')) {
      const set = [...s.querySelectorAll('[data-clone]')].slice(0, loopN);
      const more = () => { const f = document.createDocumentFragment(); for (let m = 1; m < MID; m++) set.forEach(a => f.append(a.cloneNode(true))); return f; };
      s.prepend(more()); s.append(more());
    }
    const wrap = () => { const W = setW(); if (!loopN || !W) return 0; const dx = -Math.round(s.scrollLeft / W - MID) * W; if (dx) s.scrollLeft += dx; return dx; };
    if (loopN && s.querySelector('[data-clone]')) {
      const home = () => { s.style.scrollSnapType = 'none'; s.scrollLeft = setW() * MID; s.style.scrollSnapType = ''; };
      home(); addEventListener('load', home); addEventListener('resize', () => { s.style.scrollSnapType = 'none'; s.scrollLeft = snapTo(s.scrollLeft); s.style.scrollSnapType = ''; wrap(); });
      const out = () => { const W = setW(); return Math.abs(s.scrollLeft / W - MID) > .5; };
      let idle, held = false; const settle = () => { if (!down && !held && !s.classList.contains('drag')) reach(0);
        if (!down && !held && !s.classList.contains('drag') && out()) { s.style.scrollSnapType = 'none'; wrap(); s.style.scrollSnapType = ''; } };
      s.addEventListener('scroll', () => { clearTimeout(idle); idle = setTimeout(settle, 140); }, { passive: true });
      // 손가락으로 밀 때는 기기의 기본 스크롤을 그대로 씁니다. 보통 세기는 한 장, 세게 밀면 두 장, 아주 세게 밀면 세 장까지 넘어갑니다
      const items = [...s.querySelectorAll('.scn-i')]; let tp = [], from = 0, lv = 0;
      // 멈출 수 있는 자리를 지금 카드와 n장 앞뒤로만 둡니다 (0이면 전부)
      let set = [];
      const reach = n => { if (n === lv) return; lv = n; set.forEach(a => { a.style.scrollSnapAlign = ''; }); set = n ? items.slice(Math.max(0, from - 14), from + 15).filter(a => { const d = Math.abs(items.indexOf(a) - from); return d && d !== n; }) : []; set.forEach(a => { a.style.scrollSnapAlign = 'none'; }); };
      s.addEventListener('touchstart', e => { held = true; cancelAnimationFrame(anim); s.classList.remove('drag'); from = Math.round(s.scrollLeft / step()); lv = -1; reach(1); tp = [[e.timeStamp, e.touches[0].clientX]]; }, { passive: true });
      s.addEventListener('touchmove', e => {
        tp.push([e.timeStamp, e.touches[0].clientX]); while (tp.length > 2 && e.timeStamp - tp[0][0] > 60) tp.shift();
        const v = Math.abs(tp[tp.length - 1][1] - tp[0][1]) / Math.max(24, e.timeStamp - tp[0][0]);
        reach(v > 3.6 ? 3 : v > 1.9 ? 2 : 1);
      }, { passive: true });
      // 앞뒤 사진을 미리 불러와서 넘길 때 멈칫하지 않게 합니다
      let near = false, at = 0;
      const ahead = () => { if (!near) return; const k = Math.round(s.scrollLeft / step()); for (let j = k - 5; j <= k + 5; j++) [j, ((j % loopN) + loopN) % loopN + MID * loopN].forEach(q => { if (items[q]) items[q].querySelector('img').loading = 'eager'; }); };
      s.addEventListener('scroll', () => { clearTimeout(at); at = setTimeout(ahead, 60); }, { passive: true });
      if ('IntersectionObserver' in window) new IntersectionObserver((es, ob) => { if (es.some(e => e.isIntersecting)) { near = true; ahead(); ob.disconnect(); } }, { rootMargin: '900px 0px' }).observe(s);
      const free = () => { held = false; clearTimeout(idle); idle = setTimeout(settle, 140); };
      s.addEventListener('touchend', free); s.addEventListener('touchcancel', free);
    }
    document.querySelector('.scn .pv').onclick = () => { cancelAnimationFrame(anim); wrap(); glide(snapTo(s.scrollLeft) - step()); };
    document.querySelector('.scn .nv').onclick = () => { cancelAnimationFrame(anim); wrap(); glide(snapTo(s.scrollLeft) + step()); };
    // 마우스로 끌어서 넘기기
    let down = false, moved = false, x0 = 0, l0 = 0, pts = [];
    s.addEventListener('dragstart', e => e.preventDefault());
    s.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      cancelAnimationFrame(anim); s.classList.remove('drag'); wrap();
      down = true; moved = false; x0 = e.clientX; l0 = s.scrollLeft; pts = [[performance.now(), e.clientX]];
    });
    addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 5) { moved = true; s.classList.add('drag'); }
      if (!moved) return;
      const now = performance.now(); pts.push([now, e.clientX]); while (pts.length > 2 && now - pts[0][0] > 100) pts.shift();
      s.scrollLeft = l0 - dx;
    });
    addEventListener('pointerup', () => {
      if (!down) return; down = false;
      if (!moved) return;
      // 손을 놓기 직전 0.1초 동안의 속도로 관성을 계산
      const [ta, xa] = pts[0], [tb, xb] = pts[pts.length - 1];
      const v = performance.now() - tb > 80 ? 0 : (xb - xa) / Math.max(16, tb - ta);
      const w = step(), cur = s.scrollLeft;
      let target = snapTo(cur - v * 320);
      // 살짝만 끌어도 끈 방향으로 한 장은 넘어가게
      const drag = l0 - cur;
      if (target === snapTo(l0) && Math.abs(drag) > w * .12) target = snapTo(l0) + Math.sign(-drag) * w;
      glide(target, -v);
    });
    s.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  }

  // PC에서는 촬영 안내가 한 화면에 다 보이므로 촬영 분야를 눌러도 해당 위치로 내려가지 않게 합니다
  document.querySelectorAll('a.cat').forEach(a => a.addEventListener('click', () => { if (matchMedia('(min-width: 901px)').matches) a.href = a.href.split('#')[0]; }));
  const tabs = [...document.querySelectorAll('.tabs a')];
  const filt = f => { tabs.forEach(t => t.classList.toggle('on', t.dataset.f === f)); document.querySelectorAll('.wk-i').forEach(el => el.hidden = f !== 'all' && el.dataset.c !== f); };
  // 고른 탭을 주소에 남겨 새로고침해도 그대로 두고, 탭을 바꾸거나 새로고침할 때는 부드럽게 떠오르게 합니다
  const rise = el => { if (!el) return; el.classList.remove('wk-in'); void el.offsetWidth; el.classList.add('wk-in'); };
  tabs.forEach(b => b.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (b.classList.contains('on')) return; filt(b.dataset.f); history.replaceState(history.state, '', b.getAttribute('href')); rise(document.querySelector('.wk-g')); }));
  if (tabs.length && location.hash) { const f = location.hash.slice(1); if (tabs.some(t => t.dataset.f === f)) filt(f); }
  if (tabs.length && performance.getEntriesByType('navigation')[0]?.type === 'reload') rise(document.querySelector('.wk'));

  const pics = [...document.querySelectorAll('.pj-g img')];
  if (pics.length) {
    const lb = document.createElement('div'); lb.className = 'lb'; lb.hidden = true;
    lb.innerHTML = '<div class="lb-s"><img alt=""></div><div class="lb-s"><img alt=""></div><div class="lb-s"><img alt=""></div><button class="x" aria-label="닫기">×</button><button class="l" aria-label="이전">‹</button><button class="r" aria-label="다음">›</button>';
    document.body.append(lb);
    // 이전·현재·다음 사진 세 칸을 나란히 두고, 손으로 밀면 칸이 함께 움직입니다
    let sl = [...lb.querySelectorAll('.lb-s')], i = 0;
    const at = k => pics[(k + pics.length) % pics.length].src;
    const put = (dx, mv) => sl.forEach((el, k) => { el.classList.toggle('mv', !!mv && mv !== k); el.style.transform = `translate3d(calc(${(k - 1) * 100}% + ${dx}px),0,0)`; });
    const fill = () => sl.forEach((el, k) => { const im = el.firstChild, u = at(i + k - 1); if (im.src !== u) im.src = u; });
    const show = k => { i = (k + pics.length) % pics.length; put(0); fill(); };
    // 옆 칸으로 넘김: 반대쪽 끝으로 돌아가는 칸은 보이지 않게 바로 옮깁니다
    const turn = d => { i = (i + d + pics.length) % pics.length; if (d > 0) sl.push(sl.shift()); else sl.unshift(sl.pop()); put(0, d > 0 ? 2 : -1); if (d < 0) sl[0].classList.remove('mv'); fill(); };
    let tx = 0, ty = 0, tt = 0, dir = '', dx = 0;
    const vv = window.visualViewport, zoomed = () => vv && vv.scale > 1.02;
    if (vv) vv.addEventListener('resize', () => lb.classList.toggle('zm', zoomed()));
    lb.addEventListener('touchstart', e => { dir = e.touches.length > 1 || zoomed() || pics.length < 2 ? 'no' : ''; if (dir) { put(0, -1); return; } tx = e.touches[0].clientX; ty = e.touches[0].clientY; tt = e.timeStamp; dx = 0; }, { passive: true });
    lb.addEventListener('touchmove', e => {
      if (dir === 'no') return;
      const mx = e.touches[0].clientX - tx, my = e.touches[0].clientY - ty;
      if (!dir) { if (Math.hypot(mx, my) < 8) return; dir = Math.abs(mx) > Math.abs(my) ? 'x' : 'no'; if (dir === 'no') return; }
      dx = mx; put(dx);
    }, { passive: true });
    const up = e => {
      if (dir !== 'x') return; dir = '';
      const fast = Math.abs(dx) / Math.max(1, e.timeStamp - tt) > .3 && Math.abs(dx) > 24;
      if (e.type !== 'touchcancel' && (fast || Math.abs(dx) > innerWidth * .22)) turn(dx < 0 ? 1 : -1); else put(0, -1);
    };
    lb.addEventListener('touchend', up); lb.addEventListener('touchcancel', up);
    const close = () => { lb.hidden = true; document.body.style.overflow = ''; };
    pics.forEach((im, k) => im.addEventListener('click', () => { show(k); lb.hidden = false; document.body.style.overflow = 'hidden'; }));
    lb.querySelector('.x').onclick = close;
    lb.querySelector('.l').onclick = e => { e.stopPropagation(); show(i - 1); };
    lb.querySelector('.r').onclick = e => { e.stopPropagation(); show(i + 1); };
    lb.onclick = e => { if (e.target === lb || e.target.classList.contains('lb-s')) close(); };
    addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  }
}
{
  const f = document.getElementById('qf');
  if (f) {
    const msg = f.querySelector('.qf-msg'), btn = f.querySelector('button');
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const label = {
      idle: '문의 보내기<i>→</i>',
      sending: '<span class="qf-sp" aria-hidden="true"></span>보내는 중',
      sent: '<svg class="qf-ck" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.6l3.2 3.1L13 4.9"/></svg>접수 완료'
    };
    const setBtn = st => { btn.className = st === 'idle' ? '' : 'is-' + st; btn.innerHTML = '<span class="qf-b qf-a">' + label[st] + '</span>'; };
    const say = (t, cls) => { msg.classList.remove('show'); msg.textContent = t; msg.className = 'qf-msg ' + cls; void msg.offsetWidth; msg.classList.add('show'); };
    let busy = false;
    // 스팸 확인: 버리지 않고 점수만 매깁니다. 2점부터 메일 제목에 [스팸 의심]이 붙고, 링크 하나만으로는 붙지 않습니다.
    const t0 = performance.now(); let hand = false;
    ['pointerdown', 'keydown', 'touchstart'].forEach(n => addEventListener(n, e => { if (e.isTrusted) hand = true; }, { capture: true, passive: true }));
    const suspect = d => {
      const v = k => (d[k] || '').trim(), url = /https?:\/\/|www\.|\b[a-z0-9-]+\.(?:com|net|org|io|me|ly|link|site|shop|xyz|top|club|info|ru|cc|kr)\b/i, why = [];
      let n = 0; const add = (p, t) => { n += p; why.push(t); };
      const all = ['이름', '연락처', '희망 날짜', '촬영 장소', '문의 내용'].map(v), text = all.join(' ');
      if (f._honey.value) add(2, '숨은 칸이 채워짐');
      if (!hand) add(2, '사람이 누르거나 입력한 흔적 없음');
      if (performance.now() - t0 < 4000) add(2, '4초 안에 제출');
      if (url.test(v('이름')) || url.test(v('연락처'))) add(2, '이름·연락처 칸에 링크');
      if (url.test(v('희망 날짜'))) add(1, '날짜 칸에 링크');
      if (url.test(v('촬영 장소')) && url.test(v('문의 내용'))) add(1, '장소와 내용 칸에 모두 링크');
      const long = all.slice(2).filter(s => s.length > 9); if (new Set(long).size < long.length) add(2, '여러 칸에 같은 글');
      if (/당첨|카지노|바카라|토토|슬롯|코인 ?투자|무료 ?머니|casino|viagra|jackpot|you(?:'ve| have)? won|crypto/i.test(text)) add(url.test(text) ? 2 : 1, '광고에 자주 쓰는 말');
      return n >= 2 ? why : null;
    };
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (busy) return;
      if (!f.checkValidity()) { say('* 표시된 항목을 모두 채우고 개인정보 수집에 동의해 주세요.', 'err'); f.reportValidity(); return; }
      const to = f.dataset.tu && f.dataset.td ? f.dataset.tu + '\u0040' + f.dataset.td : '';
      if (!to) { say('문의 양식을 연결하는 중입니다. 카카오톡 채널로 문의해 주세요.', 'err'); return; }
      const data = Object.fromEntries(new FormData(f));
      delete data._honey;
      const why = suspect(data);
      data._subject = (why ? '[스팸 의심] ' : '') + '[홈페이지 문의] ' + (data['이름'] || '');
      data._template = 'table';
      data._captcha = 'false';
      data['접수 시각 (한국)'] = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'medium', timeStyle: 'short' });
      if (why) data['스팸 의심 이유'] = why.join(', ');
      const kakao = t => {
        say(t + ' 아래 버튼을 누르시면 작성하신 내용이 복사되고 카카오톡 채널이 열립니다. 대화창에 붙여 넣어 보내 주세요.', 'err');
        const k = document.createElement('a');
        k.className = 'qf-kk'; k.href = f.dataset.kk; k.target = '_blank'; k.rel = 'noopener'; k.textContent = '카카오톡으로 문의하기 →';
        k.addEventListener('click', () => {
          const text = [...f.elements].filter(el => el.name && el.name[0] !== '_' && el.type !== 'checkbox' && el.value.trim())
            .map(el => (el.name === 'email' ? '이메일' : el.name) + ': ' + el.value.trim()).join('\n');
          if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
        });
        msg.append(k);
        msg.style.scrollMarginBottom = '24px'; msg.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
      busy = true; btn.style.minWidth = btn.offsetWidth + 'px'; msg.classList.remove('show');
      setBtn('sending');
      // keepalive: 보내는 중에 페이지를 떠나도 전송은 계속됩니다.
      const sending = fetch('https://formsubmit.co/ajax/' + encodeURIComponent(to), { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
        .then(async r => { const j = await r.json().catch(() => ({})); return r.ok && j.success !== 'false' && j.success !== false; })
        .catch(() => false);
      // 0.5초 안에 실패가 확인되지 않으면 바로 접수 화면을 보여 주고, 나중에 실패하면 내용을 되살리고 카카오톡을 안내합니다.
      const saved = [...f.elements].filter(el => el.name && el.name !== '_honey').map(el => [el, el.type === 'checkbox' ? el.checked : el.value]);
      const fail = () => {
        saved.forEach(([el, v]) => { if (el.type === 'checkbox') el.checked = v; else el.value = v; });
        setBtn('idle'); btn.style.minWidth = ''; busy = false; kakao('전송이 완료되지 않았습니다.');
      };
      const early = await Promise.race([sending, wait(500).then(() => null)]);
      if (early === false) return fail();
      f.classList.add('qf-fade'); await wait(200); f.reset(); f.classList.remove('qf-fade');
      setBtn('sent'); say('문의가 접수되었습니다. 확인 후 연락드리겠습니다.', 'ok');
      const back = setTimeout(() => { setBtn('idle'); btn.style.minWidth = ''; busy = false; }, 3500);
      if (early === null && !(await sending)) { clearTimeout(back); fail(); }
    });
  }
}

/* 맨 위로 버튼 */
(function(){var b=document.querySelector(".totop");if(!b)return;if(!document.querySelector(".fab"))document.body.classList.add("no-fab");
var on=false,tick=false,ft=document.querySelector(".ft"),fb=document.querySelector(".fab"),cta=fb&&document.querySelector(".inf-btn,.band"),chk=function(){tick=false;if(cta)document.body.classList.toggle("cta-in",cta.getBoundingClientRect().top<innerHeight-24);var v=scrollY>innerHeight*1.2;if(v!==on){on=v;b.classList.toggle("show",v)}if(ft){var r=b.getBoundingClientRect();var y=ft.getBoundingClientRect().top;b.classList.toggle("dk",y<r.top+r.height/2);if(fb){var q=fb.getBoundingClientRect();fb.classList.toggle("dk",q.height>0&&y<q.top+q.height/2)}}};
addEventListener("scroll",function(){if(!tick){tick=true;requestAnimationFrame(chk)}},{passive:true});b.addEventListener("transitionend",chk);chk();
var B=function(a,c,t){return 3*a*(1-t)*(1-t)*t+3*c*(1-t)*t*t+t*t*t},E=function(x){var lo=0,hi=1,m=0;for(var i=0;i<20;i++){m=(lo+hi)/2;if(B(.5,.2,m)<x)lo=m;else hi=m}return B(0,1,m)};
b.addEventListener("click",function(){var from=scrollY;if(matchMedia("(prefers-reduced-motion: reduce)").matches){scrollTo(0,0);return}
var dur=Math.min(1100,450+from*.18),t0=0,stop=false,halt=function(){stop=true};["wheel","touchstart","keydown"].forEach(function(e){addEventListener(e,halt,{once:true,passive:true})});
requestAnimationFrame(function f(now){if(stop)return;if(!t0)t0=now;var t=Math.min(1,(now-t0)/dur);scrollTo({top:from*(1-E(t)),behavior:"instant"});if(t<1)requestAnimationFrame(f)});b.blur()})})();

{
  const btn = document.querySelector('.menu'), nav = document.getElementById('nav');
  if (btn && nav) btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  const imgs = [...document.querySelectorAll('.photos img')];
  if (imgs.length) {
    const lb = document.createElement('div');
    lb.className = 'lb'; lb.hidden = true;
    lb.innerHTML = '<img alt=""><button class="x" aria-label="닫기">×</button><button class="l" aria-label="이전 사진">‹</button><button class="r" aria-label="다음 사진">›</button><div class="n"></div>';
    document.body.append(lb);
    const big = lb.querySelector('img'), num = lb.querySelector('.n');
    let i = 0, sx = null;
    const show = k => { i = (k + imgs.length) % imgs.length; big.src = imgs[i].currentSrc || imgs[i].src; big.alt = imgs[i].alt; num.textContent = (i + 1) + ' / ' + imgs.length; };
    const close = () => { lb.hidden = true; document.body.style.overflow = ''; };
    imgs.forEach((im, k) => im.addEventListener('click', () => { show(k); lb.hidden = false; document.body.style.overflow = 'hidden'; }));
    lb.querySelector('.x').addEventListener('click', close);
    lb.querySelector('.l').addEventListener('click', e => { e.stopPropagation(); show(i - 1); });
    lb.querySelector('.r').addEventListener('click', e => { e.stopPropagation(); show(i + 1); });
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(i - 1);
      if (e.key === 'ArrowRight') show(i + 1);
    });
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
    });
  }
}

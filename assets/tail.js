// Core views: the sweep over the behaviour curve. Without this file the figure is complete but still.
{
  const fig = document.getElementById('tail'), button = document.getElementById('pause');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) button.hidden = true; // still figure
  else {
    const $ = s => fig.querySelector(s), risks = [...fig.querySelectorAll('.risk')];
    button.hidden = false;
    const FROM = 30, TO = 440, CUT = 240, INTRO = 2600, SWEEP = 6500, REST = 900;
    const sweep = $('.sweep'), reach = $('#reach rect'), fill = $('.fill');
    let time = 0, last = 0, seen = false, paused = false, first = true;
    fig.querySelectorAll('.dots circle').forEach((d, i) => d.style.animationDelay = 900 + i * 28 + 'ms');
    const frame = now => {
      if (!seen || paused) { last = 0; return; }
      time += last ? Math.min(now - last, 60) : 0;
      last = now;
      const t = time - INTRO;
      if (t >= 0) {
        const n = Math.floor(t / (SWEEP + REST)), k = Math.min(1, t % (SWEEP + REST) / SWEEP);
        const x = FROM + (TO - FROM) * k;
        if (n) first = false;
        sweep.setAttribute('transform', `translate(${x} 0)`);
        sweep.style.opacity = k < 1 ? 1 : 0;
        if (first) reach.setAttribute('width', Math.max(0, x - CUT));
        if (x > CUT) fill.classList.add('seen');
        for (const r of risks) {
          const d = x - r.dataset.x;
          if (d >= 0) r.classList.add('seen');
          r.classList.toggle('on', k < 1 && d >= 0 && d < 34);
        }
      } else sweep.style.opacity = 0;
      requestAnimationFrame(frame);
    };
    const run = () => { if (seen && !paused && !last) requestAnimationFrame(frame); };
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !fig.classList.contains('go')) { fig.classList.add('go'); reach.setAttribute('width', 0); }
      run();
    }, { threshold: .35 }).observe(fig);
    button.onclick = () => { paused = !paused; button.textContent = paused ? 'play' : 'pause'; run(); };
  }
}

function bindInteractions() {
    const cleanup = [];
    const on = (el, event, fn) => { if (!el)
        return; el.addEventListener(event, fn); cleanup.push(() => el.removeEventListener(event, fn)); };
    const get = (id) => document.getElementById(id);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const menu = get('menuToggle'), links = get('navLinks');
    on(menu, 'click', () => { const open = links?.classList.toggle('open') || false; menu?.setAttribute('aria-expanded', String(open)); });
    if (links)
        for (const a of links.querySelectorAll('a'))
            on(a, 'click', () => { links.classList.remove('open'); menu?.setAttribute('aria-expanded', 'false'); });
    const v = get('heroVideo');
    let paused = motion.matches, faded = false, raf = 0, restart = 0, stopped = false;
    const setMotionLabel = (b, state) => { if (!b)
        return; b.setAttribute('aria-pressed', String(state)); b.setAttribute('aria-label', state ? 'Play video' : 'Pause video'); b.title = state ? 'Play video' : 'Pause video'; const path = b.querySelector('path'); if (path)
        path.setAttribute('d', state ? 'm8 5 12 7-12 7z' : 'M9 5v14m6-14v14'); };
    function fade(to, ms = 500) { if (!v)
        return; cancelAnimationFrame(raf); const from = Number(getComputedStyle(v).opacity) || 0; const start = performance.now(); const step = (t) => { if (stopped)
        return; const f = Math.min(1, (t - start) / ms); v.style.opacity = String(from + (to - from) * f); if (f < 1)
        raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); }
    if (v) {
        v.muted = true;
        const button = get('motionToggle');
        setMotionLabel(button, paused);
        function play() { if (paused || stopped || motion.matches)
            return; v.muted = true; v.play().then(() => fade(1)).catch(() => { v.style.opacity = '0'; }); }
        on(v, 'canplay', () => { if (!paused)
            play(); });
        on(v, 'timeupdate', () => { if (!paused && Number.isFinite(v.duration) && v.duration - v.currentTime <= .55 && !faded) {
            faded = true;
            fade(0);
        } });
        on(v, 'ended', () => { v.style.opacity = '0'; if (paused)
            return; clearTimeout(restart); restart = window.setTimeout(() => { if (paused || stopped)
            return; v.currentTime = 0; faded = false; play(); }, 100); });
        on(v, 'error', () => { cancelAnimationFrame(raf); v.style.opacity = '0'; });
        on(button, 'click', () => { paused = !paused; setMotionLabel(button, paused); if (paused) {
            v.pause();
            cancelAnimationFrame(raf);
            clearTimeout(restart);
        }
        else if (!motion.matches) {
            if (v.ended) {
                v.currentTime = 0;
                faded = false;
            }
            play();
        } });
        on(motion, 'change', () => { paused = motion.matches; setMotionLabel(button, paused); if (paused) {
            v.pause();
            cancelAnimationFrame(raf);
            clearTimeout(restart);
            v.style.opacity = '0';
        }
        else
            play(); });
        if (paused) {
            v.autoplay = false;
            v.pause();
        }
        else if (v.readyState >= 2)
            play();
    }
    const auth = document.querySelector('.auth-stage');
    if (auth) {
        const videos = Array.from(auth.querySelectorAll('video'));
        const b = get('authMotion');
        let stopMotion = motion.matches;
        let once = false;
        const active = () => videos.filter(x => getComputedStyle(x).display !== 'none');
        const apply = () => { for (const x of videos) {
            x.muted = true;
            if (stopMotion || !active().includes(x)) {
                x.autoplay = false;
                x.pause();
            }
            else {
                x.play().catch(() => { });
            }
        } setMotionLabel(b, stopMotion); };
        for (const x of videos)
            on(x, 'error', () => { x.style.visibility = 'hidden'; });
        on(b, 'click', () => { stopMotion = !stopMotion; apply(); });
        on(window, 'resize', apply);
        on(motion, 'change', () => { stopMotion = motion.matches; apply(); });
        apply();
        const entrance = () => { if (once || motion.matches)
            return; once = true; auth.classList.add('auth-enter'); const items = [['.auth-brand', 420, 500], ['.auth-inner h1', 470, 620], ['.auth-sub', 570, 560], ['.auth-stage-notice', 720, 520], ['.auth-google', 930, 560], ['.auth-divider', 1060, 440], ['.auth-primary', 1150, 540], ['.auth-bottom', 1260, 500]]; for (const [s, delay, duration] of items) {
            const el = auth.querySelector(s);
            if (el && typeof el.animate === 'function')
                el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { delay, duration, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
        } };
        if (document.fonts)
            Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 650))]).then(() => { if (!stopped)
                requestAnimationFrame(() => requestAnimationFrame(entrance)); });
        else
            entrance();
        on(get('googleBtn'), 'click', () => { const n = get('authNotice'); if (n)
            n.textContent = 'Google authentication is not configured. Use guest mode. No sign-in request or credential collection has occurred.'; });
    }
    const search = get('questionSearch'), filter = get('difficultyFilter');
    if (search && filter) {
        const rows = Array.from(document.querySelectorAll('.question-row'));
        const refresh = () => { let count = 0; const query = search.value.trim().toLowerCase(); for (const row of rows) {
            row.hidden = !(row.dataset.title || '').includes(query) || (filter.value !== 'all' && filter.value !== row.dataset.difficulty);
            if (!row.hidden)
                count++;
        } const label = get('questionCount'); if (label)
            label.textContent = `${count} ${count === 1 ? 'question' : 'questions'}`; };
        on(search, 'input', refresh);
        on(filter, 'change', refresh);
        refresh();
    }
    if (!motion.matches && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => { for (const e of entries) {
            if (e.isIntersecting) {
                const el = e.target;
                if (typeof el.animate === 'function')
                    el.animate([{ opacity: 0, transform: 'translateY(32px)' }, { opacity: 1, transform: 'none' }], { duration: 780, easing: 'cubic-bezier(.16,1,.3,1)' });
                io.unobserve(el);
            }
        } }, { threshold: .12 });
        for (const el of document.querySelectorAll('.reveal'))
            io.observe(el);
        cleanup.push(() => io.disconnect());
    }
    return () => { stopped = true; cancelAnimationFrame(raf); clearTimeout(restart); for (const fn of cleanup)
        fn(); };
}

bindInteractions();

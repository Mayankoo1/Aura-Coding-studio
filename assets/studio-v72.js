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
    const metadata=window.FRONTEND_TOPICS||{}, bank=window.BACKEND_BANK?.questions||[];
    const counts={frontend:Object.keys(metadata).length,SQL:bank.filter(q=>q.language==='SQL').length,Java:bank.filter(q=>q.language==='Java').length};counts.all=counts.frontend+counts.SQL+counts.Java;
    document.querySelectorAll('[data-bank-count]').forEach(el=>el.textContent=counts[el.dataset.bankCount]??'—');
    const search=get('questionSearch'), filter=get('difficultyFilter'), topic=get('libraryTopic');
    if(search&&filter&&topic){const rows=Array.from(document.querySelectorAll('.question-row')),root=get('questionList');const groups=new Map();for(const row of rows){const id=Number(row.getAttribute('href').split('=')[1]),m=metadata[id];if(!m)continue;row.dataset.tags=m.tags.join(' ');row.dataset.topic=m.primaryTopic;const tags=document.createElement('span');tags.className='v72librarytags';tags.textContent=m.tags.join(' · ');row.querySelector('.q-title')?.append(tags);if(!groups.has(m.primaryTopic)){let group=document.createElement('section'),title=document.createElement('h2');group.className='v72librarygroup';title.textContent=m.primaryTopic;group.append(title);root.append(group);groups.set(m.primaryTopic,group)}groups.get(m.primaryTopic).append(row)}for(const tag of [...new Set(Object.values(metadata).flatMap(m=>m.tags))].sort())topic.add(new Option(tag,tag));const refresh=()=>{let count=0;const query=search.value.trim().toLowerCase();for(const row of rows){const m=metadata[Number(row.getAttribute('href').split('=')[1])];row.hidden=!((row.dataset.title+' '+row.dataset.tags).toLowerCase().includes(query))||(filter.value!=='all'&&filter.value!==row.dataset.difficulty)||(topic.value!=='all'&&!m?.tags.includes(topic.value));if(!row.hidden)count++}for(const group of groups.values())group.hidden=!Array.from(group.querySelectorAll('.question-row')).some(r=>!r.hidden);get('questionCount').textContent=count+' questions';};on(search,'input',refresh);on(filter,'change',refresh);on(topic,'change',refresh);refresh();}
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

document.addEventListener('DOMContentLoaded', () => {
    // 0. Регистрация Service Worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js');
    }

    // 1. Плавное появление страницы
    document.body.classList.add('loaded');

    // 2. Звёздное небо
    const starsContainer = document.getElementById('stars-container');
    if (starsContainer) {
        for (let i = 0; i < 80; i++) {
            const star = document.createElement('div');
            star.classList.add('star');
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            star.style.animationDelay = Math.random() * 3 + 's';
            star.style.width = star.style.height = (Math.random() * 3 + 1) + 'px';
            starsContainer.appendChild(star);
        }
    }

    // 3. Счётчик косточек (с сохранением в localStorage)
    const boneCountElem = document.getElementById('bone-count');
    const boneResetBtn = document.getElementById('bone-reset');
    let boneCount = parseInt(localStorage.getItem('boneCount')) || 10;
    function updateBoneDisplay() {
        if (boneCountElem) boneCountElem.textContent = boneCount;
        localStorage.setItem('boneCount', boneCount);
    }
    updateBoneDisplay();
    setInterval(() => {
        boneCount++;
        if (boneCount % 50 === 0) playWinSound();
        updateBoneDisplay();
    }, 5000);
    if (boneResetBtn) {
        boneResetBtn.addEventListener('click', () => {
            if (boneCount > 0) playLoseSound();
            boneCount = 0;
            updateBoneDisplay();
        });
    }

    function playWinSound() {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'square';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
            gain.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.15);
            osc.start(ctx.currentTime + i * 0.1);
            osc.stop(ctx.currentTime + i * 0.1 + 0.15);
        });
    }

    function playLoseSound() {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const notes = [392, 330, 262, 196];
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'square';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.15);
            gain.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.15);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.2);
            osc.start(ctx.currentTime + i * 0.15);
            osc.stop(ctx.currentTime + i * 0.15 + 0.2);
        });
    }

    function playNavSound() {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const notes = [660, 880];
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.06);
            gain.gain.setValueAtTime(0.1, ctx.currentTime + i * 0.06);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.06 + 0.08);
            osc.start(ctx.currentTime + i * 0.06);
            osc.stop(ctx.currentTime + i * 0.06 + 0.08);
        });
    }

    // 4. Мобильное меню-бургер
    const burger = document.getElementById('burger');
    const mainNav = document.getElementById('main-nav');
    if (burger && mainNav) {
        burger.addEventListener('click', (e) => {
            e.stopPropagation();
            burger.classList.toggle('active');
            mainNav.classList.toggle('active');
        });
        document.addEventListener('click', (e) => {
            if (!mainNav.contains(e.target) && !burger.contains(e.target)) {
                burger.classList.remove('active');
                mainNav.classList.remove('active');
            }
        });
        mainNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                burger.classList.remove('active');
                mainNav.classList.remove('active');
            });
        });
    }

    // 5. Переключатель темы
    const themeToggle = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.body.classList.add('light');
        if (themeToggle) themeToggle.textContent = '🌙';
    }
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('light');
            const isLight = document.body.classList.contains('light');
            themeToggle.textContent = isLight ? '🌙' : '☀️';
            localStorage.setItem('theme', isLight ? 'light' : 'dark');
        });
    }

    // 6. Авто-обновление последней новости из дневника
    const latestNews = document.getElementById('latest-news');
    if (latestNews && LATEST_NEWS) {
        latestNews.innerHTML = `
            <article class="news-item">
                <h3>${LATEST_NEWS.date} — ${LATEST_NEWS.title}</h3>
                <p>${LATEST_NEWS.text}</p>
                <div class="screenshot pixel-border">
                    ${LATEST_NEWS.video
                        ? `<video controls preload="metadata" playsinline width="100%">
                        <source src="${LATEST_NEWS.video}" type="video/mp4">
                        ${LATEST_NEWS.alt}
                    </video>`
                    : `<img src="${LATEST_NEWS.image}" alt="${LATEST_NEWS.alt}">`
                    }
                </div>
            </article>
        `;
    }

    // 7. Плавный переход между страницами (для всех внутренних ссылок)
    const internalLinks = document.querySelectorAll('a.nav-link');
    internalLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (!href || href.startsWith('http') || href.startsWith('#')) return;
            e.preventDefault();
            playNavSound();
            document.body.style.opacity = '0';
            document.body.style.transition = 'opacity 0.3s ease-out';
            setTimeout(() => {
                window.location.href = href;
            }, 300);
        });
    });
});
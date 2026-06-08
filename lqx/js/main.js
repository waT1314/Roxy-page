(function() {
            // ============ 鼠标光晕 ============
            const glow = document.getElementById('mouseGlow');
            let glowX = -200,
                glowY = -200,
                glowRAF = null;
            document.addEventListener('mousemove', (e) => {
                glowX = e.clientX;
                glowY = e.clientY;
                if (!glowRAF) {
                    glowRAF = requestAnimationFrame(() => {
                        glow.style.left = glowX + 'px';
                        glow.style.top = glowY + 'px';
                        glowRAF = null;
                    });
                }
            });
            document.addEventListener('touchstart', () => { glow.style.opacity = '0'; }, { once: true });

            // ============ 主题切换 ============
            const themeSwitch = document.getElementById('themeSwitch');
            if (localStorage.getItem('roxy-theme') === 'warm') {
                document.documentElement.setAttribute('data-theme', 'warm');
                themeSwitch.textContent = '🌙';
            }
            themeSwitch.addEventListener('click', () => {
                const isWarm = document.documentElement.getAttribute('data-theme') === 'warm';
                if (isWarm) {
                    document.documentElement.removeAttribute('data-theme');
                    themeSwitch.textContent = '🎨';
                    localStorage.setItem('roxy-theme', 'default');
                } else {
                    document.documentElement.setAttribute('data-theme', 'warm');
                    themeSwitch.textContent = '🌙';
                    localStorage.setItem('roxy-theme', 'warm');
                }
            });

            // ============ 导航栏 ============
            const navbar = document.getElementById('navbar'),
                backToTop = document.getElementById('backToTop');
            window.addEventListener('scroll', () => {
                const y = window.scrollY;
                navbar.classList.toggle('scrolled', y > 60);
                backToTop.classList.toggle('visible', y > 500);
            }, { passive: true });
            backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
            backToTop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' }); } });
            const navToggle = document.getElementById('navToggle'),
                navLinksDom = document.getElementById('navLinks');
            navToggle.addEventListener('click', () => { const o = navLinksDom.classList.toggle('open');
                navToggle.setAttribute('aria-expanded', o); });
            document.querySelectorAll('.nav-links a').forEach(l => l.addEventListener('click', () => { navLinksDom
                    .classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false'); }));
            window.addEventListener('scroll', () => {
                const pos = window.scrollY + 160;
                document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
                const secs = [{ id: '#home', el: document.getElementById('home') }, { id: '#profile-new', el: document
                        .getElementById('profile-new') }, { id: '#timeline-vertical-section', el: document
                        .getElementById('timeline-vertical-section') }, { id: '#magic-orbit-section', el: document
                        .getElementById('magic-orbit-section') }, { id: '#relations', el: document.getElementById(
                        'relations') }, { id: '#fun-facts', el: document.getElementById('fun-facts') }];
                let act = '#home';
                secs.forEach(s => { if (s.el && pos >= s.el.offsetTop) act = s.id; });
                const t = document.querySelector(`.nav-links a[href="${act}"]`);
                if (t) t.classList.add('active');
                if (pos < 350) { const h = document.querySelector('.nav-links a[href="#home"]'); if (h) h.classList
                        .add('active'); }
            }, { passive: true });

            // ============ 属性条 & 滚动揭示 ============
            document.querySelectorAll('.attr-fill[data-width]').forEach(f => new IntersectionObserver((e) => { e.forEach(
                    en => { if (en.isIntersecting) { en.target.style.width = en.target.getAttribute(
                        'data-width'); } }) }, { threshold: 0.4 }).observe(f));
            document.querySelectorAll('.reveal').forEach(el => new IntersectionObserver((e) => { e.forEach(en => { if (en
                        .isIntersecting) { en.target.classList.add('revealed'); } }) }, { threshold: 0.15 }).observe(
                el));

            // ============ 流星 ============
            function spawnStar() { const s = document.createElement('div');
                s.className = 'shooting-star';
                s.style.left = (Math.random() * 80 + 10) + '%';
                s.style.top = (Math.random() * 40) + '%';
                document.body.appendChild(s);
                s.addEventListener('animationend', () => s.remove());
                setTimeout(() => { if (s.parentNode) s.remove(); }, 2000); }
            let starInt = setInterval(() => { if (!document.hidden && Math.random() < 0.3) spawnStar(); }, 4000);
            document.addEventListener('visibilitychange', () => { if (document.hidden) clearInterval(starInt);
                else starInt = setInterval(() => { if (Math.random() < 0.3) spawnStar(); }, 4000); });
            spawnStar();

            // ============ 背景粒子 ============
            const pCanvas = document.createElement('canvas');
            pCanvas.style.cssText =
                'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:-1;';
            document.body.appendChild(pCanvas);
            const pCtx = pCanvas.getContext('2d');
            let bgP = [],
                pPaused = false,
                pAnim = null;

            function resizePC() { pCanvas.width = innerWidth;
                pCanvas.height = innerHeight; }

            function initBP() { bgP = []; const n = Math.min(100, Math.floor(Math.min(innerWidth, innerHeight) * 0.06)); for (
                    let i = 0; i < n; i++) bgP.push({ x: Math.random() * pCanvas.width, y: Math.random() * pCanvas
                        .height, r: Math.random() * 1.5 + 0.4, sY: Math.random() * 0.35 + 0.1, op: Math.random() *
                        0.5 + 0.2, tS: Math.random() * 0.015 + 0.005, tO: Math.random() * Math.PI * 2 }); }

            function animBP(t) { if (pPaused) { pAnim = requestAnimationFrame(animBP); return; }
                pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height); const mx = glowX,
                    my = glowY; for (const p of bgP) { const dx = mx - p.x,
                        dy = my - p.y,
                        dist = Math.sqrt(dx * dx + dy * dy); let ax = 0,
                        ay = 0; if (dist < 180 && dist > 0) { const f = (180 - dist) / 180 * 0.015;
                        ax = (dx / dist) * f;
                        ay = (dy / dist) * f; }
                    p.x += ax;
                    p.y += ay;
                    p.x += (Math.random() - 0.5) * 0.15;
                    p.y -= p.sY; if (p.y < -5) { p.y = pCanvas.height + 5;
                        p.x = Math.random() * pCanvas.width; } if (p.x < -10) p.x = pCanvas.width + 10; if (p.x > pCanvas
                        .width + 10) p.x = -10; const alpha = p.op + Math.sin(t * p.tS + p.tO) * 0.2;
                    pCtx.beginPath();
                    pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    pCtx.fillStyle = `rgba(76,201,240,${Math.max(0.05,alpha)})`;
                    pCtx.fill(); }
                pAnim = requestAnimationFrame(animBP); }
            window.addEventListener('resize', () => { resizePC();
                initBP(); });
            resizePC();
            initBP();
            pAnim = requestAnimationFrame(animBP);

            // ============ 音频 ============
            let audioCtx = null;
            const magicBtn = document.getElementById('magicAudioBtn');
            async function getAC() { if (!audioCtx) audioCtx = new(window.AudioContext || window.webkitAudioContext)(); if (
                    audioCtx.state === 'suspended') await audioCtx.resume(); return audioCtx; }

            function playTone(f, d, g = 0.07) { getAC().then(ctx => { const o = ctx.createOscillator(),
                        gn = ctx.createGain();
                    o.type = 'sine';
                    o.frequency.value = f;
                    gn.gain.setValueAtTime(g, ctx.currentTime);
                    gn.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + d);
                    o.connect(gn);
                    gn.connect(ctx.destination);
                    o.start();
                    o.stop(ctx.currentTime + d + 0.1); }).catch(() => {}); }
            magicBtn.addEventListener('click', () => { magicBtn.classList.add('playing');
                setTimeout(() => magicBtn.classList.remove('playing'), 1500); if (!audioCtx || audioCtx.state ===
                    'suspended') playTone(840, 3.5);
                else playTone(660, 0.9); });

            // ============ 图片灯箱 ============
            const lbOver = document.getElementById('lightboxOverlay'),
                lbImg = document.getElementById('lightboxImg'),
                lbClose = document.getElementById('lightboxClose');
            let lastFocused = null;

            function openLB(s) { if (!s) return;
                lastFocused = document.activeElement;
                lbImg.src = s;
                lbOver.classList.add('open');
                lbOver.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
                lbClose.focus(); }

            function closeLB() { lbOver.classList.remove('open');
                lbOver.setAttribute('aria-hidden', 'true');
                document.body.style.overflow = '';
                setTimeout(() => { lbImg.src = ''; }, 400); if (lastFocused && typeof lastFocused.focus === 'function')
                    lastFocused.focus(); }
            lbClose.addEventListener('click', closeLB);
            lbOver.addEventListener('click', e => { if (e.target === lbOver) closeLB(); });
            document.addEventListener('keydown', e => { if (e.key === 'Escape' && lbOver.classList.contains('open'))
                    closeLB(); });
            document.addEventListener('click', e => { const t = e.target.closest('[data-lightbox-src]'); if (t && !e.target
                    .closest('.modal-overlay') && !e.target.closest('.skill-detail-popup')) { const s = t.getAttribute(
                        'data-lightbox-src'); if (s) openLB(s); } });

            // ============ 魔法星轨 ============
            const orbitStage = document.getElementById('magicOrbitStage'),
                skillPop = document.getElementById('skillPopup'),
                skillPopH = document.getElementById('skillPopupHeader'),
                skillPopL = document.getElementById('skillPopupLevel'),
                skillPopD = document.getElementById('skillPopupDesc'),
                skillPopClose = document.getElementById('skillPopupClose');
            const magicSkillsData = [{ id: 'thunder', icon: '⚡', name: '水王级·雷光', level: '王级',
                    desc: '洛琪希的奥义魔法，一击消耗全部魔力，释放出毁灭性的雷电攻击。' }, { id: 'cloud', icon: '🌊', name: '豪雷积雨云',
                    level: '圣级', desc: '水圣级魔术，制造巨大雷云进行范围攻击，曾传授给鲁迪。' }, { id: 'fire', icon: '🔥',
                    name: '火圣级·炎击', level: '圣级', desc: '第二属性魔法，可释放强力火焰魔术，实战中同样致命。' }, { id: 'wind', icon: '🌀',
                    name: '无咏唱·缩短咏唱', level: '奥义', desc: '将咏唱时间压缩到极限，瞬发魔法，是多年磨炼的成果。' }, { id: 'heal', icon: '💚',
                    name: '治愈·解毒魔法', level: '中级/初级', desc: '可治疗外伤并初级解毒，展现了洛琪希的温柔之心。' }];
            let magicIcons = [],
                orbitAngle = 0,
                orbitRAF = null,
                activeSkillId = null,
                orbitR1 = 90;

            function createMagicIcons() { magicIcons.forEach(e => e.remove());
                magicIcons = [];
                orbitStage.querySelectorAll('.magic-icon').forEach(e => e.remove());
                magicSkillsData.forEach((sk, i) => { const el = document.createElement('div');
                    el.className = 'magic-icon';
                    el.tabIndex = 0;
                    el.setAttribute('role', 'button');
                    el.setAttribute('aria-label', sk.name);
                    el.dataset.skillId = sk.id;
                    el.innerHTML =
                        `<span class="icon-emoj">${sk.icon}</span><span class="tooltip-text">${sk.name}</span>`;
                    el.addEventListener('click', (e) => { e.stopPropagation();
                        toggleSkillPop(sk); });
                    orbitStage.appendChild(el);
                    magicIcons.push({ el, sk, i }); });
                updateOrbitR(); }

            function updateOrbitR() { const w = orbitStage.clientWidth;
                orbitR1 = w < 400 ? 55 : w < 600 ? 72 : 90; }

            function posIcons(a) { const r = orbitStage.getBoundingClientRect(); const cx = r.width / 2,
                    cy = r.height / 2;
                magicIcons.forEach((item, i) => { const ang = a + (i / magicIcons.length) * Math.PI * 2; const x = cx + Math
                        .cos(ang) * orbitR1,
                        y = cy + Math.sin(ang) * orbitR1;
                    item.el.style.left = x + 'px';
                    item.el.style.top = y + 'px';
                    item.el.style.transform = 'translate(-50%,-50%)'; }); }

            function animOrbit() { orbitAngle += 0.004; if (orbitAngle > Math.PI * 2) orbitAngle -= Math.PI * 2;
                posIcons(orbitAngle); if (activeSkillId && skillPop.classList.contains('visible'))
                updateSkillPopPos();
                orbitRAF = requestAnimationFrame(animOrbit); }

            function toggleSkillPop(sk) { if (activeSkillId === sk.id && skillPop.classList.contains('visible')) {
                    closeSkillPop(); return; }
                activeSkillId = sk.id;
                skillPopH.textContent = sk.name;
                skillPopL.textContent = '等级：' + sk.level;
                skillPopD.textContent = sk.desc;
                skillPop.classList.add('visible');
                skillPop.setAttribute('aria-hidden', 'false');
                updateSkillPopPos(); }

            function updateSkillPopPos() { const r = orbitStage.getBoundingClientRect(); const cx = r.width / 2,
                    cy = r.height / 2; const px = cx + orbitR1 + 70,
                    py = cy - 40;
                skillPop.style.left = Math.min(px, r.width - 230) + 'px';
                skillPop.style.top = Math.max(20, Math.min(py, r.height - 180)) + 'px'; }

            function closeSkillPop() { activeSkillId = null;
                skillPop.classList.remove('visible');
                skillPop.setAttribute('aria-hidden', 'true'); }
            skillPopClose.addEventListener('click', e => { e.stopPropagation();
                closeSkillPop(); });
            orbitStage.addEventListener('click', e => { if (!e.target.closest('.magic-icon') && !e.target.closest(
                    '.skill-popup') && !e.target.closest('.center-staff')) closeSkillPop(); });
            document.addEventListener('keydown', e => { if (e.key === 'Escape' && skillPop.classList.contains('visible'))
                    closeSkillPop(); });
            createMagicIcons();
            posIcons(0);
            orbitRAF = requestAnimationFrame(animOrbit);
            window.addEventListener('resize', () => { updateOrbitR();
                posIcons(orbitAngle); if (skillPop.classList.contains('visible')) updateSkillPopPos(); });
            if (window.ResizeObserver) new ResizeObserver(() => { updateOrbitR();
                posIcons(orbitAngle); if (skillPop.classList.contains('visible')) updateSkillPopPos(); }).observe(
                orbitStage);

            // ============ 趣味弹窗 ============
            const funOver = document.getElementById('funDetailOverlay'),
                funIcon = document.getElementById('funDetailIcon'),
                funTitle = document.getElementById('funDetailTitle'),
                funDesc = document.getElementById('funDetailDesc'),
                funClose = document.getElementById('funDetailClose');
            const funData = [{ icon: '🧭', title: '史诗级路痴', desc: '方向感几乎为零，迷路反而让她遇到许多重要的人。' }, { icon: '😳',
                    title: '初恋无疾而终', desc: '曾暗恋队友加达尔夫，因对方已有恋人而默默放弃。' }, { icon: '🍷', title: '一杯倒',
                    desc: '酒量极差，醉后会变得异常坦率、撒娇粘人。' }, { icon: '📚', title: '"泥沼"命名者', desc: '鲁迪的称号出自她天真的一句话。' },
                { icon: '👧', title: '永远的少女身型', desc: '外表停留在14岁，她对此十分介意。' }, { icon: '🐍', title: '天敌是蛇',
                    desc: '极度害怕蛇类，一旦看到就会全身僵直。' }];

            function openFun(i) { const d = funData[i]; if (!d) return;
                funIcon.textContent = d.icon;
                funTitle.textContent = d.title;
                funDesc.textContent = d.desc;
                funOver.classList.add('open');
                funOver.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
                funClose.focus(); }

            function closeFun() { funOver.classList.remove('open');
                funOver.setAttribute('aria-hidden', 'true');
                document.body.style.overflow = ''; }
            funClose.addEventListener('click', closeFun);
            funOver.addEventListener('click', e => { if (e.target === funOver) closeFun(); });
            document.addEventListener('keydown', e => { if (e.key === 'Escape' && funOver.classList.contains('open'))
                    closeFun(); });
            document.querySelectorAll('.fun-list-item').forEach(item => { item.addEventListener('click', () => { openFun(
                    parseInt(item.dataset.funId)); });
                item.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault();
                        openFun(parseInt(item.dataset.funId)); } }); });

            // ============ 关系网模态 ============
            const relCard = document.getElementById('relationPreviewCard');
            relCard.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault();
                    openModal(); } });
            const modOver = document.getElementById('relationModalOverlay'),
                modClose = document.getElementById('modalCloseBtn'),
                modWrap = document.getElementById('modalRelationWrap'),
                modCanvas = document.getElementById('modalRelationCanvas'),
                modTip = document.getElementById('modalTooltip'),
                modLayer = document.getElementById('modalNodesLayer');
            const mCtx = modCanvas.getContext('2d');
            const relNodes = [{ id: 'roxy', name: '洛琪希', rel: '水王级·核心', color: '#4cc9f0', radius: 30, ring: 0, angle: 0,
                isCenter: true, imgSrc: 'img/1.jpg' }, { id: 'rudy', name: '鲁迪乌斯', rel: '丈夫·爱徒', color: '#ff7eb3',
                radius: 20, ring: 1, angle: -0.35, lineColor: '#ff7eb3', lineType: 'love', imgSrc: 'img/8.jpg' }, { id: 'lala',
                name: '菈菈', rel: '女儿·救世主', color: '#f9a8d4', radius: 18, ring: 1, angle: 1.744, lineColor: '#f9a8d4',
                lineType: 'family', imgSrc: 'img/27.webp' }, { id: 'lily', name: '莉莉', rel: '女儿·温柔次女', color: '#e8c4f0',
                radius: 17, ring: 1, angle: 3.839, lineColor: '#e8c4f0', lineType: 'family', imgSrc: 'img/29.png' },
            { id: 'sylphie', name: '希露叶菲特', rel: '姐妹·家人', color: '#c4e8f0', radius: 15, ring: 2, angle: 0.25,
                lineColor: '#c4e8f0', lineType: 'family', imgSrc: 'img/12.jpg' }, { id: 'eris', name: '艾莉丝',
                rel: '姐妹·家人', color: '#f9a8d4', radius: 15, ring: 2, angle: 1.821, lineColor: '#f9a8d4', lineType: 'family',
                imgSrc: 'img/23.jpg' }, { id: 'father', name: '洛因', rel: '父亲', color: '#7ec8f8', radius: 14, ring: 2,
                angle: 3.392, lineColor: '#7ec8f8', lineType: 'family', imgSrc: 'img/26.webp' }, { id: 'mother',
                name: '洛嘉莉', rel: '母亲', color: '#a0d4e8', radius: 14, ring: 2, angle: 4.963, lineColor: '#a0d4e8',
                lineType: 'family', imgSrc: 'img/30.png' }, { id: 'paul', name: '保罗', rel: '公公', color: '#6db3d8',
                radius: 13, ring: 3, angle: -0.15, lineColor: '#6db3d8', lineType: 'family', imgSrc: 'img/31.png' },
            { id: 'zenith', name: '塞妮丝', rel: '婆婆', color: '#a0d4e8', radius: 13, ring: 3, angle: 1.107,
                lineColor: '#a0d4e8', lineType: 'family', imgSrc: 'img/25.jpg' }, { id: 'lilia', name: '莉莉雅',
                rel: '婆婆', color: '#7ec8f8', radius: 13, ring: 3, angle: 2.364, lineColor: '#7ec8f8', lineType: 'family',
                imgSrc: 'img/32.png' }, { id: 'norn', name: '诺伦', rel: '小姑子', color: '#d4b8e8', radius: 12, ring: 3,
                angle: 3.621, lineColor: '#d4b8e8', lineType: 'mentor', imgSrc: 'img/33.png' }, { id: 'aisha',
                name: '爱夏', rel: '小姑子', color: '#e8c4f0', radius: 12, ring: 3, angle: 4.878, lineColor: '#e8c4f0',
                lineType: 'family', imgSrc: 'img/34.png' }, { id: 'elinalise', name: '艾莉娜丽洁', rel: '挚友', color: '#f0c878',
                radius: 11, ring: 4, angle: 0.55, lineColor: '#f0c878', lineType: 'friend', imgSrc: 'img/35.png' },
            { id: 'talhand', name: '塔尔韩德', rel: '战友', color: '#e8d87c', radius: 11, ring: 4, angle: 2.644,
                lineColor: '#e8d87c', lineType: 'friend', imgSrc: 'img/36.png' }, { id: 'hakendil', name: '哈肯迪鲁',
                rel: '前队长', color: '#c0c0c0', radius: 10, ring: 4, angle: 4.739, lineColor: '#c0c0c0', lineType: 'friend',
                imgSrc: 'img/37.png' }];
            let mPos = [],
                mHover = null,
                mFlow = [],
                mDom = {},
                mOpen = false,
                mScale = 1,
                mOffX = 0,
                mOffY = 0,
                mDrag = false,
                mDragId = null,
                mDragSX = 0,
                mDragSY = 0,
                userOff = {},
                mDownPos = { x: 0, y: 0 };

            function pImg(h) { const r = parseInt(h.slice(1, 3), 16),
                    g = parseInt(h.slice(3, 5), 16),
                    b = parseInt(h.slice(5, 7), 16); return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="rgb(${r},${g},${b})" stroke="rgba(255,255,255,0.5)" stroke-width="4"/><circle cx="45" cy="48" r="14" fill="rgba(255,255,255,0.35)"/></svg>`)}`; }

            function compMP(cw, ch) { const cx = cw / 2 + mOffX,
                    cy = ch / 2 + mOffY,
                    br = Math.min(cw, ch) * 0.45 * mScale,
                    rs = br / 4; return relNodes.map(n => { const r = n.ring * rs; let nx = cx + Math.cos(n.angle) * r,
                        ny = cy + Math.sin(n.angle) * r; if (userOff[n.id] && !n.isCenter) { nx += userOff[n.id].ox;
                        ny += userOff[n.id].oy; } return { ...n, x: nx, y: ny, screenRadius: n.radius * Math.min(cw / 1500,
                            ch / 800) * mScale }; }); }

            function initMF() { mFlow = []; for (let i = 0; i < 60; i++) mFlow.push({ fI: Math.floor(Math.random() * (mPos
                        .length - 1)) + 1, t: Math.random(), sp: Math.random() * 0.003 + 0.0015, sz: Math.random() *
                    1.4 + 0.6 }); }

            function createMDOM() { modLayer.innerHTML = '';
                mDom = {};
                mPos.forEach(p => { const el = document.createElement('div');
                    el.className = 'modal-node-el'; if (p.isCenter) el.classList.add('is-center'); const s = p
                        .screenRadius * 2;
                    el.style.width = el.style.height = s + 'px';
                    el.style.left = (p.x - s / 2) + 'px';
                    el.style.top = (p.y - s / 2) + 'px';
                    el.dataset.nodeId = p.id;
                    el.setAttribute('role', 'button');
                    el.setAttribute('aria-label', p.name + ' (点击放大)');
                    el.tabIndex = 0; const img = document.createElement('img');
                    img.src = p.imgSrc || pImg(p.color);
                    img.alt = p.name;
                    img.draggable = false;
                    img.onerror = function() { if (this.src !== pImg(p.color)) this.src = pImg(p.color); };
                    el.appendChild(img);
                    modLayer.appendChild(el);
                    mDom[p.id] = el;
                    el.addEventListener('mouseenter', e => { if (mDrag) return;
                        mHover = p.id;
                        modTip.querySelector('.tt-name').textContent = p.name;
                        modTip.querySelector('.tt-rel').textContent = p.rel;
                        modTip.classList.add('visible');
                        updateMTip(e); });
                    el.addEventListener('mousemove', updateMTip);
                    el.addEventListener('mouseleave', () => { if (!mDrag) { mHover = null;
                            modTip.classList.remove('visible'); } }); if (!p.isCenter) { el.addEventListener(
                            'mousedown', e => { mDownPos = { x: e.clientX, y: e.clientY };
                            startMDrag(e, p); });
                        el.addEventListener('touchstart', e => { mDownPos = { x: e.touches[0].clientX, y: e.touches[
                                0].clientY };
                            startMDrag(e, p); }, { passive: false }); }
                    el.addEventListener('mouseup', e => { const dx = e.clientX - mDownPos.x,
                            dy = e.clientY - mDownPos.y; if (Math.sqrt(dx * dx + dy * dy) < 5 && p.imgSrc) openLB(p
                            .imgSrc); });
                    el.addEventListener('touchend', e => { const lt = e.changedTouches[0]; if (lt) { const dx = lt
                                .clientX - mDownPos.x,
                                dy = lt.clientY - mDownPos.y; if (Math.sqrt(dx * dx + dy * dy) < 8 && p
                                .imgSrc) openLB(p.imgSrc); } }); }); const c = mPos.find(n => n.isCenter); if (c) { const l =
                        document.createElement('div');
                    l.className = 'modal-node-label center-label';
                    l.textContent = c.name;
                    l.style.left = c.x + 'px';
                    l.style.top = (c.y - c.screenRadius - 18) + 'px';
                    l.classList.add('visible');
                    modLayer.appendChild(l); } }

            function startMDrag(e, p) { if (p.isCenter) return;
                e.preventDefault();
                mDrag = true;
                mDragId = p.id; const cx = e.touches ? e.touches[0].clientX : e.clientX,
                    cy = e.touches ? e.touches[0].clientY : e.clientY;
                mDragSX = cx;
                mDragSY = cy; if (!userOff[p.id]) userOff[p.id] = { ox: 0, oy: 0 }; if (mDom[p.id]) mDom[p.id].classList.add(
                    'dragging');
                modTip.classList.remove('visible');
                mHover = null; }

            function onMDrag(e) { if (!mDrag || !mDragId) return; const cx = e.touches ? e.touches[0].clientX : e.clientX,
                    cy = e.touches ? e.touches[0].clientY : e.clientY; const dx = cx - mDragSX,
                    dy = cy - mDragSY;
                userOff[mDragId].ox += dx;
                userOff[mDragId].oy += dy;
                mDragSX = cx;
                mDragSY = cy;
                refreshMP(); }

            function endMDrag() { if (mDragId && mDom[mDragId]) mDom[mDragId].classList.remove('dragging');
                mDrag = false;
                mDragId = null; }

            function refreshMP() { const r = modWrap.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return;
                mPos = compMP(r.width, r.height);
                initMF();
                createMDOM(); }

            function updateMTip(e) { const r = modWrap.getBoundingClientRect();
                modTip.style.left = (e.clientX - r.left + 20) + 'px';
                modTip.style.top = (e.clientY - r.top - 55) + 'px'; }

            function resizeMC() { const r = modWrap.getBoundingClientRect(),
                    dpr = Math.min(devicePixelRatio || 1, 2); const w = r.width,
                    h = r.height; if (w <= 0 || h <= 0) return;
                modCanvas.width = w * dpr;
                modCanvas.height = h * dpr;
                modCanvas.style.width = w + 'px';
                modCanvas.style.height = h + 'px';
                mCtx.setTransform(1, 0, 0, 1, 0, 0);
                mCtx.scale(dpr, dpr);
                mPos = compMP(w, h);
                initMF();
                createMDOM(); }

            function drawMN() { const dpr = Math.min(devicePixelRatio || 1, 2),
                    w = modCanvas.width / dpr,
                    h = modCanvas.height / dpr; if (w <= 0 || h <= 0) return;
                mCtx.clearRect(0, 0, w, h); const c = mPos.find(n => n.isCenter); if (!c) return; for (let i = 1; i < mPos
                    .length; i++) { const n = mPos[i]; const a = mHover === null ? 0.5 : (mHover === n.id ? 0.95 : 0.15);
                    mCtx.beginPath();
                    mCtx.moveTo(c.x, c.y);
                    mCtx.lineTo(n.x, n.y); if (n.lineColor && n.lineColor.startsWith('#')) { const rr = parseInt(n
                            .lineColor.slice(1, 3), 16),
                            gg = parseInt(n.lineColor.slice(3, 5), 16),
                            bb = parseInt(n.lineColor.slice(5, 7), 16);
                        mCtx.strokeStyle = `rgba(${rr},${gg},${bb},${a})`; } else if (n.lineColor) { mCtx.strokeStyle =
                            n.lineColor.replace(')', `, ${a})`); } else { mCtx.strokeStyle =
                            `rgba(76,201,240,${a})`; }
                    mCtx.lineWidth = mHover === n.id ? 2.5 : 1.0;
                    mCtx.shadowColor = mHover === n.id ? (n.lineColor || '#4cc9f0') : 'transparent';
                    mCtx.shadowBlur = mHover === n.id ? 12 : 0;
                    mCtx.stroke();
                    mCtx.shadowBlur = 0; }
                mFlow.forEach(fp => { const t = mPos[fp.fI]; if (!t || t.isCenter) return;
                    fp.t += fp.sp; if (fp.t > 1) fp.t -= 1; const lx = c.x + (t.x - c.x) * fp.t,
                        ly = c.y + (t.y - c.y) * fp.t;
                    mCtx.beginPath();
                    mCtx.arc(lx, ly, fp.sz, 0, Math.PI * 2);
                    mCtx.fillStyle = 'rgba(255,255,255,0.7)';
                    mCtx.shadowColor = '#fff';
                    mCtx.shadowBlur = 4;
                    mCtx.fill();
                    mCtx.shadowBlur = 0; }); }

            function mLoop() { if (!mOpen) return;
                drawMN();
                mFlow.forEach(fp => { fp.t += fp.sp; if (fp.t > 1) fp.t -= 1; });
                mAnim = requestAnimationFrame(mLoop); }
            let mAnim = null;

            function openModal() { mOpen = true;
                modOver.classList.add('open');
                modOver.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
                mScale = 1;
                mOffX = 0;
                mOffY = 0;
                userOff = {};
                lastFocused = document.activeElement;
                setTimeout(() => { resizeMC();
                    mAnim = requestAnimationFrame(mLoop);
                    modClose.focus(); }, 150); }

            function closeModal() { mOpen = false;
                modOver.classList.remove('open');
                modOver.setAttribute('aria-hidden', 'true');
                document.body.style.overflow = ''; if (mAnim) cancelAnimationFrame(mAnim);
                mHover = null;
                modTip.classList.remove('visible');
                mDrag = false;
                mDragId = null;
                userOff = {};
                mScale = 1;
                mOffX = 0;
                mOffY = 0; if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus(); }
            relCard.addEventListener('click', openModal);
            modClose.addEventListener('click', closeModal);
            modOver.addEventListener('click', e => { if (e.target === modOver) closeModal(); });
            document.addEventListener('keydown', e => { if (e.key === 'Escape' && mOpen) closeModal(); });
            document.addEventListener('mousemove', onMDrag);
            document.addEventListener('mouseup', endMDrag);
            document.addEventListener('touchmove', onMDrag, { passive: false });
            document.addEventListener('touchend', endMDrag);
            modWrap.addEventListener('wheel', e => { if (!mOpen) return;
                e.preventDefault();
                mScale = Math.max(0.4, Math.min(3, mScale + (e.deltaY > 0 ? -0.08 : 0.08)));
                refreshMP(); }, { passive: false });
            window.addEventListener('resize', () => { if (mOpen) resizeMC(); });

            // ============ 魔法技能表：围绕标题旋转 ============
            const skillsWrapper = document.getElementById('skillsOrbitWrapper');
            const skillsGrid = document.getElementById('skillsGrid');
            const skillsTitle = document.getElementById('skillsSectionTitle');
            const centerHint = document.getElementById('orbitCenterHint');
            const skillDetailPopup = document.getElementById('skillDetailPopup');
            const skillDetailName = document.getElementById('skillDetailName');
            const skillDetailLevel = document.getElementById('skillDetailLevel');
            const skillDetailDesc = document.getElementById('skillDetailDesc');
            const closeSkillDetailBtn = document.getElementById('closeSkillDetailBtn');
            const backToGridBtn = document.getElementById('backToGridBtn');

            const skillCards = Array.from(skillsGrid.querySelectorAll('.skill-card'));
            const skillsDataMap = {
                'thunder': { name: '水王级·雷光', level: '王级',
                    desc: '洛琪希的奥义魔法，一击消耗全部魔力，释放出毁灭性的雷电攻击，威力绝大，是她最强大的杀手锏。' },
                'cloud': { name: '豪雷积雨云', level: '圣级', desc: '水圣级魔术，制造巨大的雷云覆盖战场，可降下无数雷电进行范围攻击。洛琪希将此术传授给了鲁迪乌斯。' },
                'fire': { name: '火圣级攻击', level: '圣级', desc: '仅次于水魔法的第二属性魔法，可释放强力火焰魔术。虽然不及水魔法精湛，但在实战中同样致命。' },
                'wind': { name: '风·土上级', level: '上级', desc: '辅助与攻击兼备的实用魔法，能操控风与土元素，为洛琪希在冒险中提供了多样的战术选择。' },
                'heal': { name: '治愈·解毒', level: '中级/初级',
                desc: '可治疗外伤并进行初级解毒。虽然等级不算顶尖，但洛琪希曾多次用此术拯救同伴，展现了她的温柔之心。' },
                'chantless': { name: '无咏唱·缩短咏唱', level: '奥义',
                desc: '通过不断练习将咏唱时间压缩到极限，在实战中可以几乎瞬发魔法。这是洛琪希多年磨炼的成果，也是她作为魔法使的骄傲。' }
            };

            let orbitActive = false;
            let skillsOrbitAngle = 0;
            let skillsOrbitRAF = null;
            let activeCardId = null;

            function getTitleCenter() {
                const titleRect = skillsTitle.getBoundingClientRect();
                const wrapperRect = skillsWrapper.getBoundingClientRect();
                return {
                    x: titleRect.left + titleRect.width / 2 - wrapperRect.left,
                    y: titleRect.top + titleRect.height / 2 - wrapperRect.top
                };
            }

            function positionCardsAroundTitle() {
                const center = getTitleCenter();
                const wrapperWidth = skillsWrapper.clientWidth;
                const radius = Math.min(wrapperWidth * 0.35, 260);
                const count = skillCards.length;

                skillCards.forEach((card, i) => {
                    const angle = skillsOrbitAngle + (i / count) * Math.PI * 2;
                    const x = center.x + Math.cos(angle) * radius;
                    const y = center.y + Math.sin(angle) * radius;
                    card.style.left = (x - 105) + 'px';
                    card.style.top = (y - 55) + 'px';
                    card.style.transform = `scale(1)`;
                });
            }

            function startSkillsOrbit() {
                function animate() {
                    skillsOrbitAngle += 0.006;
                    if (skillsOrbitAngle > Math.PI * 2) skillsOrbitAngle -= Math.PI * 2;
                    positionCardsAroundTitle();
                    skillsOrbitRAF = requestAnimationFrame(animate);
                }
                skillsOrbitRAF = requestAnimationFrame(animate);
            }

            function stopSkillsOrbit() {
                if (skillsOrbitRAF) {
                    cancelAnimationFrame(skillsOrbitRAF);
                    skillsOrbitRAF = null;
                }
            }

            function enterOrbitMode(clickedCardId) {
                if (orbitActive) return;
                orbitActive = true;
                skillsGrid.classList.add('orbit-mode');
                skillsTitle.classList.add('orbit-center');
                centerHint.style.display = 'block';
                skillsWrapper.style.minHeight = '550px';

                skillCards.forEach(card => {
                    card.style.position = 'absolute';
                    card.style.width = '210px';
                    card.style.transition = 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
                });

                skillsOrbitAngle = Math.random() * Math.PI * 2;
                positionCardsAroundTitle();
                startSkillsOrbit();

                if (clickedCardId) {
                    setActiveCard(clickedCardId);
                    const data = skillsDataMap[clickedCardId];
                    if (data) {
                        skillDetailName.textContent = data.name;
                        skillDetailLevel.textContent = '等级：' + data.level;
                        skillDetailDesc.textContent = data.desc;
                        skillDetailPopup.classList.add('open');
                    }
                }
            }

            function exitOrbitMode() {
                if (!orbitActive) return;
                orbitActive = false;
                stopSkillsOrbit();
                skillsGrid.classList.remove('orbit-mode');
                skillsTitle.classList.remove('orbit-center');
                centerHint.style.display = 'none';
                skillsWrapper.style.minHeight = '';

                skillCards.forEach(card => {
                    card.style.position = '';
                    card.style.left = '';
                    card.style.top = '';
                    card.style.transform = '';
                    card.style.width = '';
                    card.classList.remove('active');
                });
                activeCardId = null;
                skillDetailPopup.classList.remove('open');
            }

            function setActiveCard(cardId) {
                skillCards.forEach(card => {
                    if (card.dataset.skillId === cardId) {
                        card.classList.add('active');
                    } else {
                        card.classList.remove('active');
                    }
                });
                activeCardId = cardId;
            }

            skillCards.forEach(card => {
                card.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const skillId = card.dataset.skillId;
                    if (!orbitActive) {
                        enterOrbitMode(skillId);
                    } else {
                        if (activeCardId === skillId) {
                            exitOrbitMode();
                        } else {
                            setActiveCard(skillId);
                            const data = skillsDataMap[skillId];
                            if (data) {
                                skillDetailName.textContent = data.name;
                                skillDetailLevel.textContent = '等级：' + data.level;
                                skillDetailDesc.textContent = data.desc;
                                skillDetailPopup.classList.add('open');
                            }
                        }
                    }
                });
            });

            skillsWrapper.addEventListener('click', (e) => {
                if (orbitActive && !e.target.closest('.skill-card') && !e.target.closest('.skill-detail-popup') && !e
                    .target.closest('.section-title')) {
                    exitOrbitMode();
                }
            });

            closeSkillDetailBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                skillDetailPopup.classList.remove('open');
            });
            backToGridBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                exitOrbitMode();
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    if (skillDetailPopup.classList.contains('open')) {
                        skillDetailPopup.classList.remove('open');
                    } else if (orbitActive) {
                        exitOrbitMode();
                    }
                }
            });

            window.addEventListener('resize', () => {
                if (orbitActive) positionCardsAroundTitle();
            });

            function adjustCardSize() {
                if (window.innerWidth < 480 && orbitActive) {
                    skillCards.forEach(card => { card.style.width = '130px'; });
                } else if (window.innerWidth < 768 && orbitActive) {
                    skillCards.forEach(card => { card.style.width = '160px'; });
                } else if (orbitActive) {
                    skillCards.forEach(card => { card.style.width = '210px'; });
                }
            }
            window.addEventListener('resize', adjustCardSize);
            adjustCardSize();

            window.dispatchEvent(new Event('scroll'));
        })();
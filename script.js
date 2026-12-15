/* =========================================================
   Scroll-Reactive 3D Cyber Waves + Scroll Reveals + LIMS Demo
   ========================================================= */

// 1. Scroll-Reactive 3D Cyber Waves Background (Sunset Gold)
(() => {
    const canvas = document.getElementById('bg-waves');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, t = 0;
    let mx = 0, my = 0;
    let targetMx = 0, targetMy = 0;
    let scrollRatio = 0;
    let smoothScroll = 0;
    let lastScrollY = window.scrollY;
    let scrollBoost = 0;

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize);

    window.addEventListener('mousemove', (e) => {
        targetMx = (e.clientX / w - 0.5) * 2;
        targetMy = (e.clientY / h - 0.5) * 2;
    });

    window.addEventListener('scroll', () => {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scrollRatio = Math.min(1, Math.max(0, window.scrollY / docH));
        const delta = Math.abs(window.scrollY - lastScrollY);
        scrollBoost = Math.min(0.08, scrollBoost + delta * 0.0005);
        lastScrollY = window.scrollY;

        const bar = document.getElementById('scrollProgress');
        if (bar) bar.style.width = (scrollRatio * 100).toFixed(2) + '%';
    }, { passive: true });

    resize();

    (function loop() {
        mx += (targetMx - mx) * 0.06;
        my += (targetMy - my) * 0.06;
        smoothScroll += (scrollRatio - smoothScroll) * 0.06;
        scrollBoost *= 0.92;

        t += 0.022 + scrollBoost;
        ctx.clearRect(0, 0, w, h);

        const cols = w < 720 ? 26 : 38;
        const rows = w < 720 ? 20 : 26;
        const sp = 48;
        const fov = 420;

        // Scroll dynamically tilts yaw, pitch, and wave depth
        const yaw = mx * 0.25 + (smoothScroll - 0.5) * 0.42;
        const pitch = 0.48 + my * 0.14 + smoothScroll * 0.26;
        const depthOffset = 520 - smoothScroll * 110;

        const cy = Math.cos(yaw), sy = Math.sin(yaw);
        const cx = Math.cos(pitch), sx = Math.sin(pitch);

        for (let r = 0; r < rows; r++) {
            for (let col = 0; col < cols; col++) {
                const gx = (col - cols / 2) * sp;
                const gz = (r - rows / 2) * sp + 260;
                const waveAmp = 24 + smoothScroll * 14;
                const gy = Math.sin(col * 0.35 + t) * waveAmp + Math.cos(r * 0.32 + t * 0.85) * (waveAmp - 2);

                const x1 = gx * cy - gz * sy;
                const z1 = gx * sy + gz * cy;
                const y2 = gy * cx - z1 * sx;
                const z2 = gy * sx + z1 * cx + depthOffset;

                if (z2 <= 40) continue;

                const s = fov / z2;
                const px = w / 2 + x1 * s;
                const py = h * (0.58 - smoothScroll * 0.06) + y2 * s;
                const a = Math.max(0.08, Math.min(0.95, 1.3 - z2 / 1150));

                ctx.beginPath();
                ctx.arc(px, py, Math.max(1.1, 3.2 * s), 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(' + ((col + r) % 3 === 0 ? '239, 68, 68' : '245, 158, 11') + ',' + a.toFixed(2) + ')';
                ctx.fill();
            }
        }
        requestAnimationFrame(loop);
    })();
})();

// 2. Scroll-Triggered Reveals, Skill Bars & Counters
document.addEventListener('DOMContentLoaded', () => {
    const revealEls = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');

                // Animate skill bars inside revealed element
                entry.target.querySelectorAll('.skill-bar-fill').forEach((bar) => {
                    const target = bar.getAttribute('data-level');
                    if (target) bar.style.width = target;
                });

                // Animate counters inside revealed element
                entry.target.querySelectorAll('[data-count]').forEach((el) => {
                    if (el.dataset.animated) return;
                    el.dataset.animated = '1';
                    const target = parseInt(el.dataset.count, 10);
                    const suffix = el.dataset.suffix || '';
                    let current = 0;
                    const step = Math.max(1, Math.ceil(target / 28));
                    const timer = setInterval(() => {
                        current += step;
                        if (current >= target) {
                            current = target;
                            clearInterval(timer);
                        }
                        el.textContent = current + suffix;
                    }, 35);
                });
            }
        });
    }, { threshold: 0.14 });

    revealEls.forEach((el) => observer.observe(el));

    // 3. Active Section Tracking (Navbar + Side Dots)
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('nav > a[href^="#"]');
    const sideDots = document.querySelectorAll('.side-dot');

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach((link) => {
                    link.classList.toggle('active', link.getAttribute('href') === '#' + id);
                });
                sideDots.forEach((dot) => {
                    dot.classList.toggle('active', dot.getAttribute('href') === '#' + id);
                });
            }
        });
    }, { rootMargin: '-40% 0px -45% 0px' });

    sections.forEach((sec) => sectionObserver.observe(sec));

    // 4. Mouse-Follow Glow on Glass Cards
    document.querySelectorAll('.glass-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mouse-x', (e.clientX - rect.left) + 'px');
            card.style.setProperty('--mouse-y', (e.clientY - rect.top) + 'px');
        });
    });

    // 5. Mobile Menu Toggle
    const toggleBtn = document.getElementById('menuToggle');
    const navMenu = document.getElementById('mainNav');
    if (toggleBtn && navMenu) {
        toggleBtn.addEventListener('click', () => {
            navMenu.classList.toggle('open');
        });
        navMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => navMenu.classList.remove('open'));
        });
    }
});

// 6. Interactive 21 CFR Part 11 LIMS Audit Trail Simulator
function logAuditEntry() {
    const batchEl = document.getElementById('batchId');
    const phEl = document.getElementById('phValue');
    const reasonEl = document.getElementById('changeReason');
    const feedback = document.getElementById('demoFeedback');

    const batch = batchEl.value.trim();
    const ph = phEl.value.trim();
    const reason = reasonEl.value.trim();

    if (!batch || !ph || !reason) {
        feedback.className = 'demo-feedback error';
        feedback.textContent = '21 CFR Part 11 Compliance Rule: Batch ID, pH Result, and Reason for Entry/Change are mandatory before signing.';
        return;
    }

    const now = new Date().toLocaleString('en-IN', { hour12: false });
    const tbody = document.getElementById('auditBody');
    const row = document.createElement('tr');

    const cells = [now, 'S.THAKUR (Verified)', batch, ph, reason];
    cells.forEach((val) => {
        const td = document.createElement('td');
        td.textContent = val;
        row.appendChild(td);
    });

    tbody.prepend(row);
    reasonEl.value = '';
    feedback.className = 'demo-feedback success';
    feedback.textContent = 'Record electronically signed and appended to immutable audit log.';
}

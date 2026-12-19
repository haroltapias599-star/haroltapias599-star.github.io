// ==========================================================================
// Interactividad del Portafolio — Harol Tapias
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. Año actual en el footer
    const yearSpan = document.getElementById('year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // 2. Tema Oscuro / Claro con persistencia
    const root = document.documentElement;
    const themeToggle = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('portfolio-theme');

    if (savedTheme === 'light' || savedTheme === 'dark') {
        root.setAttribute('data-theme', savedTheme);
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', current);
            localStorage.setItem('portfolio-theme', current);
        });
    }

    // 3. Menú móvil
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('is-open');
            navToggle.setAttribute('aria-expanded', String(isOpen));
        });

        navMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('is-open');
                navToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // 4. Botón para copiar correo al portapapeles
    const copyBtn = document.getElementById('copy-email-btn');
    const copyText = document.getElementById('copy-email-text');

    if (copyBtn && copyText) {
        copyBtn.addEventListener('click', async () => {
            const email = copyBtn.getAttribute('data-email') || 'hd.tapiasrada@gmail.com';
            try {
                await navigator.clipboard.writeText(email);
                const original = copyText.textContent;
                copyText.textContent = '¡Correo copiado al portapapeles!';
                setTimeout(() => {
                    copyText.textContent = original;
                }, 2400);
            } catch {
                window.location.href = `mailto:${email}`;
            }
        });
    }

    // 5. Animación al hacer scroll (IntersectionObserver)
    const revealItems = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );

        revealItems.forEach((el) => observer.observe(el));
    } else {
        revealItems.forEach((el) => el.classList.add('is-visible'));
    }

    // 6. Carrusel interactivo de proyectos + Lightbox pantalla completa
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');
    let activeCarouselApi = null;

    document.querySelectorAll('.carousel').forEach((carousel) => {
        const track = carousel.querySelector('.carousel__track');
        const slides = Array.from(carousel.querySelectorAll('.carousel__slide'));
        const prevBtn = carousel.querySelector('.carousel__btn--prev');
        const nextBtn = carousel.querySelector('.carousel__btn--next');
        const expandBtn = carousel.querySelector('.carousel__expand');
        const dotsContainer = carousel.querySelector('.carousel__dots');
        const captionEl = carousel.querySelector('.carousel__caption');

        if (!track || slides.length === 0) return;

        let currentIndex = 0;
        let autoplayTimer = null;
        let touchStartX = 0;

        // Crear puntos indicadores
        const dots = slides.map((_, idx) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = `carousel__dot${idx === 0 ? ' is-active' : ''}`;
            dot.setAttribute('aria-label', `Ver captura ${idx + 1}`);
            dot.addEventListener('click', (e) => {
                e.stopPropagation();
                goToSlide(idx);
            });
            if (dotsContainer) dotsContainer.appendChild(dot);
            return dot;
        });

        function updateLightboxIfOpen() {
            if (!lightbox || !lightbox.classList.contains('is-open') || activeCarouselApi !== api) return;
            const img = slides[currentIndex].querySelector('img');
            const caption = slides[currentIndex].getAttribute('data-caption') || '';
            if (img && lightboxImg) {
                lightboxImg.src = img.src;
                lightboxImg.alt = img.alt;
            }
            if (lightboxCaption) {
                lightboxCaption.textContent = `${currentIndex + 1} / ${slides.length} — ${caption}`;
            }
        }

        function goToSlide(index) {
            currentIndex = (index + slides.length) % slides.length;
            track.style.transform = `translateX(-${currentIndex * 100}%)`;
            dots.forEach((d, i) => d.classList.toggle('is-active', i === currentIndex));
            if (captionEl) {
                captionEl.textContent = slides[currentIndex].getAttribute('data-caption') || '';
            }
            updateLightboxIfOpen();
        }

        const api = {
            next: () => goToSlide(currentIndex + 1),
            prev: () => goToSlide(currentIndex - 1),
            openLightbox: () => {
                if (!lightbox) return;
                activeCarouselApi = api;
                stopAutoplay();
                lightbox.classList.add('is-open');
                lightbox.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
                updateLightboxIfOpen();
            }
        };

        function startAutoplay() {
            stopAutoplay();
            autoplayTimer = setInterval(api.next, 4500);
        }

        function stopAutoplay() {
            if (autoplayTimer) {
                clearInterval(autoplayTimer);
                autoplayTimer = null;
            }
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                api.prev();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                api.next();
            });
        }

        if (expandBtn) {
            expandBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                api.openLightbox();
            });
        }

        slides.forEach((slide) => {
            slide.addEventListener('click', () => api.openLightbox());
        });

        // Soporte táctil (swipe en móvil)
        carousel.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            stopAutoplay();
        }, { passive: true });

        carousel.addEventListener('touchend', (e) => {
            const diff = touchStartX - e.changedTouches[0].screenX;
            if (Math.abs(diff) > 40) {
                if (diff > 0) api.next();
                else api.prev();
            }
            startAutoplay();
        }, { passive: true });

        carousel.addEventListener('mouseenter', stopAutoplay);
        carousel.addEventListener('mouseleave', () => {
            if (!lightbox || !lightbox.classList.contains('is-open')) {
                startAutoplay();
            }
        });

        startAutoplay();
    });

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.remove('is-open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    if (lightbox) {
        lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
            el.addEventListener('click', closeLightbox);
        });

        if (lightboxPrev) {
            lightboxPrev.addEventListener('click', () => activeCarouselApi && activeCarouselApi.prev());
        }

        if (lightboxNext) {
            lightboxNext.addEventListener('click', () => activeCarouselApi && activeCarouselApi.next());
        }

        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('is-open')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight' && activeCarouselApi) activeCarouselApi.next();
            if (e.key === 'ArrowLeft' && activeCarouselApi) activeCarouselApi.prev();
        });

        // Soporte táctil (swipe) dentro del visor pantalla completa en celular
        let lbTouchStartX = 0;
        lightbox.addEventListener('touchstart', (e) => {
            lbTouchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        lightbox.addEventListener('touchend', (e) => {
            if (!lightbox.classList.contains('is-open') || !activeCarouselApi) return;
            const diff = lbTouchStartX - e.changedTouches[0].screenX;
            if (Math.abs(diff) > 40) {
                if (diff > 0) activeCarouselApi.next();
                else activeCarouselApi.prev();
            }
        }, { passive: true });
    }
});

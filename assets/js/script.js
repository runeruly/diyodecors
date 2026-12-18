// Promote non-blocking stylesheets immediately on script execution (CSP-compliant)
document.querySelectorAll('link[data-async-css]').forEach((link) => {
    link.media = 'all';
});

document.addEventListener('DOMContentLoaded', () => {
    // Anti-scrape phone number hydration (keeps raw HTML & JS free of plaintext numbers)
    const encodedContacts = {
        umana: [56, 58, 55, 56, 57, 63, 56, 62, 56, 61, 60],
        deepa: [56, 57, 59, 55, 58, 64, 61, 62, 61, 58, 60]
    };
    const decodeDigits = (key) => {
        const arr = encodedContacts[key];
        return arr ? arr.map((n) => String.fromCharCode(n - 7)).join('') : '';
    };
    const formatPhoneDisplay = (digits) => {
        if (digits.length !== 11) return '';
        return `+${digits[0]} (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
    };

    document.querySelectorAll('[data-phone-text]').forEach((el) => {
        const digits = decodeDigits(el.getAttribute('data-phone-text'));
        if (!digits) return;
        const formatted = formatPhoneDisplay(digits);
        el.textContent = formatted;
        if (el.tagName === 'A') el.setAttribute('href', `tel:+${digits}`);
    });

    document.querySelectorAll('[data-phone-dial]').forEach((el) => {
        const digits = decodeDigits(el.getAttribute('data-phone-dial'));
        if (!digits || el.tagName !== 'A') return;
        el.setAttribute('href', `tel:+${digits}`);
    });

    document.querySelectorAll('[data-wa-contact]').forEach((el) => {
        const digits = decodeDigits(el.getAttribute('data-wa-contact'));
        if (!digits || el.tagName !== 'A') return;
        const msg = el.getAttribute('data-wa-msg') || '';
        const query = msg ? `?text=${encodeURIComponent(msg)}` : '';
        el.setAttribute('href', `https://wa.me/${digits}${query}`);
    });

    // Clean URL Bar: Strip .html extension if visited via a direct .html URL
    if (window.location.pathname.endsWith('.html') && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
        const cleanPath = window.location.pathname
            .replace(/\/index\.html$/, '/')
            .replace(/\.html$/, '');
        window.history.replaceState(null, '', cleanPath + window.location.search + window.location.hash);
    }
    const isFinePointerDevice = window.matchMedia('(pointer: fine)').matches;
    const prefersReducedMotionEarly = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Initialize Lenis Smooth Scroll on desktop fine-pointer devices only
    let lenis;
    if (typeof Lenis !== 'undefined' && isFinePointerDevice && !prefersReducedMotionEarly) {
        lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            wheelMultiplier: 1,
            touchMultiplier: 1.5,
            syncTouch: false
        });

        // Expose to window scope
        window.lenis = lenis;

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    }

    // Header Scroll Effect
    const header = document.querySelector('header');
    
    if (header) {
        if (lenis) {
            lenis.on('scroll', (e) => {
                if (e.scroll > 50) {
                    header.classList.add('scrolled');
                } else {
                    header.classList.remove('scrolled');
                }
            });
        } else {
            window.addEventListener('scroll', () => {
                if (window.scrollY > 50) {
                    header.classList.add('scrolled');
                } else {
                    header.classList.remove('scrolled');
                }
            }, { passive: true });
        }
    }

    // Mobile Menu Toggle & Drawer Accessibility
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const nav = document.querySelector('nav ul');
    const mainEl = document.querySelector('main');
    const footerEl = document.querySelector('footer');
    const contactBarEl = document.querySelector('.mobile-contact-bar');
    const mobileNavMq = window.matchMedia('(max-width: 768px)');

    const syncMobileNavState = (isOpen) => {
        const isMobile = mobileNavMq.matches;
        if (nav) {
            nav.inert = isMobile ? !isOpen : false;
        }
        const inertOutside = isMobile && isOpen;
        [mainEl, footerEl, contactBarEl].forEach((el) => {
            if (el) el.inert = inertOutside;
        });
        document.documentElement.classList.toggle('mobile-nav-open', inertOutside);
        if (lenis) {
            if (inertOutside) {
                lenis.stop();
            } else {
                lenis.start();
            }
        }
    };

    const closeMobileMenu = (restoreFocus = false) => {
        if (!nav || !nav.classList.contains('active')) return;
        nav.classList.remove('active');
        syncMobileNavState(false);
        if (mobileBtn) {
            mobileBtn.setAttribute('aria-expanded', 'false');
            const icon = mobileBtn.querySelector('i');
            if (icon) {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
            if (restoreFocus) {
                mobileBtn.focus();
            }
        }
    };

    syncMobileNavState(false);
    mobileNavMq.addEventListener('change', () => {
        if (!mobileNavMq.matches) {
            closeMobileMenu(false);
        }
        syncMobileNavState(false);
    });

    if (mobileBtn && nav) {
        mobileBtn.addEventListener('click', () => {
            const isActive = nav.classList.toggle('active');
            mobileBtn.setAttribute('aria-expanded', isActive ? 'true' : 'false');
            syncMobileNavState(isActive);
            const icon = mobileBtn.querySelector('i');
            if (icon) {
                if (isActive) {
                    icon.classList.remove('fa-bars');
                    icon.classList.add('fa-times');
                } else {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
            if (isActive) {
                const firstLink = nav.querySelector('a');
                if (firstLink) firstLink.focus();
            }
        });
    }

    // Close mobile menu when clicking outside or pressing Escape
    document.addEventListener('click', (e) => {
        if (nav && nav.classList.contains('active') && mobileBtn && !e.target.closest('nav') && !e.target.closest('.mobile-menu-btn')) {
            closeMobileMenu(false);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav && nav.classList.contains('active')) {
            closeMobileMenu(true);
        }
    });

    // Generate Subtle Floating Diyos Particles (scaled for device capability)
    const floatingContainer = document.querySelector('.floating-diyos');
    if (floatingContainer && !prefersReducedMotionEarly) {
        const particleCount = isFinePointerDevice ? 6 : 3;
        for (let i = 0; i < particleCount; i++) {
            createDiyoParticle(floatingContainer);
        }
    }

    // Smooth Scroll for Anchor Links with Header Offset
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            // Close mobile menu if open
            closeMobileMenu();

            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerHeight = header ? header.offsetHeight : 0;
                if (lenis) {
                    lenis.scrollTo(targetElement, {
                        offset: -headerHeight,
                        duration: 1.2
                    });
                } else {
                    const elementPosition = targetElement.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.scrollY - headerHeight;
                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    // Smooth Scroll to Hash on page load if hash exists
    if (window.location.hash) {
        const hashTarget = document.querySelector(window.location.hash);
        if (hashTarget) {
            setTimeout(() => {
                const headerHeight = header ? header.offsetHeight : 0;
                if (lenis) {
                    lenis.scrollTo(hashTarget, {
                        offset: -headerHeight,
                        duration: 1.5,
                        immediate: false
                    });
                } else {
                    const elementPosition = hashTarget.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.scrollY - headerHeight;
                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            }, 300);
        }
    }

    // Constrain Event Date Picker to Future Dates (Location-Agnostic Local Calendar Date)
    const getLocalTodayIso = () => {
        if (typeof Temporal !== 'undefined' && Temporal.Now && typeof Temporal.Now.plainDateISO === 'function') {
            return Temporal.Now.plainDateISO().toString();
        }
        const now = new Date();
        const year = String(now.getFullYear());
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const dateInput = document.getElementById('date');
    if (dateInput) {
        dateInput.min = getLocalTodayIso();
    }

    // Contact Form Submission (Web3Forms) & Post-Interaction Validation
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        const formStatus = document.getElementById('formStatus');
        const formError = document.getElementById('formError');
        const supportsUserInvalid = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('selector(:user-invalid)');
        const formControls = contactForm.querySelectorAll('.form-control');

        const getOrCreateFieldErrorEl = (field) => {
            if (!field.id) return null;
            const errorId = `${field.id}-error`;
            let errorEl = document.getElementById(errorId);
            if (!errorEl) {
                errorEl = document.createElement('p');
                errorEl.id = errorId;
                errorEl.className = 'field-error-text';
                errorEl.hidden = true;
                field.insertAdjacentElement('afterend', errorEl);
            }
            return errorEl;
        };

        const syncFieldValidity = (field) => {
            const valid = field.validity.valid;
            field.setAttribute('aria-invalid', valid ? 'false' : 'true');
            const errorEl = getOrCreateFieldErrorEl(field);
            if (errorEl) {
                if (!valid) {
                    errorEl.textContent = field.validationMessage || 'Please check this field.';
                    errorEl.hidden = false;
                    field.setAttribute('aria-describedby', errorEl.id);
                } else {
                    errorEl.textContent = '';
                    errorEl.hidden = true;
                    field.removeAttribute('aria-describedby');
                }
            }
            if (!supportsUserInvalid) {
                field.classList.toggle('user-invalid-fallback', !valid);
                field.classList.toggle('user-valid-fallback', valid && Boolean(field.value));
            }
        };

        formControls.forEach((field) => {
            field.addEventListener('blur', () => {
                field.dataset.interacted = 'true';
                syncFieldValidity(field);
            });
            field.addEventListener('input', () => {
                if (field.dataset.interacted === 'true') {
                    syncFieldValidity(field);
                }
            });
            field.addEventListener('change', () => {
                field.dataset.interacted = 'true';
                syncFieldValidity(field);
            });
        });

        contactForm.addEventListener('invalid', (e) => {
            const field = e.target;
            if (field && field.classList && field.classList.contains('form-control')) {
                field.dataset.interacted = 'true';
                syncFieldValidity(field);
            }
        }, true);

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const btn = contactForm.querySelector('button[type="submit"]');
            const originalBtnNodes = btn ? Array.from(btn.childNodes).map((node) => node.cloneNode(true)) : [];

            if (formError) {
                formError.hidden = true;
                formError.textContent = '';
            }
            if (btn) {
                const spinner = document.createElement('span');
                spinner.className = 'spinner';
                spinner.setAttribute('aria-hidden', 'true');
                btn.replaceChildren(spinner, document.createTextNode(' Sending...'));
                btn.disabled = true;
            }
            if (formStatus) {
                formStatus.textContent = 'Sending your inquiry...';
            }

            const formData = new FormData(contactForm);

            const restoreButton = () => {
                if (btn) {
                    btn.replaceChildren(...originalBtnNodes.map((node) => node.cloneNode(true)));
                    btn.disabled = false;
                    btn.style.background = '';
                }
            };

            const showFormError = (message) => {
                restoreButton();
                if (formError) {
                    formError.textContent = message;
                    formError.hidden = false;
                }
                if (formStatus) {
                    formStatus.textContent = message;
                }
            };

            try {
                const response = await fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    body: formData
                });

                const data = await response.json();

                if (data.success) {
                    if (btn) {
                        btn.textContent = 'Message Sent!';
                        btn.style.background = '#28a745';
                    }
                    if (formStatus) {
                        formStatus.textContent = 'Message sent successfully.';
                    }
                    contactForm.reset();
                    formControls.forEach((field) => {
                        delete field.dataset.interacted;
                        field.removeAttribute('aria-invalid');
                        field.removeAttribute('aria-describedby');
                        field.classList.remove('user-invalid-fallback', 'user-valid-fallback');
                        const errorEl = field.id ? document.getElementById(`${field.id}-error`) : null;
                        if (errorEl) {
                            errorEl.textContent = '';
                            errorEl.hidden = true;
                        }
                    });

                    // Transition form to success message
                    setTimeout(() => {
                        contactForm.style.transition = 'opacity 0.4s ease';
                        contactForm.style.opacity = '0';

                        setTimeout(() => {
                            contactForm.style.display = 'none';
                            const successMsg = document.getElementById('formSuccess');
                            if (successMsg) {
                                successMsg.style.display = 'block';
                                successMsg.style.opacity = '0';
                                successMsg.style.transition = 'opacity 0.4s ease';
                                // Trigger reflow
                                successMsg.offsetHeight;
                                successMsg.style.opacity = '1';
                                successMsg.focus();
                            }
                        }, 400);
                    }, 800);
                } else {
                    const fallbackPhone = formatPhoneDisplay(decodeDigits('umana'));
                    showFormError(`We could not send your inquiry right now. Your details are still here—please try again, or call/WhatsApp us at ${fallbackPhone}.`);
                }
            } catch (error) {
                const fallbackPhone = formatPhoneDisplay(decodeDigits('umana'));
                showFormError(`Network error—we could not reach our server. Check your connection and try again, or call/WhatsApp us at ${fallbackPhone}.`);
            }
        });
    }

    // Enhanced Hero Image Slider with Manual Dots, Prev/Next Arrows, Live Counter & Touch Swipe
    const heroSection = document.querySelector('.hero');
    const heroSlides = document.querySelectorAll('.hero-slide');
    const heroPrev = document.querySelector('.hero-prev');
    const heroNext = document.querySelector('.hero-next');
    const heroDots = document.querySelectorAll('.hero-dot');
    const heroCounter = document.querySelector('.hero-slide-counter');
    
    if (heroSlides.length > 0) {
        let currentHeroSlide = 0;
        let heroInterval;
        const totalSlidesStr = String(heroSlides.length).padStart(2, '0');

        const ensureHeroSlideBg = (slide) => {
            if (slide && slide.dataset.bg) {
                slide.style.backgroundImage = `url('${slide.dataset.bg}')`;
                delete slide.dataset.bg;
            }
        };

        const setHeroSlide = (index) => {
            heroSlides.forEach(s => s.classList.remove('active'));
            heroDots.forEach(d => {
                d.classList.remove('active');
                d.setAttribute('aria-current', 'false');
            });

            currentHeroSlide = (index + heroSlides.length) % heroSlides.length;

            ensureHeroSlideBg(heroSlides[currentHeroSlide]);
            ensureHeroSlideBg(heroSlides[(currentHeroSlide + 1) % heroSlides.length]);

            heroSlides[currentHeroSlide].classList.add('active');
            if (heroDots[currentHeroSlide]) {
                heroDots[currentHeroSlide].classList.add('active');
                heroDots[currentHeroSlide].setAttribute('aria-current', 'true');
            }
            if (heroCounter) {
                const currentStr = String(currentHeroSlide + 1).padStart(2, '0');
                heroCounter.textContent = `${currentStr} / ${totalSlidesStr}`;
            }
        };

        // Pre-warm remaining hero slides after initial page load completes
        window.addEventListener('load', () => {
            setTimeout(() => {
                heroSlides.forEach(ensureHeroSlideBg);
            }, 1800);
        }, { once: true });

        const startHeroTimer = () => {
            heroInterval = setInterval(() => {
                setHeroSlide(currentHeroSlide + 1);
            }, 6500);
        };

        const resetHeroTimer = () => {
            clearInterval(heroInterval);
            startHeroTimer();
        };

        if (heroPrev) {
            heroPrev.addEventListener('click', () => {
                setHeroSlide(currentHeroSlide - 1);
                resetHeroTimer();
            });
        }
        if (heroNext) {
            heroNext.addEventListener('click', () => {
                setHeroSlide(currentHeroSlide + 1);
                resetHeroTimer();
            });
        }

        heroDots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                setHeroSlide(index);
                resetHeroTimer();
            });
        });

        // Mobile Touch Swipe Support for Hero Slider
        if (heroSection) {
            let touchStartX = 0;
            let touchStartY = 0;
            heroSection.addEventListener('touchstart', (e) => {
                if (e.touches.length === 1) {
                    touchStartX = e.touches[0].clientX;
                    touchStartY = e.touches[0].clientY;
                }
            }, { passive: true });

            heroSection.addEventListener('touchend', (e) => {
                if (e.changedTouches.length === 1) {
                    const deltaX = e.changedTouches[0].clientX - touchStartX;
                    const deltaY = e.changedTouches[0].clientY - touchStartY;
                    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
                        if (deltaX < 0) {
                            setHeroSlide(currentHeroSlide + 1);
                        } else {
                            setHeroSlide(currentHeroSlide - 1);
                        }
                        resetHeroTimer();
                    }
                }
            }, { passive: true });
        }

        startHeroTimer();
    }

    // Testimonials Sliding Carousel
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    const testimonialPrev = document.querySelector('.prev-testimonial');
    const testimonialNext = document.querySelector('.next-testimonial');
    const testimonialDots = document.querySelectorAll('.testimonial-dot');
    
    if (testimonialCards.length > 0) {
        let currentTestimonial = 0;
        let testimonialInterval;

        const setTestimonial = (index) => {
            testimonialCards.forEach(c => c.classList.remove('active'));
            testimonialDots.forEach(d => d.classList.remove('active'));

            currentTestimonial = (index + testimonialCards.length) % testimonialCards.length;

            testimonialCards[currentTestimonial].classList.add('active');
            if (testimonialDots[currentTestimonial]) {
                testimonialDots[currentTestimonial].classList.add('active');
            }
        };

        const startTestimonialTimer = () => {
            testimonialInterval = setInterval(() => {
                setTestimonial(currentTestimonial + 1);
            }, 6000);
        };

        const resetTestimonialTimer = () => {
            clearInterval(testimonialInterval);
            startTestimonialTimer();
        };

        if (testimonialPrev) {
            testimonialPrev.addEventListener('click', () => {
                setTestimonial(currentTestimonial - 1);
                resetTestimonialTimer();
            });
        }

        if (testimonialNext) {
            testimonialNext.addEventListener('click', () => {
                setTestimonial(currentTestimonial + 1);
                resetTestimonialTimer();
            });
        }

        testimonialDots.forEach((dot, idx) => {
            dot.addEventListener('click', () => {
                setTestimonial(idx);
                resetTestimonialTimer();
            });
        });

        startTestimonialTimer();
    }

    // ScrollSpy: Update active link based on scroll position (optimized with cached offsets)
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('nav ul li a');

    if (sections.length > 0 && navLinks.length > 0) {
        let sectionPositions = [];

        const cacheSectionPositions = () => {
            const headerHeight = header ? header.offsetHeight : 0;
            sectionPositions = Array.from(sections).map(section => {
                return {
                    id: section.getAttribute('id'),
                    top: section.offsetTop - headerHeight - 20
                };
            });
        };

        // Cache positions initially and on resize to avoid scroll layout thrashing
        cacheSectionPositions();
        window.addEventListener('resize', cacheSectionPositions, { passive: true });

        const updateActiveLink = (scrollY) => {
            let current = '';
            for (let i = 0; i < sectionPositions.length; i++) {
                if (scrollY >= sectionPositions[i].top) {
                    current = sectionPositions[i].id;
                }
            }

            navLinks.forEach(link => {
                const href = link.getAttribute('href');
                if (href === `#${current}` || href.endsWith(`#${current}`)) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            });
        };

        // Bind scroll updates to Lenis or fallback to passive window scroll
        if (lenis) {
            lenis.on('scroll', (e) => {
                updateActiveLink(e.scroll);
            });
        } else {
            window.addEventListener('scroll', () => {
                updateActiveLink(window.scrollY);
            }, { passive: true });
        }
    }

    // Setup Scroll Reveal Animations (reveal once, skip spatial reveals under reduced motion)
    if ('IntersectionObserver' in window && !prefersReducedMotionEarly) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.08,
            rootMargin: '0px 0px -40px 0px'
        });

        // 1. Observe Section Headers (fade-up reveal)
        document.querySelectorAll('.section-header').forEach(header => {
            header.classList.add('reveal-up');
            revealObserver.observe(header);
        });

        // 2. Observe Grid Cards with staggered transition-delays
        const staggeredContainers = document.querySelectorAll('.services-grid, .founders-grid, .portfolio-grid, .how-steps, .prestige-pillars, .featured-portfolio-grid, .included-grid');
        staggeredContainers.forEach(container => {
            const items = container.children;
            Array.from(items).forEach((item, index) => {
                item.classList.add('reveal-up');
                item.style.transitionDelay = `${index * 0.06}s`;
                revealObserver.observe(item);
            });
        });

        // 3. Observe Left/Right side columns
        document.querySelectorAll('.about-logo, .contact-info').forEach(el => {
            el.classList.add('reveal-left');
            revealObserver.observe(el);
        });

        document.querySelectorAll('.about-text, .contact-form').forEach(el => {
            el.classList.add('reveal-right');
            revealObserver.observe(el);
        });

        // 4. Observe CTA & Testimonials sections (scale reveal)
        document.querySelectorAll('.cta h2, .cta p, .cta .btn, .testimonials-carousel-wrapper').forEach((el, index) => {
            el.classList.add('reveal-scale');
            el.style.transitionDelay = `${index * 0.08}s`;
            revealObserver.observe(el);
        });

        // 5. Observe Showcase & Gallery Photos (Curtain Clip-Path Reveal)
        document.querySelectorAll('.service-detail-image, .service-gallery-item, .featured-work-card:not(.hotspot-card)').forEach((el, index) => {
            el.classList.add('curtain-reveal');
            el.style.transitionDelay = `${(index % 2) * 0.12}s`;
            revealObserver.observe(el);
        });
    }

    // Filterable Portfolio Grid & Category Tabs
    const filterBtns = document.querySelectorAll('.filter-btn');
    const portfolioCards = document.querySelectorAll('.portfolio-card');
    const lightbox = document.getElementById('portfolioLightbox');
    
    if (filterBtns.length > 0 && portfolioCards.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => {
                    b.classList.remove('active');
                    b.setAttribute('aria-pressed', 'false');
                });
                btn.classList.add('active');
                btn.setAttribute('aria-pressed', 'true');
                
                const filter = btn.getAttribute('data-filter');
                
                portfolioCards.forEach(card => {
                    const category = card.getAttribute('data-category');
                    if (filter === 'all' || category === filter) {
                        card.style.display = 'block';
                        setTimeout(() => { card.style.opacity = '1'; card.style.transform = 'scale(1)'; }, 50);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'scale(0.9)';
                        setTimeout(() => { card.style.display = 'none'; }, 300);
                    }
                });
            });
        });
    }

    // Native <dialog> Modal Lightbox Controller
    if (lightbox && portfolioCards.length > 0) {
        const lightboxImage = document.getElementById('lightboxImage');
        const lightboxTag = document.getElementById('lightboxTag');
        const lightboxTitle = document.getElementById('lightboxTitle');
        const lightboxLocation = document.getElementById('lightboxLocation');
        const lightboxDesc = document.getElementById('lightboxDesc');
        const lightboxClose = lightbox.querySelector('.lightbox-close');
        const lightboxPrev = lightbox.querySelector('.lightbox-prev');
        const lightboxNext = lightbox.querySelector('.lightbox-next');
        const lightboxBookBtn = document.getElementById('lightboxBookBtn');

        let currentLightboxIndex = 0;
        let visibleSlides = [];

        const serviceParamMap = {
            'traditional': 'pasni',
            'graduations': 'graduations',
            'weddings': 'weddings',
            'birthdays': 'birthdays'
        };

        const getCardPhotos = (card) => {
            const raw = card.getAttribute('data-photos');
            if (raw) {
                try {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
                } catch {}
            }
            return [{
                src: card.getAttribute('data-image') || '',
                caption: '',
                pos: ''
            }];
        };

        const setCardPhoto = (card, nextIndex) => {
            const photos = getCardPhotos(card);
            if (photos.length <= 1) return;
            const idx = (nextIndex + photos.length) % photos.length;
            const photo = photos[idx];
            card.dataset.activePhoto = String(idx);

            const img = card.querySelector('.portfolio-img-wrap img');
            if (img && photo.src) {
                if (photo.srcset) {
                    img.srcset = photo.srcset;
                } else {
                    img.removeAttribute('srcset');
                }
                img.src = photo.src;
                img.alt = photo.caption || card.getAttribute('data-title') || 'Portfolio Image';
                img.style.objectPosition = photo.pos || 'center center';
            }
            const counter = card.querySelector('.card-photo-counter');
            if (counter) counter.textContent = `${idx + 1} / ${photos.length}`;

            const dots = card.querySelectorAll('.card-photo-dot');
            dots.forEach((dot, i) => dot.classList.toggle('active', i === idx));
        };

        const buildVisibleSlides = () => {
            visibleSlides = [];
            portfolioCards.forEach((card) => {
                if (card.style.display === 'none') return;
                const photos = getCardPhotos(card);
                photos.forEach((photo, photoIndex) => {
                    visibleSlides.push({ card, photo, photoIndex, photoCount: photos.length });
                });
            });
        };

        const openLightbox = (slideIndex) => {
            buildVisibleSlides();
            if (visibleSlides.length === 0) return;

            currentLightboxIndex = (slideIndex + visibleSlides.length) % visibleSlides.length;
            const current = visibleSlides[currentLightboxIndex] || visibleSlides[0];
            const targetCard = current.card;
            const cardTitle = targetCard.getAttribute('data-title') || '';

            if (lightboxImage) {
                lightboxImage.src = current.photo.src || targetCard.getAttribute('data-image') || '';
                lightboxImage.alt = current.photo.caption || (cardTitle ? `${cardTitle} portfolio decoration` : 'Portfolio Image');
                lightboxImage.style.objectPosition = current.photo.pos || 'center center';
            }
            if (lightboxTag) {
                const rawTag = targetCard.querySelector('.portfolio-tag')?.textContent || 'Event';
                lightboxTag.textContent = rawTag.split('•')[0].trim();
            }
            if (lightboxTitle) lightboxTitle.textContent = cardTitle;

            const lightboxPhotoCaption = document.getElementById('lightboxPhotoCaption');
            if (lightboxPhotoCaption) {
                if (current.photoCount > 1) {
                    const captionSuffix = current.photo.caption ? ` \u2022 ${current.photo.caption}` : '';
                    lightboxPhotoCaption.textContent = `Photo ${current.photoIndex + 1} of ${current.photoCount}${captionSuffix}`;
                    lightboxPhotoCaption.hidden = false;
                } else {
                    lightboxPhotoCaption.textContent = '';
                    lightboxPhotoCaption.hidden = true;
                }
            }

            if (lightboxLocation) {
                lightboxLocation.textContent = '';
                const pinIcon = document.createElement('i');
                pinIcon.className = 'fas fa-map-marker-alt text-gold';
                pinIcon.setAttribute('aria-hidden', 'true');
                lightboxLocation.appendChild(pinIcon);
                lightboxLocation.appendChild(document.createTextNode(` ${targetCard.getAttribute('data-location') || ''}`));
            }
            if (lightboxDesc) lightboxDesc.textContent = targetCard.getAttribute('data-desc') || '';
            const lightboxAiNote = document.getElementById('lightboxAiNote');
            if (lightboxAiNote) {
                lightboxAiNote.hidden = targetCard.getAttribute('data-ai-concept') !== 'true';
            }

            const category = targetCard.getAttribute('data-category') || '';
            const serviceParam = targetCard.getAttribute('data-service') || serviceParamMap[category];
            if (lightboxBookBtn) {
                lightboxBookBtn.href = serviceParam ? `contact?service=${serviceParam}` : 'contact';
            }

            const wasOpen = lightbox.open || lightbox.hasAttribute('open');
            if (typeof lightbox.showModal === 'function') {
                if (!lightbox.open) lightbox.showModal();
            } else {
                lightbox.setAttribute('open', '');
            }
            if (lenis) lenis.stop();
            if (!wasOpen && lightboxClose) lightboxClose.focus();
        };

        const closeLightbox = () => {
            if (typeof lightbox.close === 'function' && lightbox.open) {
                lightbox.close();
            } else {
                lightbox.removeAttribute('open');
                if (lenis) lenis.start();
            }
        };

        lightbox.addEventListener('close', () => {
            if (lenis) lenis.start();
        });

        // Light-dismiss fallback for browsers without closedby="any" (e.g., Safari)
        if (!('closedBy' in HTMLDialogElement.prototype)) {
            lightbox.addEventListener('click', (e) => {
                if (e.target === lightbox || !e.target.closest('.lightbox-content')) {
                    closeLightbox();
                }
            });
        }

        portfolioCards.forEach((card) => {
            const prevBtn = card.querySelector('.card-photo-prev');
            const nextBtn = card.querySelector('.card-photo-next');
            if (prevBtn) {
                prevBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const cur = Number(card.dataset.activePhoto || 0);
                    setCardPhoto(card, cur - 1);
                });
            }
            if (nextBtn) {
                nextBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const cur = Number(card.dataset.activePhoto || 0);
                    setCardPhoto(card, cur + 1);
                });
            }

            card.addEventListener('click', (e) => {
                if (e.target.closest('.ai-concept-badge, .card-photo-nav')) return;
                buildVisibleSlides();
                const activePhotoIdx = Number(card.dataset.activePhoto || 0);
                const targetSlideIdx = visibleSlides.findIndex(
                    (s) => s.card === card && s.photoIndex === activePhotoIdx
                );
                openLightbox(targetSlideIdx >= 0 ? targetSlideIdx : 0);
            });

            card.addEventListener('keydown', (e) => {
                if (e.target.closest('.ai-concept-badge, .card-photo-nav')) return;
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    card.click();
                }
            });
        });

        if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

        if (lightboxPrev) {
            lightboxPrev.addEventListener('click', (e) => {
                e.stopPropagation();
                buildVisibleSlides();
                openLightbox(currentLightboxIndex - 1);
            });
        }

        if (lightboxNext) {
            lightboxNext.addEventListener('click', (e) => {
                e.stopPropagation();
                buildVisibleSlides();
                openLightbox(currentLightboxIndex + 1);
            });
        }

        document.addEventListener('keydown', (e) => {
            const isOpen = lightbox.open || lightbox.hasAttribute('open');
            if (isOpen) {
                if (e.key === 'ArrowRight' && lightboxNext) lightboxNext.click();
                if (e.key === 'ArrowLeft' && lightboxPrev) lightboxPrev.click();
                if (e.key === 'Escape' && typeof lightbox.showModal !== 'function') closeLightbox();
            }
        });

        // Mobile Touch Swipe Support for Portfolio Lightbox
        let lbTouchStartX = 0;
        let lbTouchStartY = 0;
        lightbox.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                lbTouchStartX = e.touches[0].clientX;
                lbTouchStartY = e.touches[0].clientY;
            }
        }, { passive: true });

        lightbox.addEventListener('touchend', (e) => {
            if (e.changedTouches.length === 1) {
                const deltaX = e.changedTouches[0].clientX - lbTouchStartX;
                const deltaY = e.changedTouches[0].clientY - lbTouchStartY;
                if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
                    buildVisibleSlides();
                    if (visibleSlides.length === 0) return;
                    if (deltaX < 0) {
                        openLightbox((currentLightboxIndex + 1) % visibleSlides.length);
                    } else {
                        openLightbox((currentLightboxIndex - 1 + visibleSlides.length) % visibleSlides.length);
                    }
                }
            }
        }, { passive: true });
    }

    // Custom Event Type Toggle, Dynamic Vision Placeholder & URL Query Param Auto-select
    const eventSelect = document.getElementById('event');
    const customEventGroup = document.getElementById('custom-event-group');
    const customEventInput = document.getElementById('custom_event');
    const messageInput = document.getElementById('message');

    const visionPlaceholders = {
        'wedding': 'E.g., Mandap preferences, stage backdrop style, color theme (gold, crimson, pastel), bridal entry walkway, floral choices...',
        'birthday': 'E.g., Birthday theme (balloon arch, floral backdrop, character theme), cake table setup, photo booth backdrop...',
        'babyshower': 'E.g., Theme (Oh Baby, teddy bear, cloud/floral), gender hints, dessert table setup, photo backdrop...',
        'gender_reveal': 'E.g., Reveal surprise mechanism, balloon box/arch, pink & blue color scheme, dessert table setup...',
        'graduation': 'E.g., School/university colors, photo backdrop with year, marquee numbers, balloon garland style...',
        'pasni': 'E.g., Rice feeding ceremonial stage setup, traditional red/gold color accents, cushion seating, thali backdrop...',
        'bartabanda': 'E.g., Sacred thread ceremony stage setup, mandap/puja backdrop, traditional brass diyos, family seating layout...',
        'gunyo_cholo': 'E.g., Coming of age celebration stage, red & gold traditional fabric drapery, photo booth, floral backdrop...',
        'diwali': 'E.g., Traditional marigold garlands, brass diyo arrangements, rangoli decor setup, festive lighting...',
        'pujas': 'E.g., Puja altar/stage setup, specific floral garlands, traditional copper/brass diyos, sacred cloth drapery...',
        'anniversaries': 'E.g., Milestone theme (Silver, Gold, Diamond), romantic candlelit decor, photo memory wall...',
        'dance_choreography': 'E.g., Dance style (Bollywood, Nepali traditional, Sangeet group dance), number of songs, rehearsal timeline...',
        'other': 'Tell us more about your design vision, preferred colors, traditional requirements, or any questions you have for us...'
    };

    function updateVisionPlaceholder() {
        if (!messageInput) return;
        const selectedEvent = eventSelect.value;
        if (selectedEvent && visionPlaceholders[selectedEvent]) {
            messageInput.placeholder = visionPlaceholders[selectedEvent];
        } else {
            messageInput.placeholder = 'Tell us more about your design vision, preferred colors, traditional requirements (Mandap, Pasni, etc.), or questions...';
        }
    }

    if (eventSelect) {
        eventSelect.addEventListener('change', () => {
            if (customEventGroup && customEventInput) {
                if (eventSelect.value === 'other') {
                    customEventGroup.style.display = 'block';
                    customEventInput.required = true;
                    customEventInput.focus();
                } else {
                    customEventGroup.style.display = 'none';
                    customEventInput.required = false;
                    customEventInput.value = '';
                }
            }
            updateVisionPlaceholder();
        });

        // Contact Form URL Query Parameter Pre-selection (e.g. contact.html?service=gunyo-cholo)
        const urlParams = new URLSearchParams(window.location.search);
        const serviceParam = urlParams.get('service');
        if (serviceParam) {
            const serviceMapping = {
                'weddings': 'wedding',
                'wedding': 'wedding',
                'birthdays': 'birthday',
                'birthday': 'birthday',
                'babyshower': 'babyshower',
                'gender-reveal': 'gender_reveal',
                'graduations': 'graduation',
                'graduation': 'graduation',
                'pasni': 'pasni',
                'bartabanda': 'bartabanda',
                'gunyo-cholo': 'gunyo_cholo',
                'gunyo_cholo': 'gunyo_cholo',
                'diwali': 'diwali',
                'pujas': 'pujas',
                'anniversaries': 'anniversaries',
                'dance': 'dance_choreography'
            };

            const targetValue = serviceMapping[serviceParam.toLowerCase()];
            if (targetValue) {
                eventSelect.value = targetValue;
                eventSelect.dispatchEvent(new Event('change'));
            }
        }
    }

    // ==========================================================================
    // Services Category Filters & Carousel Controller (Arrows & Dots for Mobile/Tablet)
    // ==========================================================================
    const servicesGrid = document.querySelector('.services-grid');
    const servicesPrevBtn = document.querySelector('.services-prev');
    const servicesNextBtn = document.querySelector('.services-next');
    const servicesDotsContainer = document.querySelector('.services-dots');
    const serviceFilterBtns = document.querySelectorAll('.service-filter-btn');

    if (servicesGrid) {
        const allServiceCards = Array.from(servicesGrid.querySelectorAll('.service-card'));
        const getVisibleServiceCards = () => allServiceCards.filter(card => !card.classList.contains('is-filtered-out'));

        const syncActiveServiceDot = (targetCard) => {
            if (!servicesDotsContainer || !targetCard) return;
            const visibleCards = getVisibleServiceCards();
            const targetIndex = visibleCards.indexOf(targetCard);
            if (targetIndex < 0) return;
            const dots = servicesDotsContainer.querySelectorAll('.services-dot');
            dots.forEach((dot, idx) => {
                const isActive = idx === targetIndex;
                dot.classList.toggle('active', isActive);
                dot.setAttribute('aria-current', isActive ? 'true' : 'false');
            });
        };

        // Generate pagination dots for visible cards
        const renderServiceDots = () => {
            if (!servicesDotsContainer) return;
            const visibleCards = getVisibleServiceCards();
            const dots = visibleCards.map((card, idx) => {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.classList.add('services-dot');
                if (idx === 0) dot.classList.add('active');
                dot.setAttribute('data-index', idx);
                dot.setAttribute('aria-current', idx === 0 ? 'true' : 'false');
                dot.setAttribute('aria-label', `Go to service ${idx + 1}`);

                dot.addEventListener('click', () => {
                    syncActiveServiceDot(card);
                    const targetLeft = card.offsetLeft - (servicesGrid.clientWidth - card.offsetWidth) / 2;
                    servicesGrid.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
                });
                return dot;
            });
            servicesDotsContainer.replaceChildren(...dots);
        };

        const servicesWrapper = servicesGrid.closest('.services-carousel-wrapper');
        const markServicesSwiped = () => {
            if (servicesWrapper) servicesWrapper.classList.add('has-swiped');
            servicesGrid.classList.remove('is-swipe-peeking');
        };

        servicesGrid.addEventListener('touchstart', markServicesSwiped, { passive: true, once: true });
        servicesGrid.addEventListener('pointerdown', markServicesSwiped, { passive: true, once: true });
        if (servicesNextBtn) servicesNextBtn.addEventListener('click', markServicesSwiped, { once: true });
        if (servicesPrevBtn) servicesPrevBtn.addEventListener('click', markServicesSwiped, { once: true });

        // Subtle one-time horizontal peek nudge on mobile when Services enters view
        if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const swipePeekObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const isHorizontalScroll = servicesGrid.scrollWidth > servicesGrid.clientWidth + 20;
                    const alreadySwiped = servicesWrapper && servicesWrapper.classList.contains('has-swiped');
                    if (isHorizontalScroll && !alreadySwiped && servicesGrid.scrollLeft < 10) {
                        servicesGrid.classList.add('is-swipe-peeking');
                        setTimeout(() => servicesGrid.classList.remove('is-swipe-peeking'), 1500);
                    }
                    observer.disconnect();
                });
            }, { threshold: 0.35 });
            swipePeekObserver.observe(servicesGrid);
        }

        renderServiceDots();

        // Category Filter Pill Clicks
        if (serviceFilterBtns.length > 0) {
            serviceFilterBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    serviceFilterBtns.forEach(b => {
                        b.classList.remove('active');
                        b.setAttribute('aria-pressed', 'false');
                    });
                    btn.classList.add('active');
                    btn.setAttribute('aria-pressed', 'true');

                    const selectedCategory = btn.getAttribute('data-service-filter');

                    allServiceCards.forEach(card => {
                        const cardCat = card.getAttribute('data-service-category');
                        if (selectedCategory === 'all' || cardCat === selectedCategory) {
                            card.classList.remove('is-filtered-out');
                            card.classList.add('revealed');
                        } else {
                            card.classList.add('is-filtered-out');
                        }
                    });

                    servicesGrid.scrollTo({ left: 0, behavior: 'smooth' });
                    renderServiceDots();
                });
            });
        }

        // Arrow navigation
        const getScrollStep = () => {
            const visibleCards = getVisibleServiceCards();
            if (visibleCards.length > 0) {
                const style = window.getComputedStyle(visibleCards[0]);
                const margin = parseFloat(style.marginRight) || 16;
                return visibleCards[0].offsetWidth + margin;
            }
            return 300;
        };

        if (servicesPrevBtn) {
            servicesPrevBtn.addEventListener('click', () => {
                servicesGrid.scrollBy({ left: -getScrollStep(), behavior: 'smooth' });
            });
        }

        if (servicesNextBtn) {
            servicesNextBtn.addEventListener('click', () => {
                servicesGrid.scrollBy({ left: getScrollStep(), behavior: 'smooth' });
            });
        }

        // Active dot sync via native scrollsnapchange (with scroll+rAF fallback)
        if ('onscrollsnapchange' in HTMLElement.prototype) {
            servicesGrid.addEventListener('scrollsnapchange', (e) => {
                if (e.snapTargetInline) {
                    syncActiveServiceDot(e.snapTargetInline);
                }
            });
        } else {
            let isTicking = false;
            servicesGrid.addEventListener('scroll', () => {
                if (!isTicking) {
                    window.requestAnimationFrame(() => {
                        const visibleCards = getVisibleServiceCards();
                        if (servicesDotsContainer && visibleCards.length > 0) {
                            const dots = servicesDotsContainer.querySelectorAll('.services-dot');
                            const gridRect = servicesGrid.getBoundingClientRect();
                            const gridCenter = gridRect.left + gridRect.width / 2;

                            let closestIndex = 0;
                            let minDistance = Infinity;

                            visibleCards.forEach((card, idx) => {
                                const cardRect = card.getBoundingClientRect();
                                const cardCenter = cardRect.left + cardRect.width / 2;
                                const distance = Math.abs(cardCenter - gridCenter);

                                if (distance < minDistance) {
                                    minDistance = distance;
                                    closestIndex = idx;
                                }
                            });

                            dots.forEach((dot, idx) => {
                                const isActive = idx === closestIndex;
                                dot.classList.toggle('active', isActive);
                                dot.setAttribute('aria-current', isActive ? 'true' : 'false');
                            });
                        }
                        isTicking = false;
                    });
                    isTicking = true;
                }
            }, { passive: true });
        }
    }

    // ==========================================================================
    // Interactive Stage Hotspot Showcase Controller
    // ==========================================================================
    const hotspotPins = document.querySelectorAll('.hotspot-pin');
    const hotspotPills = document.querySelectorAll('.hotspot-pill-btn');
    const hotspotPanels = document.querySelectorAll('.hotspot-detail-item');

    if (hotspotPins.length > 0 && hotspotPanels.length > 0) {
        const activateHotspot = (indexStr) => {
            hotspotPins.forEach((pin) => {
                pin.classList.toggle('active', pin.getAttribute('data-hotspot-index') === indexStr);
            });
            hotspotPills.forEach((pill) => {
                const isMatch = pill.getAttribute('data-hotspot-index') === indexStr;
                pill.classList.toggle('active', isMatch);
                pill.setAttribute('aria-selected', isMatch ? 'true' : 'false');
                pill.setAttribute('tabindex', isMatch ? '0' : '-1');
            });
            hotspotPanels.forEach((panel) => {
                panel.classList.toggle('active', panel.getAttribute('data-hotspot-panel') === indexStr);
            });
        };

        hotspotPins.forEach((pin) => {
            pin.addEventListener('click', (e) => {
                e.stopPropagation();
                activateHotspot(pin.getAttribute('data-hotspot-index'));
            });
        });

        const hotspotPillList = Array.from(hotspotPills);
        hotspotPillList.forEach((pill, idx) => {
            pill.addEventListener('click', (e) => {
                e.stopPropagation();
                activateHotspot(pill.getAttribute('data-hotspot-index'));
            });
            pill.addEventListener('keydown', (e) => {
                let targetIdx = null;
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    targetIdx = (idx + 1) % hotspotPillList.length;
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    targetIdx = (idx - 1 + hotspotPillList.length) % hotspotPillList.length;
                } else if (e.key === 'Home') {
                    targetIdx = 0;
                } else if (e.key === 'End') {
                    targetIdx = hotspotPillList.length - 1;
                }
                if (targetIdx !== null) {
                    e.preventDefault();
                    const targetPill = hotspotPillList[targetIdx];
                    activateHotspot(targetPill.getAttribute('data-hotspot-index'));
                    targetPill.focus();
                }
            });
        });
    }

    // ==========================================================================
    // Candlelit Card Spotlight (Desktop)
    // ==========================================================================
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    const spotlightCards = document.querySelectorAll('.spotlight-card');
    if (spotlightCards.length > 0 && isFinePointer) {
        spotlightCards.forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);
            }, { passive: true });
        });
    }

    // ==========================================================================
    // Top Golden Scroll Progress Thread & Subtle Parallax Fallback
    // ==========================================================================
    const progressBar = document.querySelector('.scroll-progress-bar');
    const parallaxContainers = document.querySelectorAll('.curtain-reveal');
    const supportsScrollTimeline = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timeline', 'scroll()');
    const supportsViewTimeline = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
    let cachedMaxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
    let cachedViewportHeight = window.innerHeight;

    const updateScrollMetrics = () => {
        cachedViewportHeight = window.innerHeight;
        cachedMaxScroll = Math.max(document.documentElement.scrollHeight - cachedViewportHeight, 0);
    };
    if (!supportsScrollTimeline || !supportsViewTimeline) {
        window.addEventListener('resize', updateScrollMetrics, { passive: true });
        window.addEventListener('load', updateScrollMetrics, { once: true });
    }

    let scrollFramePending = false;
    let pendingScrollY = window.scrollY;

    const applyVisualScroll = (scrollY) => {
        // 1. Update Top Gold Scroll Progress Bar (fallback when CSS Scroll-Driven Animations are unsupported)
        if (progressBar && !supportsScrollTimeline) {
            const ratio = cachedMaxScroll > 0 ? Math.min(Math.max(scrollY / cachedMaxScroll, 0), 1) : 0;
            progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
        }

        if (prefersReducedMotion) return;

        // 2. Subtle Vertical Parallax on Curtain-Reveal Images (fallback when ViewTimeline is unsupported)
        if (!supportsViewTimeline && isFinePointer && parallaxContainers.length > 0) {
            const viewportHalf = cachedViewportHeight / 2;
            parallaxContainers.forEach((container) => {
                const rect = container.getBoundingClientRect();
                if (rect.bottom > 0 && rect.top < cachedViewportHeight) {
                    const centerOffset = (rect.top + rect.height / 2 - viewportHalf) / viewportHalf;
                    const shiftY = (centerOffset * -10).toFixed(1);
                    container.style.setProperty('--parallax-y', `${shiftY}px`);
                }
            });
        }
    };

    const needsVisualScroll = !supportsScrollTimeline || (!prefersReducedMotion && !supportsViewTimeline && isFinePointer && parallaxContainers.length > 0);

    if (needsVisualScroll) {
        const handleVisualScroll = (scrollY) => {
            pendingScrollY = scrollY;
            if (!scrollFramePending) {
                scrollFramePending = true;
                window.requestAnimationFrame(() => {
                    applyVisualScroll(pendingScrollY);
                    scrollFramePending = false;
                });
            }
        };

        if (lenis) {
            lenis.on('scroll', (e) => {
                handleVisualScroll(e.scroll);
            });
        } else {
            window.addEventListener('scroll', () => {
                handleVisualScroll(window.scrollY);
            }, { passive: true });
        }
        applyVisualScroll(window.scrollY);
    }

    // AI Concept Preview Disclaimer Native <dialog>
    const aiDialog = document.getElementById('aiConceptDialog');
    const aiBadges = document.querySelectorAll('.ai-concept-badge');
    if (aiDialog && aiBadges.length > 0) {
        const aiSubtitle = document.getElementById('aiConceptSubtitle');
        const aiBookBtn = document.getElementById('aiConceptBookBtn');
        const aiCloseBtn = aiDialog.querySelector('.ai-concept-close');

        const openAiDialog = (badge) => {
            const label = badge.getAttribute('data-ai-concept') || '';
            const svc = badge.getAttribute('data-ai-service') || '';
            if (aiSubtitle) {
                aiSubtitle.textContent = label ? `Shown for: ${label}` : '';
                aiSubtitle.hidden = !label;
            }
            if (aiBookBtn) {
                aiBookBtn.href = svc ? `contact?service=${svc}` : 'contact';
            }
            if (typeof aiDialog.showModal === 'function') {
                if (!aiDialog.open) aiDialog.showModal();
            } else {
                aiDialog.setAttribute('open', '');
            }
            if (lenis) lenis.stop();
        };

        const closeAiDialog = () => {
            if (typeof aiDialog.close === 'function' && aiDialog.open) {
                aiDialog.close();
            } else {
                aiDialog.removeAttribute('open');
                if (lenis) lenis.start();
            }
        };

        aiBadges.forEach((badge) => {
            badge.addEventListener('click', (e) => {
                e.stopPropagation();
                openAiDialog(badge);
            });
        });

        if (aiCloseBtn) aiCloseBtn.addEventListener('click', closeAiDialog);

        aiDialog.addEventListener('close', () => {
            if (lenis) lenis.start();
        });

        // Light-dismiss fallback for browsers without closedby="any" (e.g., Safari)
        if (!('closedBy' in HTMLDialogElement.prototype)) {
            const isOutsideDialog = (e) => {
                const r = aiDialog.getBoundingClientRect();
                return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
            };
            let pressedOutside = false;
            aiDialog.addEventListener('pointerdown', (e) => {
                pressedOutside = isOutsideDialog(e);
            });
            aiDialog.addEventListener('pointerup', (e) => {
                if (pressedOutside && isOutsideDialog(e)) closeAiDialog();
            });
        }
    }

    // Interactive 3D Perspective Tilt + Warm Gold Glare on Founder Portrait Cards
    const founder3dCards = document.querySelectorAll('.founder-card-3d');
    const foundersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const foundersSupportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (founder3dCards.length > 0 && !foundersReducedMotion && foundersSupportsHover) {
        founder3dCards.forEach((card) => {
            let rafId = null;

            card.addEventListener('pointermove', (e) => {
                if (rafId) cancelAnimationFrame(rafId);
                rafId = requestAnimationFrame(() => {
                    const rect = card.getBoundingClientRect();
                    const px = (e.clientX - rect.left) / rect.width;
                    const py = (e.clientY - rect.top) / rect.height;
                    const maxTilt = 7.5;
                    const rotateY = ((px - 0.5) * 2 * maxTilt).toFixed(2);
                    const rotateX = ((0.5 - py) * 2 * maxTilt).toFixed(2);

                    card.style.setProperty('--tilt-x', `${rotateX}deg`);
                    card.style.setProperty('--tilt-y', `${rotateY}deg`);
                    card.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
                    card.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
                    card.style.setProperty('--glare-opacity', '1');
                });
            });

            card.addEventListener('pointerleave', () => {
                if (rafId) cancelAnimationFrame(rafId);
                card.style.setProperty('--tilt-x', '0deg');
                card.style.setProperty('--tilt-y', '0deg');
                card.style.setProperty('--glare-opacity', '0');
            });
        });
    }
});

function createDiyoParticle(container) {
    const particle = document.createElement('div');
    particle.classList.add('diyo-particle');
    
    const size = Math.random() * 15 + 5;
    const left = Math.random() * 100;
    const duration = Math.random() * 5 + 3;
    const delay = Math.random() * 5;
    
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${left}%`;
    particle.style.bottom = '-20px';
    particle.style.animationDuration = `${duration}s`;
    particle.style.animationDelay = `${delay}s`;
    
    container.appendChild(particle);
}

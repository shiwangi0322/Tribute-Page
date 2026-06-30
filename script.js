/* =========================================================
   Dr. A.P.J. Abdul Kalam — Tribute Page
   Vanilla JavaScript — scroll progress, reveal-on-scroll,
   timeline rail fill, nav behaviour, scroll-to-top
   ========================================================= */
(function () {
    'use strict';

    var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- scroll progress bar ---------- */
    var progressBar = document.getElementById('scrollProgress');
    function updateProgress() {
        var scrollTop = window.scrollY || document.documentElement.scrollTop;
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        if (progressBar) progressBar.style.width = pct + '%';
    }

    /* ---------- nav: shrink on scroll + mobile toggle ---------- */
    var topnav = document.getElementById('topnav');
    var navToggle = document.getElementById('navToggle');
    var navLinks = document.getElementById('navLinks');

    function updateNavState() {
        if (!topnav) return;
        if (window.scrollY > 24) topnav.classList.add('is-scrolled');
        else topnav.classList.remove('is-scrolled');
    }

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', function () {
            var isOpen = navLinks.classList.toggle('is-open');
            navToggle.classList.toggle('is-open', isOpen);
            navToggle.setAttribute('aria-expanded', String(isOpen));
        });
        navLinks.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                navLinks.classList.remove('is-open');
                navToggle.classList.remove('is-open');
                navToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    /* ---------- scroll-to-top button ---------- */
    var scrollTopBtn = document.getElementById('scrollTopBtn');
    function updateScrollTopBtn() {
        if (!scrollTopBtn) return;
        if (window.scrollY > 600) scrollTopBtn.classList.add('is-visible');
        else scrollTopBtn.classList.remove('is-visible');
    }
    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    /* ---------- combined scroll handler (rAF throttled) ---------- */
    var ticking = false;
    function onScroll() {
        if (!ticking) {
            window.requestAnimationFrame(function () {
                updateProgress();
                updateNavState();
                updateScrollTopBtn();
                updateTimelineFill();
                ticking = false;
            });
            ticking = true;
        }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    /* ---------- explore button: smooth scroll (works even if CSS smooth fails) ---------- */
    var exploreBtn = document.getElementById('exploreBtn');
    if (exploreBtn) {
        exploreBtn.addEventListener('click', function (e) {
            var target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
            }
        });
    }

    /* ---------- intersection-observer reveal on scroll ---------- */
    var revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        var revealObserver = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('in-view');
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
        );
        revealEls.forEach(function (el) { revealObserver.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add('in-view'); });
    }

    /* ---------- timeline items: light up their dot when in view ---------- */
    var timelineItems = document.querySelectorAll('.timeline__item');
    if ('IntersectionObserver' in window) {
        var timelineObserver = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) entry.target.classList.add('in-view');
                });
            },
            { threshold: 0.4 }
        );
        timelineItems.forEach(function (el) { timelineObserver.observe(el); });
    } else {
        timelineItems.forEach(function (el) { el.classList.add('in-view'); });
    }

    /* ---------- animated timeline rail fill, tied to track scroll position ---------- */
    var timelineTrack = document.getElementById('timelineTrack');
    var railFill = document.getElementById('railFill');
    function updateTimelineFill() {
        if (!timelineTrack || !railFill) return;
        var rect = timelineTrack.getBoundingClientRect();
        var viewportH = window.innerHeight;
        var total = rect.height;
        var visibleProgress = (viewportH * 0.75 - rect.top) / total;
        visibleProgress = Math.max(0, Math.min(1, visibleProgress));
        railFill.style.height = (visibleProgress * 100) + '%';
    }

    /* run once on load */
    updateProgress();
    updateNavState();
    updateScrollTopBtn();
    updateTimelineFill();
})();
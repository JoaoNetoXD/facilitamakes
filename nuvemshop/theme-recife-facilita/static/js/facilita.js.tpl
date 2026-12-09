(function () {
    'use strict';

    var HERO_SELECTOR = '[data-facilita-hero]';
    var DEFAULT_AUTOPLAY_DELAY = 5800;
    var SWIPE_THRESHOLD = 45;
    var facilitaRevealObserver = null;
    var facilitaInitFrame = null;
    var facilitaBootReady = false;
    var facilitaBootStartedAt = Date.now();
    var facilitaHomeStartInitialized = false;

    var MOTION_SELECTORS = [
        '.facilita-categories__heading',
        '.facilita-benefits__item',
        '.facilita-queridinhos__header',
        '.facilita-queridinhos__item',
        '.facilita-routine__header',
        '.facilita-routine__step',
        '.facilita-tiles__header',
        '.facilita-tiles__track',
        '.facilita-match__intro',
        '.facilita-match__card',
        '.facilita-proof__heading',
        '.facilita-proof__stats',
        '.facilita-proof__grid',
        '.facilita-store__media',
        '.facilita-store__content',
        '.facilita-instagram__header',
        '.facilita-instagram__post',
        '.facilita-club__copy',
        '.facilita-club__form-col',
        '.facilita-footer__signature',
        '.facilita-footer__brand',
        '.facilita-footer__col',
        '.facilita-footer__mobile-sections',
        '.facilita-product-view__gallery',
        '.facilita-product-view__info',
        '.facilita-catalog-page__header',
        '.facilita-search-page__header',
        '.facilita-product-card',
        '.facilita-cart-page .cart-item',
        '.facilita-cart-page .cart-totals',
        '.facilita-account .page-header',
        '.facilita-account__form',
        '.facilita-account__perks',
        '.facilita-account__dashboard',
        '.facilita-account__address-card'
    ].join(',');

    var MOTION_STAGGER_SELECTOR = [
        '.facilita-benefits__item',
        '.facilita-queridinhos__item',
        '.facilita-routine__step',
        '.facilita-instagram__post',
        '.facilita-product-card'
    ].join(',');

    function isFacilitaStorePreview() {
        return document.documentElement.classList.contains('has_store_bar_thin')
            || Boolean(document.getElementById('store_bar_iframe'));
    }

    function shouldReduceFacilitaMotion(mediaQuery) {
        return Boolean(mediaQuery && mediaQuery.matches && !isFacilitaStorePreview());
    }

    function initFacilitaSwipeRail(track, itemSelector, onSettle) {
        var touchStartX = 0;
        var touchStartY = 0;
        var touchStartScroll = 0;
        var suppressClickUntil = 0;

        if (!track || track.getAttribute('data-facilita-swipe-ready') === 'true') {
            return;
        }

        track.setAttribute('data-facilita-swipe-ready', 'true');

        track.addEventListener('touchstart', function (event) {
            if (!event.touches || event.touches.length !== 1) {
                return;
            }

            touchStartX = event.touches[0].clientX;
            touchStartY = event.touches[0].clientY;
            touchStartScroll = track.scrollLeft;
        }, { passive: true });

        track.addEventListener('touchend', function (event) {
            var items;
            var changedTouch;
            var deltaX;
            var deltaY;
            var currentIndex;
            var targetIndex;
            var targetLeft;
            var paddingLeft;
            var maxScroll;

            if (!event.changedTouches || !event.changedTouches.length) {
                return;
            }

            changedTouch = event.changedTouches[0];
            deltaX = changedTouch.clientX - touchStartX;
            deltaY = changedTouch.clientY - touchStartY;

            if (Math.abs(deltaX) < 22 || Math.abs(deltaX) <= Math.abs(deltaY) * 1.08) {
                return;
            }

            items = Array.prototype.slice.call(track.querySelectorAll(itemSelector));
            if (items.length < 2) {
                return;
            }

            paddingLeft = parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
            currentIndex = 0;
            items.forEach(function (item, index) {
                var itemLeft = Math.max(0, item.offsetLeft - paddingLeft);
                if (Math.abs(itemLeft - touchStartScroll) < Math.abs((items[currentIndex].offsetLeft - paddingLeft) - touchStartScroll)) {
                    currentIndex = index;
                }
            });

            targetIndex = Math.max(0, Math.min(items.length - 1, currentIndex + (deltaX < 0 ? 1 : -1)));
            targetLeft = Math.max(0, items[targetIndex].offsetLeft - paddingLeft);
            maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
            targetLeft = Math.min(maxScroll, targetLeft);
            suppressClickUntil = Date.now() + 420;

            window.requestAnimationFrame(function () {
                if (typeof track.scrollTo === 'function') {
                    track.scrollTo({ left: targetLeft, behavior: 'smooth' });
                } else {
                    track.scrollLeft = targetLeft;
                }

                if (typeof onSettle === 'function') {
                    window.setTimeout(onSettle, 260);
                }
            });
        }, { passive: true });

        track.addEventListener('click', function (event) {
            if (Date.now() < suppressClickUntil) {
                event.preventDefault();
                event.stopPropagation();
            }
        }, true);
    }

    function initFacilitaHero(hero) {
        if (!hero || hero.getAttribute('data-facilita-initialized') === 'true') {
            return;
        }

        var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-facilita-hero-slide]'));
        var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-facilita-hero-dot]'));
        var pauseButton = hero.querySelector('[data-facilita-hero-pause]');
        var pauseIcon = pauseButton ? pauseButton.querySelector('[data-facilita-icon-pause]') : null;
        var playIcon = pauseButton ? pauseButton.querySelector('[data-facilita-icon-play]') : null;
        var configuredDelay = parseInt(hero.getAttribute('data-autoplay'), 10);
        var autoplayDelay = configuredDelay > 0 ? configuredDelay : DEFAULT_AUTOPLAY_DELAY;
        var motionPreference = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
        var prefersReducedMotion = shouldReduceFacilitaMotion(motionPreference);
        var activeIndex = 0;
        var autoplayTimer = null;
        var isPaused = false;
        var gesture = null;

        if (!slides.length) {
            return;
        }

        hero.setAttribute('data-facilita-initialized', 'true');

        function normalizedIndex(index) {
            return (index % slides.length + slides.length) % slides.length;
        }

        function clearAutoplay() {
            if (autoplayTimer !== null) {
                window.clearTimeout(autoplayTimer);
                autoplayTimer = null;
            }
        }

        function scheduleAutoplay() {
            clearAutoplay();

            if (isPaused || prefersReducedMotion || document.hidden || slides.length < 2) {
                return;
            }

            autoplayTimer = window.setTimeout(function () {
                showSlide(activeIndex + 1);
            }, autoplayDelay);
        }

        function showSlide(index) {
            var nextIndex = normalizedIndex(index);
            var focusedSlide = document.activeElement && document.activeElement.closest
                ? document.activeElement.closest('[data-facilita-hero-slide]')
                : null;

            if (focusedSlide && slides.indexOf(focusedSlide) !== nextIndex) {
                setPaused(true);
                return;
            }

            activeIndex = nextIndex;
            hero.setAttribute('data-active-slide', String(activeIndex + 1));

            slides.forEach(function (slide, slideIndex) {
                var isActive = slideIndex === activeIndex;
                slide.classList.toggle('is-active', isActive);
                slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');

                if (isActive) {
                    slide.removeAttribute('inert');
                } else {
                    slide.setAttribute('inert', '');
                }
            });

            dots.forEach(function (dot, dotIndex) {
                var isActive = dotIndex === activeIndex;
                dot.classList.toggle('is-active', isActive);
                dot.setAttribute('aria-current', isActive ? 'true' : 'false');
            });

            scheduleAutoplay();
        }

        function updatePauseControl() {
            if (!pauseButton) {
                return;
            }

            pauseButton.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
            pauseButton.setAttribute(
                'aria-label',
                isPaused ? 'Retomar troca automática das fotos' : 'Pausar troca automática das fotos'
            );

            if (pauseIcon) {
                pauseIcon.hidden = isPaused;
            }

            if (playIcon) {
                playIcon.hidden = !isPaused;
            }
        }

        function setPaused(paused) {
            isPaused = paused;
            updatePauseControl();

            if (isPaused) {
                clearAutoplay();
            } else {
                scheduleAutoplay();
            }
        }

        function startGesture(clientX, clientY, pointerId) {
            gesture = {
                x: clientX,
                y: clientY,
                pointerId: pointerId
            };
        }

        function finishGesture(clientX, clientY, pointerId) {
            if (!gesture || (gesture.pointerId !== null && gesture.pointerId !== pointerId)) {
                return;
            }

            var deltaX = clientX - gesture.x;
            var deltaY = clientY - gesture.y;
            gesture = null;

            if (Math.abs(deltaX) < SWIPE_THRESHOLD || Math.abs(deltaX) <= Math.abs(deltaY) * 1.2) {
                return;
            }

            setPaused(true);
            showSlide(deltaX < 0 ? activeIndex + 1 : activeIndex - 1);
        }

        dots.forEach(function (dot, dotIndex) {
            dot.addEventListener('click', function () {
                setPaused(true);
                showSlide(dotIndex);
            });
        });

        hero.addEventListener('focusin', function () {
            setPaused(true);
        });

        if (pauseButton) {
            pauseButton.addEventListener('click', function () {
                setPaused(!isPaused);
            });
        }

        hero.addEventListener('keydown', function (event) {
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                setPaused(true);
                showSlide(activeIndex - 1);
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                setPaused(true);
                showSlide(activeIndex + 1);
            }
        });

        if ('PointerEvent' in window) {
            hero.addEventListener('pointerdown', function (event) {
                if (event.pointerType === 'mouse' && event.button !== 0) {
                    return;
                }

                if (event.target.closest && event.target.closest('a, button')) {
                    gesture = null;
                    return;
                }

                startGesture(event.clientX, event.clientY, event.pointerId);
            });

            hero.addEventListener('pointerup', function (event) {
                finishGesture(event.clientX, event.clientY, event.pointerId);
            });

            hero.addEventListener('pointercancel', function () {
                gesture = null;
            });
        } else {
            hero.addEventListener('touchstart', function (event) {
                if (event.target.closest && event.target.closest('a, button')) {
                    gesture = null;
                    return;
                }

                if (event.touches.length !== 1) {
                    gesture = null;
                    return;
                }

                startGesture(event.touches[0].clientX, event.touches[0].clientY, null);
            }, { passive: true });

            hero.addEventListener('touchend', function (event) {
                if (!event.changedTouches.length) {
                    gesture = null;
                    return;
                }

                finishGesture(event.changedTouches[0].clientX, event.changedTouches[0].clientY, null);
            }, { passive: true });

            hero.addEventListener('touchcancel', function () {
                gesture = null;
            }, { passive: true });
        }

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                clearAutoplay();
            } else {
                scheduleAutoplay();
            }
        });

        function handleMotionPreferenceChange(event) {
            prefersReducedMotion = shouldReduceFacilitaMotion(event);

            if (prefersReducedMotion) {
                clearAutoplay();
            } else {
                scheduleAutoplay();
            }
        }

        if (motionPreference) {
            if (motionPreference.addEventListener) {
                motionPreference.addEventListener('change', handleMotionPreferenceChange);
            } else if (motionPreference.addListener) {
                motionPreference.addListener(handleMotionPreferenceChange);
            }
        }

        showSlide(0);
        updatePauseControl();
    }

    function initFacilitaMatch(root) {
        if (!root || root.getAttribute('data-facilita-initialized') === 'true') {
            return;
        }

        var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-facilita-match-tab]'));
        var panels = Array.prototype.slice.call(root.querySelectorAll('[data-facilita-match-panel]'));
        var tracks = Array.prototype.slice.call(root.querySelectorAll('[data-facilita-match-track]'));
        var tabList = root.querySelector('.facilita-match__tabs');
        var tabsShell = root.querySelector('[data-facilita-tabs-shell]');
        var tabsPrev = root.querySelector('[data-facilita-tabs-prev]');
        var tabsNext = root.querySelector('[data-facilita-tabs-next]');
        var activeIndex = 0;
        var scrollFrame = null;
        var manualControlUntil = 0;
        var reduceMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

        if (!tabs.length) {
            return;
        }

        root.setAttribute('data-facilita-initialized', 'true');

        function updateTabsEdgeState() {
            if (!tabList || !tabsShell) {
                return;
            }
            var maxScroll = Math.max(0, tabList.scrollWidth - tabList.clientWidth);
            var hasOverflow = maxScroll > 6;
            var atStart = !hasOverflow || tabList.scrollLeft <= 4;
            var atEnd = !hasOverflow || tabList.scrollLeft >= maxScroll - 4;
            tabsShell.classList.toggle('has-overflow', hasOverflow);
            tabsShell.classList.toggle('is-at-start', atStart);
            tabsShell.classList.toggle('is-at-end', atEnd);
            if (tabsPrev) {
                tabsPrev.disabled = atStart;
            }
            if (tabsNext) {
                tabsNext.disabled = atEnd;
            }
        }

        function scrollTabsBy(direction) {
            if (!tabList) {
                return;
            }
            var step = Math.max(220, Math.round(tabList.clientWidth * 0.55));
            var target = Math.max(0, Math.min(tabList.scrollWidth - tabList.clientWidth, tabList.scrollLeft + (direction * step)));
            if (typeof tabList.scrollTo === 'function') {
                tabList.scrollTo({ left: target, behavior: 'smooth' });
            } else {
                tabList.scrollLeft = target;
            }
        }

        if (tabList) {
            tabList.addEventListener('scroll', updateTabsEdgeState, { passive: true });
        }
        if (tabsPrev) {
            tabsPrev.addEventListener('click', function () {
                scrollTabsBy(-1);
            });
        }
        if (tabsNext) {
            tabsNext.addEventListener('click', function () {
                scrollTabsBy(1);
            });
        }

        function centerTabInList(index) {
            var tab = tabs[index];

            if (!tabList || !tab || window.innerWidth >= 768) {
                return;
            }

            var listRect = tabList.getBoundingClientRect();
            var tabRect = tab.getBoundingClientRect();
            var maxScroll = Math.max(0, tabList.scrollWidth - tabList.clientWidth);
            var targetLeft = tabList.scrollLeft
                + (tabRect.left - listRect.left)
                - ((listRect.width - tabRect.width) / 2);
            var clampedLeft = Math.max(0, Math.min(maxScroll, targetLeft));
            var reduceMotion = shouldReduceFacilitaMotion(
                window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
            );

            if (typeof tabList.scrollTo === 'function') {
                tabList.scrollTo({
                    left: clampedLeft,
                    behavior: reduceMotion ? 'auto' : 'smooth'
                });
            } else {
                tabList.scrollLeft = clampedLeft;
            }
        }

        function updateTrackProgress(index) {
            var track = tracks[index];
            var panel = panels[index];
            var progress = panel ? panel.querySelector('[data-facilita-match-progress]') : null;
            var controls = panel ? panel.querySelector('[data-facilita-track-controls]') : null;
            var prevBtn = panel ? panel.querySelector('[data-facilita-track-prev]') : null;
            var nextBtn = panel ? panel.querySelector('[data-facilita-track-next]') : null;

            if (!track) {
                return;
            }

            var maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
            var ratio = maxScroll ? Math.max(0, Math.min(1, track.scrollLeft / maxScroll)) : 1;
            if (progress) {
                progress.style.transform = 'scaleX(' + ratio + ')';
            }
            if (controls) {
                controls.classList.toggle('has-overflow', maxScroll > 8);
            }
            if (prevBtn) {
                prevBtn.disabled = maxScroll <= 8 || track.scrollLeft <= 4;
            }
            if (nextBtn) {
                nextBtn.disabled = maxScroll <= 8 || track.scrollLeft >= maxScroll - 4;
            }
        }

        function markManualControl() {
            manualControlUntil = Date.now() + 1800;
        }

        function syncActiveTrackToPage() {
            scrollFrame = null;
            updateTrackProgress(activeIndex);
        }

        function requestTrackSync() {
            if (scrollFrame !== null) {
                return;
            }
            scrollFrame = window.requestAnimationFrame(syncActiveTrackToPage);
        }

        function escapeAttr(str) {
            return String(str || '')
                .replace(/&/g, '&amp;')
                .replace(/"/g, '&quot;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;');
        }

        function pickImageFromNode(img) {
            if (!img) {
                return '';
            }
            var rawSrc = img.getAttribute('src') || '';
            if (rawSrc && rawSrc.indexOf('data:') !== 0 && rawSrc.indexOf('empty-placeholder') === -1) {
                return rawSrc;
            }
            var dataSrc = img.getAttribute('data-src') || '';
            if (dataSrc && dataSrc.indexOf('empty-placeholder') === -1) {
                return dataSrc;
            }
            var srcset = img.getAttribute('data-srcset') || img.getAttribute('srcset') || '';
            if (srcset) {
                var parts = srcset.split(',');
                for (var i = 0; i < parts.length; i++) {
                    var candidate = parts[i].trim().split(/\s+/)[0];
                    if (candidate && candidate.indexOf('empty-placeholder') === -1) {
                        return candidate;
                    }
                }
            }
            return '';
        }

        function buildMatchCardHtml(item, idx) {
            var num = idx < 9 ? ('0' + (idx + 1)) : String(idx + 1);
            var safeUrl = escapeAttr(item.url);
            var safeName = escapeAttr(item.name);
            var safeImg = escapeAttr(item.image);
            var safePrice = escapeAttr(item.price);
            var ctaText = item.hasVariants ? 'ESCOLHER OPÇÕES' : 'VER PRODUTO';

            return ''
                + '<div class="facilita-match__product">'
                + '  <article class="facilita-card" data-product-id="' + escapeAttr(item.id) + '">'
                + '    <div class="facilita-card__media">'
                + '      <a href="' + safeUrl + '" class="facilita-card__frame" aria-label="' + safeName + '">'
                + '        <span class="facilita-card__number" aria-hidden="true">' + num + '</span>'
                + '        <img class="facilita-card__image" src="' + safeImg + '" alt="' + safeName + '" width="480" height="480" loading="eager" decoding="async">'
                + '      </a>'
                + '    </div>'
                + '    <div class="facilita-card__info">'
                + '      <a href="' + safeUrl + '" class="facilita-card__name-link"><h3 class="facilita-card__name">' + safeName + '</h3></a>'
                + '      <div class="facilita-card__prices">'
                + '        <span class="facilita-card__price">' + safePrice + '</span>'
                + '      </div>'
                + (item.pixHtml ? '      <div class="facilita-card__pix">' + item.pixHtml + '</div>' : '')
                + (item.installments ? '      <div class="facilita-card__installments-native">' + escapeAttr(item.installments) + '</div>' : '')
                + '      <div class="facilita-card__buy">'
                + '        <a href="' + safeUrl + '" class="facilita-card__buy-btn">' + ctaText + '</a>'
                + '      </div>'
                + '    </div>'
                + '  </article>'
                + '</div>';
        }

        function loadLiveCategoryProducts(index) {
            var panel = panels[index];
            var track = tracks[index];
            if (!panel || !track || panel.getAttribute('data-facilita-fetch-live') !== 'true') {
                return;
            }
            if (panel.getAttribute('data-facilita-fetched') === 'true' || panel.getAttribute('data-facilita-fetching') === 'true') {
                return;
            }
            var catUrl = panel.getAttribute('data-facilita-cat-url');
            if (!catUrl || typeof window.fetch !== 'function' || typeof window.DOMParser !== 'function') {
                return;
            }

            panel.setAttribute('data-facilita-fetching', 'true');
            var hadInitial = track.children.length > 0;
            if (!hadInitial) {
                track.innerHTML = ''
                    + '<div class="facilita-match__product facilita-match__skeleton"></div>'
                    + '<div class="facilita-match__product facilita-match__skeleton"></div>'
                    + '<div class="facilita-match__product facilita-match__skeleton"></div>'
                    + '<div class="facilita-match__product facilita-match__skeleton"></div>';
            }

            window.fetch(catUrl, { credentials: 'same-origin' })
                .then(function (response) {
                    if (!response.ok) {
                        throw new Error('HTTP ' + response.status);
                    }
                    return response.text();
                })
                .then(function (html) {
                    var doc = new window.DOMParser().parseFromString(html, 'text/html');
                    var nodes = Array.prototype.slice.call(doc.querySelectorAll('.js-item-product'));
                    var items = [];
                    var seen = {};

                    nodes.forEach(function (node) {
                        if (items.length >= 8) {
                            return;
                        }
                        var pid = node.getAttribute('data-product-id') || '';
                        var linkEl = node.querySelector('a.item-link') || node.querySelector('.item-image a');
                        var nameEl = node.querySelector('.item-name');
                        var priceEl = node.querySelector('.item-price');
                        var imgEl = node.querySelector('.item-image img.js-item-image') || node.querySelector('.item-image img');
                        var pixEl = node.querySelector('.payment-discount-price-product-container');
                        var instEl = node.querySelector('.item-installments');
                        var url = linkEl ? linkEl.getAttribute('href') : '';
                        var name = nameEl ? nameEl.textContent.trim() : '';
                        var price = priceEl ? priceEl.textContent.trim() : '';
                        var image = pickImageFromNode(imgEl);
                        var hasVariants = Boolean(node.querySelector('.js-quickshop-has-variants'));

                        if (!url || !name || !price || !image) {
                            return;
                        }
                        if (pid && seen[pid]) {
                            return;
                        }
                        if (pid) {
                            seen[pid] = true;
                        }

                        var pixText = pixEl ? pixEl.textContent.replace(/\s+/g, ' ').replace(/\s*em\s+parcelas.*$/i, '').trim() : '';
                        var pixHtml = '';
                        if (pixText) {
                            var pixMatch = pixText.match(/^(R\$\s?[\d.,]+)(.*)$/);
                            if (pixMatch) {
                                pixHtml = '<span class="font-small">' + escapeAttr(pixMatch[1]) + '</span>' + escapeAttr(pixMatch[2]);
                            } else {
                                pixHtml = escapeAttr(pixText);
                            }
                        }

                        items.push({
                            id: pid,
                            url: url,
                            name: name,
                            price: price,
                            image: image,
                            pixHtml: pixHtml,
                            installments: instEl ? instEl.textContent.replace(/\s+/g, ' ').trim() : '',
                            hasVariants: hasVariants
                        });
                    });

                    panel.setAttribute('data-facilita-fetched', 'true');
                    panel.removeAttribute('data-facilita-fetching');

                    if (items.length > 0) {
                        track.innerHTML = items.map(buildMatchCardHtml).join('');
                        updateTrackProgress(index);
                    } else if (!hadInitial) {
                        track.innerHTML = '<div class="facilita-match__empty"><a href="' + escapeAttr(catUrl) + '" class="facilita-match__category-link">Ver produtos desta categoria →</a></div>';
                    }
                })
                .catch(function () {
                    panel.removeAttribute('data-facilita-fetching');
                    if (!hadInitial) {
                        track.innerHTML = '<div class="facilita-match__empty"><a href="' + escapeAttr(catUrl) + '" class="facilita-match__category-link">Explorar categoria →</a></div>';
                    }
                });
        }

        function activate(index, resetTrack) {
            activeIndex = index;

            tabs.forEach(function (tab, tabIndex) {
                var isActive = tabIndex === index;
                tab.classList.toggle('is-active', isActive);
                tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
                tab.setAttribute('tabindex', isActive ? '0' : '-1');
            });

            panels.forEach(function (panel, panelIndex) {
                var isActive = panelIndex === index;
                panel.classList.toggle('is-active', isActive);
                panel.setAttribute('aria-hidden', isActive ? 'false' : 'true');
            });

            if (resetTrack !== false && tracks[index]) {
                tracks[index].scrollLeft = 0;
                manualControlUntil = Date.now() + 650;
            }

            loadLiveCategoryProducts(index);
            updateTrackProgress(index);
            centerTabInList(index);
            requestTrackSync();
        }

        tracks.forEach(function (track, trackIndex) {
            var pointerStartX = 0;
            var pointerStartScroll = 0;
            var pointerMoved = false;

            ['pointerdown', 'touchstart', 'wheel'].forEach(function (eventName) {
                track.addEventListener(eventName, markManualControl, { passive: true });
            });

            track.addEventListener('pointerdown', function (event) {
                if (event.pointerType !== 'mouse' || event.button !== 0) {
                    return;
                }
                pointerStartX = event.clientX;
                pointerStartScroll = track.scrollLeft;
                pointerMoved = false;
                track.classList.add('is-dragging');
                if (track.setPointerCapture) {
                    track.setPointerCapture(event.pointerId);
                }
            });

            track.addEventListener('pointermove', function (event) {
                if (!track.classList.contains('is-dragging')) {
                    return;
                }
                var distance = event.clientX - pointerStartX;
                if (Math.abs(distance) > 4) {
                    pointerMoved = true;
                }
                track.scrollLeft = pointerStartScroll - distance;
                updateTrackProgress(trackIndex);
            });

            function stopPointerDrag(event) {
                if (!track.classList.contains('is-dragging')) {
                    return;
                }
                track.classList.remove('is-dragging');
                if (track.releasePointerCapture && track.hasPointerCapture && track.hasPointerCapture(event.pointerId)) {
                    track.releasePointerCapture(event.pointerId);
                }
            }

            track.addEventListener('pointerup', stopPointerDrag);
            track.addEventListener('pointercancel', stopPointerDrag);
            track.addEventListener('touchmove', function () {
                updateTrackProgress(trackIndex);
            }, { passive: true });
            track.addEventListener('touchend', function () {
                manualControlUntil = Date.now() + 2400;
                window.requestAnimationFrame(function () {
                    updateTrackProgress(trackIndex);
                });
            }, { passive: true });
            track.addEventListener('click', function (event) {
                if (pointerMoved) {
                    event.preventDefault();
                    event.stopPropagation();
                    pointerMoved = false;
                }
            }, true);
            track.addEventListener('keydown', markManualControl);
            track.addEventListener('scroll', function () {
                updateTrackProgress(trackIndex);
            }, { passive: true });

            initFacilitaSwipeRail(track, '.facilita-match__product', function () {
                updateTrackProgress(trackIndex);
            });
        });

        tabs.forEach(function (tab, tabIndex) {
            tab.addEventListener('click', function () {
                activate(tabIndex);
            });

            tab.addEventListener('keydown', function (event) {
                var nextIndex = null;

                if (event.key === 'ArrowRight') {
                    nextIndex = (tabIndex + 1) % tabs.length;
                } else if (event.key === 'ArrowLeft') {
                    nextIndex = (tabIndex - 1 + tabs.length) % tabs.length;
                } else if (event.key === 'Home') {
                    nextIndex = 0;
                } else if (event.key === 'End') {
                    nextIndex = tabs.length - 1;
                }

                if (nextIndex !== null) {
                    event.preventDefault();
                    activate(nextIndex, true);
                    try {
                        tabs[nextIndex].focus({ preventScroll: true });
                    } catch (error) {
                        tabs[nextIndex].focus();
                    }
                }
            });
        });

        panels.forEach(function (panel, panelIndex) {
            var track = tracks[panelIndex];
            var prevBtn = panel.querySelector('[data-facilita-track-prev]');
            var nextBtn = panel.querySelector('[data-facilita-track-next]');

            function glideTrack(direction) {
                if (!track) {
                    return;
                }
                var step = Math.max(260, Math.round(track.clientWidth * 0.96));
                var target = Math.max(0, Math.min(track.scrollWidth - track.clientWidth, track.scrollLeft + (direction * step)));
                if (typeof track.scrollTo === 'function') {
                    track.scrollTo({ left: target, behavior: 'smooth' });
                } else {
                    track.scrollLeft = target;
                }
            }

            if (prevBtn) {
                prevBtn.addEventListener('click', function () {
                    glideTrack(-1);
                });
            }
            if (nextBtn) {
                nextBtn.addEventListener('click', function () {
                    glideTrack(1);
                });
            }
        });

        window.addEventListener('scroll', requestTrackSync, { passive: true });
        window.addEventListener('resize', function () {
            requestTrackSync();
            updateTabsEdgeState();
        });
        activate(0, false);
        updateTabsEdgeState();
        window.setTimeout(updateTabsEdgeState, 180);
    }

    function initFacilitaToneFinder(root) {
        if (!root || root.getAttribute('data-facilita-tone-initialized') === 'true') {
            return;
        }

        var depthButtons = Array.prototype.slice.call(root.querySelectorAll('[data-tone-depth]'));
        var undertoneButtons = Array.prototype.slice.call(root.querySelectorAll('[data-tone-undertone]'));
        var clearButtons = Array.prototype.slice.call(root.querySelectorAll('[data-tone-clear]'));
        var stepTwo = root.querySelector('[data-tone-step-two]');
        var selectionLabel = root.querySelector('[data-tone-selection-label]');
        var desktopLabel = root.querySelector('[data-tone-desktop-label]');
        var selectionSwatch = root.querySelector('[data-tone-selection-swatch]');
        var results = root.querySelector('[data-tone-results]');
        var panels = Array.prototype.slice.call(root.querySelectorAll('[data-tone-panel]'));
        var productGroups = Array.prototype.slice.call(root.querySelectorAll('[data-tone-product-group]'));
        var resultDepthLabel = root.querySelector('[data-tone-result-depth]');
        var resultUndertoneLabel = root.querySelector('[data-tone-result-undertone]');
        var resultNote = root.querySelector('[data-tone-result-note]');
        var whatsappLink = root.querySelector('[data-tone-whatsapp]');
        var selectedDepth = '';
        var selectedUndertone = '';
        var selectedDepthLabel = '';
        var selectedUndertoneLabel = '';
        var selectedUndertoneDescription = '';
        var heightTimer = null;
        var collapseTimer = null;
        var scrollTimer = null;
        var animationFrame = null;
        var resizeFrame = null;

        if (!depthButtons.length || !undertoneButtons.length || !results || !panels.length || !productGroups.length) {
            return;
        }

        root.setAttribute('data-facilita-tone-initialized', 'true');

        function clearMotionQueue() {
            window.clearTimeout(heightTimer);
            window.clearTimeout(collapseTimer);
            window.clearTimeout(scrollTimer);

            if (animationFrame !== null) {
                window.cancelAnimationFrame(animationFrame);
                animationFrame = null;
            }
        }

        function setRadioState(buttons, activeButton) {
            buttons.forEach(function (button) {
                var active = button === activeButton;
                button.setAttribute('aria-checked', active ? 'true' : 'false');
                button.classList.toggle('is-active', active);
            });
        }

        function hideResultPanels() {
            panels.forEach(function (panel) {
                panel.classList.remove('is-active');
                panel.setAttribute('aria-hidden', 'true');
                panel.hidden = true;
            });

            productGroups.forEach(function (group) {
                group.setAttribute('aria-hidden', 'true');
                group.hidden = true;
            });
        }

        function closeResults(immediate) {
            clearMotionQueue();
            root.classList.remove('has-result');
            results.setAttribute('aria-hidden', 'true');

            if (immediate || !results.classList.contains('is-visible')) {
                results.classList.remove('is-visible');
                results.style.maxHeight = '0px';
                hideResultPanels();
                return;
            }

            results.style.maxHeight = results.getBoundingClientRect().height + 'px';
            results.offsetHeight;

            animationFrame = window.requestAnimationFrame(function () {
                animationFrame = null;
                results.classList.remove('is-visible');
                results.style.maxHeight = '0px';
            });

            collapseTimer = window.setTimeout(function () {
                hideResultPanels();
            }, 730);
        }

        function scrollResultIntoView() {
            var reduceMotion = shouldReduceFacilitaMotion(
                window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
            );

            if (window.innerWidth >= 768 || results.getBoundingClientRect().top <= window.innerHeight * 0.68) {
                return;
            }

            try {
                results.scrollIntoView({
                    behavior: reduceMotion ? 'auto' : 'smooth',
                    block: 'start'
                });
            } catch (error) {
                results.scrollIntoView(true);
            }
        }

        function openResults() {
            var groupKey;
            var activePanel = panels[0] || null;
            var wasVisible;
            var currentHeight;

            if (!selectedDepth || !selectedUndertone) {
                closeResults(false);
                return;
            }

            clearMotionQueue();
            groupKey = productGroups[0] ? (productGroups[0].getAttribute('data-tone-product-group') || 'default') : 'default';
            wasVisible = results.classList.contains('is-visible');
            currentHeight = wasVisible ? results.getBoundingClientRect().height : 0;

            panels.forEach(function (panel) {
                var active = panel === activePanel;
                panel.classList.toggle('is-active', active);
                panel.setAttribute('aria-hidden', active ? 'false' : 'true');
                panel.hidden = !active;
            });

            productGroups.forEach(function (group) {
                var active = group.getAttribute('data-tone-product-group') === groupKey;
                group.setAttribute('aria-hidden', active ? 'false' : 'true');
                group.hidden = !active;
            });

            if (resultDepthLabel) {
                resultDepthLabel.textContent = selectedDepthLabel.toLowerCase();
            }

            if (resultUndertoneLabel) {
                resultUndertoneLabel.textContent = selectedUndertoneLabel.toLowerCase();
            }

            if (resultNote) {
                resultNote.textContent = selectedUndertoneDescription || '';
            }

            if (whatsappLink) {
                var message = 'Oi! Fiz a Consultoria Facilita no site: pele '
                    + selectedDepthLabel.toLowerCase()
                    + ', subtom '
                    + selectedUndertoneLabel.toLowerCase()
                    + '. Pode me ajudar a escolher meu tom ideal?';
                whatsappLink.href = 'https://wa.me/5589981079259?text=' + encodeURIComponent(message);
            }

            if (!activePanel) {
                closeResults(true);
                return;
            }

            root.classList.add('has-result');
            results.setAttribute('aria-hidden', 'false');
            results.classList.add('is-visible');
            results.style.maxHeight = currentHeight > 0 ? (currentHeight + 'px') : '0px';
            results.offsetHeight;

            animationFrame = window.requestAnimationFrame(function () {
                var targetHeight = Math.max(results.scrollHeight, activePanel.scrollHeight || 0);
                animationFrame = null;
                results.style.maxHeight = targetHeight > 0 ? (targetHeight + 'px') : 'none';
            });

            heightTimer = window.setTimeout(function () {
                if (results.classList.contains('is-visible')) {
                    results.style.maxHeight = 'none';
                }
            }, 620);

            scrollTimer = window.setTimeout(scrollResultIntoView, 260);
        }

        function selectDepth(button) {
            selectedDepth = button.getAttribute('data-tone-depth') || '';
            selectedDepthLabel = button.getAttribute('data-tone-label') || '';
            selectedUndertone = '';
            selectedUndertoneLabel = '';
            selectedUndertoneDescription = '';
            setRadioState(depthButtons, button);
            setRadioState(undertoneButtons, null);
            root.classList.toggle('has-depth', Boolean(selectedDepth));

            if (stepTwo) {
                stepTwo.setAttribute('aria-hidden', selectedDepth ? 'false' : 'true');
            }

            if (selectionLabel) {
                selectionLabel.textContent = (button.getAttribute('data-tone-label') || '').toLowerCase();
            }

            if (desktopLabel) {
                desktopLabel.textContent = (button.getAttribute('data-tone-label') || '').toLowerCase();
            }

            if (selectionSwatch) {
                selectionSwatch.style.backgroundColor = button.getAttribute('data-tone-color') || '';
            }

            closeResults(false);
        }

        function selectUndertone(button) {
            if (!selectedDepth) {
                return;
            }

            selectedUndertone = button.getAttribute('data-tone-undertone') || '';
            selectedUndertoneLabel = button.getAttribute('data-tone-label') || '';
            selectedUndertoneDescription = button.getAttribute('data-tone-description') || '';
            setRadioState(undertoneButtons, button);
            openResults();
        }

        function clearDepth() {
            selectedDepth = '';
            selectedUndertone = '';
            selectedDepthLabel = '';
            selectedUndertoneLabel = '';
            selectedUndertoneDescription = '';
            setRadioState(depthButtons, null);
            setRadioState(undertoneButtons, null);
            root.classList.remove('has-depth');

            if (stepTwo) {
                stepTwo.setAttribute('aria-hidden', 'true');
            }

            closeResults(false);
        }

        function bindRadioKeyboard(buttons, activate) {
            buttons.forEach(function (button, index) {
                button.addEventListener('keydown', function (event) {
                    var nextIndex = null;

                    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                        nextIndex = (index + 1) % buttons.length;
                    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                        nextIndex = (index - 1 + buttons.length) % buttons.length;
                    } else if (event.key === 'Home') {
                        nextIndex = 0;
                    } else if (event.key === 'End') {
                        nextIndex = buttons.length - 1;
                    }

                    if (nextIndex === null) {
                        return;
                    }

                    event.preventDefault();
                    buttons[nextIndex].focus();
                    activate(buttons[nextIndex]);
                });
            });
        }

        depthButtons.forEach(function (button) {
            button.addEventListener('click', function () {
                selectDepth(button);
            });
        });

        undertoneButtons.forEach(function (button) {
            button.addEventListener('click', function () {
                selectUndertone(button);
            });
        });

        clearButtons.forEach(function (button) {
            button.addEventListener('click', clearDepth);
        });

        bindRadioKeyboard(depthButtons, selectDepth);
        bindRadioKeyboard(undertoneButtons, selectUndertone);

        window.addEventListener('resize', function () {
            if (!results.classList.contains('is-visible') || results.style.maxHeight === 'none') {
                return;
            }

            if (resizeFrame !== null) {
                window.cancelAnimationFrame(resizeFrame);
            }

            resizeFrame = window.requestAnimationFrame(function () {
                resizeFrame = null;
                results.style.maxHeight = results.scrollHeight + 'px';
            });
        });
    }

    function initFacilitaMobileNav() {
        var drawer = document.querySelector('#nav-hamburger.modal-nav-hamburger');

        if (!drawer || drawer.getAttribute('data-facilita-nav-initialized') === 'true') {
            return;
        }

        drawer.setAttribute('data-facilita-nav-initialized', 'true');

        function closeDrawer() {
            var overlay = document.querySelector('.js-modal-overlay[data-modal-id="#nav-hamburger"]');

            drawer.classList.remove('modal-show');
            document.body.classList.remove('move-right', 'overflow-none');

            if (overlay) {
                overlay.classList.remove('modal-show');
                overlay.style.display = 'none';
                overlay.style.opacity = '';
            }
        }

        document.addEventListener('click', function (event) {
            var closeTrigger = event.target && event.target.closest
                ? event.target.closest('.facilita-nav-panel__close, .js-modal-overlay[data-modal-id="#nav-hamburger"]')
                : null;

            if (closeTrigger) {
                event.preventDefault();
                window.setTimeout(closeDrawer, 0);
                return;
            }

            // Close the drawer before native navigation to a section on this page.
            // Keep modified clicks, other pages and non-navigation controls intact.
            if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
                return;
            }

            var sectionLink = event.target && event.target.closest
                ? event.target.closest('.facilita-nav-panel__nav a[href]')
                : null;

            if (!sectionLink || !drawer.contains(sectionLink) || sectionLink.hasAttribute('download') || (sectionLink.target && sectionLink.target !== '_self')) {
                return;
            }

            var destination;
            var targetId;

            try {
                destination = new URL(sectionLink.href, window.location.href);
                targetId = decodeURIComponent(destination.hash.slice(1));
            } catch (error) {
                return;
            }

            if (destination.origin === window.location.origin &&
                destination.pathname === window.location.pathname &&
                destination.search === window.location.search &&
                targetId && document.getElementById(targetId)) {
                closeDrawer();
            }
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && drawer.classList.contains('modal-show')) {
                closeDrawer();
            }
        });
    }

    function getFacilitaRevealDelay(element, staggerCounts) {
        var parent;
        var siblingIndex;

        if (!element.matches || !element.matches(MOTION_STAGGER_SELECTOR) || !element.parentElement) {
            return 0;
        }

        parent = element.parentElement;
        siblingIndex = staggerCounts.get(parent) || 0;
        staggerCounts.set(parent, siblingIndex + 1);

        return Math.min(siblingIndex, 5) * 45;
    }

    function getFacilitaRevealObserver() {
        if (facilitaRevealObserver || !('IntersectionObserver' in window)) {
            return facilitaRevealObserver;
        }

        facilitaRevealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) {
                    return;
                }

                entry.target.classList.add('is-revealed');
                facilitaRevealObserver.unobserve(entry.target);
            });
        }, {
            threshold: 0.01,
            rootMargin: '80px 0px 80px 0px'
        });

        return facilitaRevealObserver;
    }

    function revealFacilitaElementsInOrAboveView(forceAll) {
        var viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        Array.prototype.forEach.call(document.querySelectorAll('.facilita-reveal:not(.is-revealed)'), function (element) {
            if (forceAll) {
                element.classList.add('is-revealed');
                if (facilitaRevealObserver) {
                    facilitaRevealObserver.unobserve(element);
                }
                return;
            }
            var rect = element.getBoundingClientRect();
            if (rect.top < viewportHeight + 120 && rect.bottom > -200) {
                element.classList.add('is-revealed');
                if (facilitaRevealObserver) {
                    facilitaRevealObserver.unobserve(element);
                }
            }
        });
    }

    var facilitaRevealSafetyBound = false;

    function initFacilitaMotion() {
        var prefersReducedMotion = shouldReduceFacilitaMotion(
            window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
        );
        var observer = prefersReducedMotion ? null : getFacilitaRevealObserver();
        var viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        var elements = Array.prototype.slice.call(document.querySelectorAll(MOTION_SELECTORS));
        var staggerCounts = new WeakMap();
        var pendingElements = [];

        elements.forEach(function (element) {
            if (element.getAttribute('data-facilita-reveal-initialized') === 'true') {
                return;
            }

            element.setAttribute('data-facilita-reveal-initialized', 'true');
            element.classList.add('facilita-reveal');
            element.style.setProperty('--facilita-reveal-delay', getFacilitaRevealDelay(element, staggerCounts) + 'ms');

            if (element.matches('.facilita-store__media, .facilita-product-view__gallery')) {
                element.setAttribute('data-facilita-reveal', 'left');
            } else if (element.matches('.facilita-store__content, .facilita-club__form-col, .facilita-product-view__info')) {
                element.setAttribute('data-facilita-reveal', 'right');
            } else {
                element.setAttribute('data-facilita-reveal', 'up');
            }

            pendingElements.push(element);
        });

        if (prefersReducedMotion || !observer) {
            pendingElements.forEach(function (element) {
                element.setAttribute('data-facilita-reveal-initial', 'true');
                element.classList.add('is-revealed');
            });
        } else {
            var measurements = pendingElements.map(function (element) {
                return {
                    element: element,
                    rect: element.getBoundingClientRect()
                };
            });

            measurements.forEach(function (measurement) {
                var isInitiallyVisible = measurement.rect.top < viewportHeight + 80
                    && measurement.rect.bottom > -120;

                if (isInitiallyVisible) {
                    measurement.element.setAttribute('data-facilita-reveal-initial', 'true');
                    measurement.element.classList.add('is-revealed');
                } else {
                    observer.observe(measurement.element);
                }
            });
        }

        if (!facilitaRevealSafetyBound) {
            facilitaRevealSafetyBound = true;
            var scrollRevealTimer = null;
            var scheduleViewportReveal = function () {
                if (scrollRevealTimer !== null) {
                    return;
                }
                scrollRevealTimer = window.requestAnimationFrame(function () {
                    scrollRevealTimer = null;
                    revealFacilitaElementsInOrAboveView(false);
                });
            };
            window.addEventListener('scroll', scheduleViewportReveal, { passive: true });
            window.addEventListener('resize', scheduleViewportReveal, { passive: true });
            window.addEventListener('hashchange', function () {
                revealFacilitaElementsInOrAboveView(true);
            });
            window.setTimeout(function () {
                revealFacilitaElementsInOrAboveView(true);
            }, 1400);
        }
    }

    function initFacilitaScrollProgress() {
        var progress;

        if (document.querySelector('.facilita-scroll-progress')) {
            return;
        }

        progress = document.createElement('span');
        progress.className = 'facilita-scroll-progress';
        progress.setAttribute('aria-hidden', 'true');
        document.body.appendChild(progress);
    }

    function initFacilitaHomeStart() {
        if (facilitaHomeStartInitialized) {
            return;
        }
        facilitaHomeStartInitialized = true;

        var rawHash = window.location.hash || '';
        var isModalHash = rawHash.indexOf('#modal-fullscreen') === 0;
        if (isModalHash && window.history && typeof window.history.replaceState === 'function') {
            try {
                window.history.replaceState(null, '', window.location.pathname + window.location.search);
                rawHash = '';
            } catch (err) {}
        }

        var navType = 'navigate';
        try {
            var navEntries = window.performance && window.performance.getEntriesByType
                ? window.performance.getEntriesByType('navigation')
                : null;
            if (navEntries && navEntries[0] && navEntries[0].type) {
                navType = navEntries[0].type;
            }
        } catch (err) {}

        /* Em navegações novas (clicar em categoria ou produto) sem âncora real na URL,
           garante início limpo no topo (y=0) sem perder o comportamento nativo do botão Voltar. */
        if (navType === 'navigate' && !rawHash) {
            var userInteracted = false;
            var markUserScroll = function () { userInteracted = true; };
            window.addEventListener('touchstart', markUserScroll, { passive: true, once: true });
            window.addEventListener('wheel', markUserScroll, { passive: true, once: true });
            window.addEventListener('pointerdown', markUserScroll, { passive: true, once: true });

            var ensureTop = function () {
                if (!userInteracted && window.scrollY > 4) {
                    window.scrollTo(0, 0);
                }
            };
            ensureTop();
            window.requestAnimationFrame(ensureTop);
            window.addEventListener('load', function () {
                window.setTimeout(ensureTop, 40);
            }, { once: true });
        }
    }

    function initFacilitaVariantScrollToPhoto() {
        var singleProduct = document.getElementById('single-product');
        if (!singleProduct || singleProduct.getAttribute('data-facilita-variant-scroll-ready') === 'true') {
            return;
        }
        singleProduct.setAttribute('data-facilita-variant-scroll-ready', 'true');

        var flashTimer = null;
        function focusVariantGallery() {
            var gallery = singleProduct.querySelector('.facilita-product-view__gallery');
            var slider = singleProduct.querySelector('.product-detail-slider');
            if (!gallery) {
                return;
            }
            var header = document.querySelector('.js-head-main, .head-main');
            var headerOffset = (header ? header.getBoundingClientRect().height : 64) + 10;
            var rect = gallery.getBoundingClientRect();

            if (rect.top < headerOffset || rect.top > window.innerHeight * 0.45) {
                var targetY = Math.max(0, Math.round(window.scrollY + rect.top - headerOffset));
                window.scrollTo({ top: targetY, behavior: 'smooth' });
            }

            if (slider) {
                slider.classList.remove('is-variant-switched');
                void slider.offsetWidth;
                slider.classList.add('is-variant-switched');
                if (flashTimer) {
                    window.clearTimeout(flashTimer);
                }
                flashTimer = window.setTimeout(function () {
                    slider.classList.remove('is-variant-switched');
                }, 900);
            }
        }

        singleProduct.addEventListener('click', function (event) {
            var btn = event.target && event.target.closest ? event.target.closest('.js-insta-variant') : null;
            if (!btn) {
                return;
            }
            window.setTimeout(focusVariantGallery, 90);
        });

        singleProduct.addEventListener('change', function (event) {
            var sel = event.target && event.target.closest ? event.target.closest('.js-variation-option') : null;
            if (!sel) {
                return;
            }
            window.setTimeout(focusVariantGallery, 90);
        });
    }

    function initFacilitaBrandScroll(section) {
        var track;
        var motionPreference;
        var prefersReducedMotion;
        var observer;
        var animationFrame = null;
        var isVisible = false;
        var isHovering = false;
        var pauseUntil = 0;
        var virtualX = 0;
        var lastTimestamp = 0;
        var halfWidth = 0;
        var speedPxPerSec = 34;

        if (!section || section.getAttribute('data-facilita-brand-scroll-initialized') === 'true') {
            return;
        }

        track = section.querySelector('[data-facilita-brand-track]');

        if (!track) {
            return;
        }

        motionPreference = window.matchMedia
            ? window.matchMedia('(prefers-reduced-motion: reduce)')
            : null;
        prefersReducedMotion = shouldReduceFacilitaMotion(motionPreference);
        section.setAttribute('data-facilita-brand-scroll-initialized', 'true');

        if (prefersReducedMotion) {
            return;
        }

        /* Duplica os cards 1 vez para loop infinito sem pulo nem tranco */
        if (track.getAttribute('data-facilita-brands-cloned') !== 'true') {
            var originals = Array.prototype.slice.call(track.children);
            if (originals.length > 0) {
                var frag = document.createDocumentFragment();
                originals.forEach(function (node) {
                    var clone = node.cloneNode(true);
                    clone.setAttribute('aria-hidden', 'true');
                    clone.setAttribute('tabindex', '-1');
                    frag.appendChild(clone);
                });
                track.appendChild(frag);
                track.setAttribute('data-facilita-brands-cloned', 'true');
            }
        }

        section.classList.add('is-brand-scroll-active');

        function measureHalfWidth() {
            halfWidth = track.scrollWidth / 2;
        }

        function stopAnimation() {
            if (animationFrame !== null) {
                window.cancelAnimationFrame(animationFrame);
                animationFrame = null;
            }
            lastTimestamp = 0;
        }

        function tick(now) {
            animationFrame = null;

            if (!isVisible) {
                lastTimestamp = 0;
                return;
            }

            if (isHovering || Date.now() < pauseUntil) {
                lastTimestamp = now;
                virtualX = track.scrollLeft;
                animationFrame = window.requestAnimationFrame(tick);
                return;
            }

            if (!halfWidth || halfWidth < 100) {
                measureHalfWidth();
            }

            if (lastTimestamp > 0 && halfWidth > 0) {
                var dt = Math.min(48, now - lastTimestamp);
                virtualX += (dt / 1000) * speedPxPerSec;
                if (virtualX >= halfWidth) {
                    virtualX -= halfWidth;
                }
                track.scrollLeft = virtualX;
            }

            lastTimestamp = now;
            animationFrame = window.requestAnimationFrame(tick);
        }

        function startAnimation() {
            if (animationFrame === null && isVisible) {
                measureHalfWidth();
                virtualX = track.scrollLeft;
                lastTimestamp = 0;
                animationFrame = window.requestAnimationFrame(tick);
            }
        }

        function pauseForManualNavigation() {
            pauseUntil = Date.now() + 2400;
            virtualX = track.scrollLeft;
        }

        track.addEventListener('mouseenter', function () {
            isHovering = true;
        });

        track.addEventListener('mouseleave', function () {
            isHovering = false;
            virtualX = track.scrollLeft;
        });

        ['pointerdown', 'touchstart', 'wheel'].forEach(function (eventName) {
            track.addEventListener(eventName, pauseForManualNavigation, { passive: true });
        });

        track.addEventListener('scroll', function () {
            if (isHovering || Date.now() < pauseUntil) {
                virtualX = track.scrollLeft;
            }
        }, { passive: true });

        track.addEventListener('keydown', pauseForManualNavigation);
        window.addEventListener('resize', measureHalfWidth, { passive: true });

        if ('IntersectionObserver' in window) {
            observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.target !== section) {
                        return;
                    }

                    isVisible = entry.isIntersecting;

                    if (isVisible) {
                        startAnimation();
                    } else {
                        stopAnimation();
                    }
                });
            }, {
                threshold: 0,
                rootMargin: '12% 0px 12% 0px'
            });

            observer.observe(section);
        } else {
            isVisible = true;
            startAnimation();
        }
    }

    function initFacilitaStoreMap(map) {
        if (!map || map.getAttribute('data-facilita-map-initialized') === 'true') {
            return;
        }

        var frame = map.querySelector('[data-facilita-map-src]');

        if (!frame) {
            return;
        }

        map.setAttribute('data-facilita-map-initialized', 'true');

        function loadMap() {
            var source = frame.getAttribute('data-facilita-map-src');

            if (map.open && source && !frame.getAttribute('src')) {
                frame.setAttribute('src', source);
            }
        }

        map.addEventListener('toggle', loadMap);
        loadMap();
    }

    function initFacilitaCartFeedback() {
        var root = document.documentElement;
        var pendingProduct = null;
        var cartCountNode;
        var lastCartCount;

        if (root.getAttribute('data-facilita-cart-feedback') === 'true') {
            return;
        }

        root.setAttribute('data-facilita-cart-feedback', 'true');
        cartCountNode = document.querySelector('.js-cart-widget-amount');
        lastCartCount = cartCountNode ? parseInt(cartCountNode.textContent, 10) || 0 : 0;

        function findProductImage(origin) {
            var product = origin && origin.closest
                ? origin.closest('.js-product-container, [data-store^="product-item"], .product-detail')
                : null;
            var image = product
                ? product.querySelector('.js-product-image img, img.js-product-image, .item-image img, .product-detail-image img, img')
                : null;
            var rect;

            if (!image || !image.currentSrc && !image.src) {
                return;
            }

            rect = image.getBoundingClientRect();

            if (!rect.width || !rect.height) {
                return;
            }

            pendingProduct = {
                src: image.currentSrc || image.src,
                left: rect.left + Math.max(0, (rect.width - 68) / 2),
                top: rect.top + Math.max(0, (rect.height - 68) / 2)
            };
        }

        function findVisibleCartTarget() {
            var candidates = Array.prototype.slice.call(document.querySelectorAll(
                '[data-toggle="#modal-cart"], [data-component="cart-button"], .js-modal-open[href*="modal-fullscreen-cart"]'
            ));

            return candidates.find(function (candidate) {
                var rect = candidate.getBoundingClientRect();
                var style = window.getComputedStyle(candidate);

                return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
            }) || null;
        }

        function bumpCartControls() {
            Array.prototype.forEach.call(document.querySelectorAll(
                '[data-toggle="#modal-cart"], [data-component="cart-button"], .facilita-mobile-dock__cart'
            ), function (control) {
                control.classList.remove('is-facilita-cart-bumping');
                void control.offsetWidth;
                control.classList.add('is-facilita-cart-bumping');
                window.setTimeout(function () {
                    control.classList.remove('is-facilita-cart-bumping');
                }, 720);
            });
        }

        function flyProductToCart() {
            var target = findVisibleCartTarget();
            var targetRect;
            var clone;
            var deltaX;
            var deltaY;
            var reduceMotion = window.matchMedia
                && window.matchMedia('(prefers-reduced-motion: reduce)').matches
                && !isFacilitaStorePreview();

            if (!pendingProduct || !target || reduceMotion) {
                pendingProduct = null;
                return;
            }

            targetRect = target.getBoundingClientRect();
            deltaX = targetRect.left + targetRect.width / 2 - pendingProduct.left - 34;
            deltaY = targetRect.top + targetRect.height / 2 - pendingProduct.top - 34;
            clone = document.createElement('img');
            clone.className = 'facilita-cart-fly';
            clone.src = pendingProduct.src;
            clone.alt = '';
            clone.setAttribute('aria-hidden', 'true');
            clone.style.left = pendingProduct.left + 'px';
            clone.style.top = pendingProduct.top + 'px';
            document.body.appendChild(clone);

            window.requestAnimationFrame(function () {
                clone.style.transition = 'transform 760ms cubic-bezier(.22,1,.36,1), opacity 680ms ease';
                clone.style.transform = 'translate3d(' + deltaX + 'px,' + deltaY + 'px,0) scale(.22) rotate(7deg)';
                clone.style.opacity = '0.15';
            });

            window.setTimeout(function () {
                if (clone.parentNode) {
                    clone.parentNode.removeChild(clone);
                }
            }, 820);
            pendingProduct = null;
        }

        document.addEventListener('submit', function (event) {
            if (event.target && event.target.matches('.js-product-form, form[action*="cart"]')) {
                findProductImage(event.target);
            }
        }, true);

        document.addEventListener('click', function (event) {
            var addButton = event.target && event.target.closest
                ? event.target.closest('.js-prod-submit-form, .js-addtocart, [data-store="product-buy-button"]')
                : null;

            if (addButton) {
                findProductImage(addButton);
            }
        }, true);

        document.addEventListener('cart.released', function () {
            var currentNode = document.querySelector('.js-cart-widget-amount');
            var currentCount = currentNode ? parseInt(currentNode.textContent, 10) || 0 : lastCartCount;
            var itemWasAdded = currentCount > lastCartCount;

            lastCartCount = currentCount;

            if (!itemWasAdded) {
                pendingProduct = null;
                return;
            }

            bumpCartControls();
            flyProductToCart();

            window.setTimeout(function () {
                var items = document.querySelectorAll('#modal-cart .js-cart-item');
                var freshItem = items.length ? items[items.length - 1] : null;

                if (!freshItem) {
                    return;
                }

                freshItem.classList.remove('is-facilita-fresh');
                void freshItem.offsetWidth;
                freshItem.classList.add('is-facilita-fresh');
                window.setTimeout(function () {
                    freshItem.classList.remove('is-facilita-fresh');
                }, 900);
            }, 120);
        });
    }

    var FAVORITES_STORAGE_KEY = 'facilita:favorites:v1';
    var FAVORITES_LIMIT = 80;
    var facilitaFavoritesMemory = [];
    var facilitaFavoritesEventsReady = false;
    var facilitaFavoritesToastTimer = null;
    var facilitaFavoritesLastFocus = null;

    function readFacilitaFavorites() {
        var stored;
        var parsed;

        try {
            stored = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
            parsed = stored ? JSON.parse(stored) : [];

            if (Array.isArray(parsed)) {
                facilitaFavoritesMemory = parsed.filter(function (item) {
                    return item && item.id && item.name && item.url;
                }).slice(0, FAVORITES_LIMIT);
            }
        } catch (error) {
            // Private browsing can block storage. The in-memory list keeps the feature usable.
        }

        return facilitaFavoritesMemory.slice();
    }

    function writeFacilitaFavorites(items) {
        facilitaFavoritesMemory = items.slice(0, FAVORITES_LIMIT);

        try {
            window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(facilitaFavoritesMemory));
        } catch (error) {
            // Keep the current-session fallback when persistent storage is unavailable.
        }

        return facilitaFavoritesMemory.slice();
    }

    function safeFacilitaProductUrl(value) {
        var url;

        try {
            url = new URL(value || '/', window.location.origin);
            return url.origin === window.location.origin ? url.href : window.location.origin + '/';
        } catch (error) {
            return window.location.origin + '/';
        }
    }

    function safeFacilitaImageUrl(value) {
        var url;

        if (!value) {
            return '';
        }

        try {
            url = new URL(value, window.location.origin);
            return /^(https?:)$/.test(url.protocol) ? url.href : '';
        } catch (error) {
            return '';
        }
    }

    function resolveFacilitaImageCandidate(image) {
        var candidates;
        var i;
        var val;
        var firstSrcset;

        if (!image) {
            return '';
        }

        firstSrcset = String(image.getAttribute('data-srcset') || image.getAttribute('srcset') || '').split(',')[0].trim().split(/\s+/)[0] || '';
        candidates = [
            image.currentSrc,
            image.getAttribute('data-src'),
            firstSrcset,
            image.getAttribute('src')
        ];

        for (i = 0; i < candidates.length; i += 1) {
            val = String(candidates[i] || '').trim();
            if (val && val.indexOf('empty-placeholder') === -1 && val.indexOf('data:image/') !== 0) {
                return safeFacilitaImageUrl(val);
            }
        }

        return '';
    }

    function getFacilitaFavoriteFromButton(button) {
        var id = String(button.getAttribute('data-favorite-id') || '').trim();
        var url = safeFacilitaProductUrl(button.getAttribute('data-favorite-url'));
        var name = String(button.getAttribute('data-favorite-name') || 'Produto Facilita').trim();
        var rawImage = String(button.getAttribute('data-favorite-image') || '').trim();
        var resolvedImage = (rawImage && rawImage.indexOf('empty-placeholder') === -1 && rawImage.indexOf('data:image/') !== 0)
            ? safeFacilitaImageUrl(rawImage)
            : '';

        if (!resolvedImage && button.closest) {
            var card = button.closest('[data-product-id], .facilita-card, .js-item-product, #single-product');
            var cardImg = card ? (card.querySelector('.facilita-product-fallback-image, .js-item-image, .js-product-slide-img, img')) : null;
            resolvedImage = resolveFacilitaImageCandidate(cardImg);
        }

        return {
            id: id || url,
            url: url,
            name: name.slice(0, 180),
            image: resolvedImage,
            price: String(button.getAttribute('data-favorite-price') || '').trim().slice(0, 80),
            brand: String(button.getAttribute('data-favorite-brand') || '').trim().slice(0, 80),
            addedAt: Date.now()
        };
    }

    function isFacilitaFavorite(id, items) {
        return items.some(function (item) {
            return String(item.id) === String(id);
        });
    }

    function setFacilitaFavoriteButtonState(button, active) {
        var name = button.getAttribute('data-favorite-name') || 'produto';
        var label = button.querySelector('[data-facilita-favorite-label]');

        button.classList.toggle('is-favorite', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
        button.setAttribute('aria-label', (active ? 'Remover ' : 'Salvar ') + name + (active ? ' dos favoritos' : ' nos favoritos'));

        if (label) {
            label.textContent = active ? 'Salvo nos favoritos' : 'Salvar nos favoritos';
        }
    }

    function syncFacilitaFavoriteControls(items) {
        var favorites = items || readFacilitaFavorites();
        var count = favorites.length;

        Array.prototype.forEach.call(document.querySelectorAll('[data-facilita-favorite]'), function (button) {
            setFacilitaFavoriteButtonState(button, isFacilitaFavorite(button.getAttribute('data-favorite-id'), favorites));
        });

        Array.prototype.forEach.call(document.querySelectorAll('[data-facilita-favorites-count]'), function (badge) {
            badge.textContent = count > 99 ? '99+' : String(count);
            badge.classList.toggle('d-none', count === 0);
        });
    }

    function showFacilitaFavoriteToast(message) {
        var toast = document.querySelector('[data-facilita-favorites-toast]');
        var text = toast ? toast.querySelector('[data-facilita-favorites-toast-text]') : null;

        if (!toast || !text) {
            return;
        }

        window.clearTimeout(facilitaFavoritesToastTimer);
        text.textContent = message;
        toast.hidden = false;
        window.requestAnimationFrame(function () {
            toast.classList.add('is-visible');
        });

        facilitaFavoritesToastTimer = window.setTimeout(function () {
            toast.classList.remove('is-visible');
            window.setTimeout(function () {
                if (!toast.classList.contains('is-visible')) {
                    toast.hidden = true;
                }
            }, 220);
        }, 2300);
    }

    function createFacilitaFavoriteListItem(item) {
        var listItem = document.createElement('li');
        var mediaLink = document.createElement('a');
        var image = document.createElement('img');
        var info = document.createElement('div');
        var brand = document.createElement('span');
        var nameLink = document.createElement('a');
        var price = document.createElement('strong');
        var actions = document.createElement('div');
        var viewLink = document.createElement('a');
        var removeButton = document.createElement('button');
        var productUrl = safeFacilitaProductUrl(item.url);

        listItem.className = 'facilita-favorites__item';
        listItem.setAttribute('data-favorite-item-id', item.id);

        mediaLink.className = 'facilita-favorites__media';
        mediaLink.href = productUrl;
        mediaLink.setAttribute('aria-label', 'Ver ' + item.name);

        image.alt = item.name;
        image.loading = 'lazy';
        image.src = safeFacilitaImageUrl(item.image) || "{{ 'images/empty-placeholder.png' | static_url }}";
        image.addEventListener('error', function () {
            image.src = "{{ 'images/empty-placeholder.png' | static_url }}";
        }, { once: true });
        mediaLink.appendChild(image);

        info.className = 'facilita-favorites__info';
        if (item.brand) {
            brand.className = 'facilita-favorites__brand';
            brand.textContent = item.brand;
            info.appendChild(brand);
        }

        nameLink.className = 'facilita-favorites__name';
        nameLink.href = productUrl;
        nameLink.textContent = item.name;
        info.appendChild(nameLink);

        if (item.price) {
            price.className = 'facilita-favorites__price';
            price.textContent = item.price;
            info.appendChild(price);
        }

        actions.className = 'facilita-favorites__actions';
        viewLink.className = 'facilita-favorites__view';
        viewLink.href = productUrl;
        viewLink.textContent = 'Ver produto';

        removeButton.type = 'button';
        removeButton.className = 'facilita-favorites__remove';
        removeButton.setAttribute('data-facilita-favorite-remove', item.id);
        removeButton.setAttribute('aria-label', 'Remover ' + item.name + ' dos favoritos');
        removeButton.textContent = 'Remover';

        actions.appendChild(viewLink);
        actions.appendChild(removeButton);
        info.appendChild(actions);
        listItem.appendChild(mediaLink);
        listItem.appendChild(info);

        return listItem;
    }

    function renderFacilitaFavorites() {
        var modal = document.querySelector('[data-facilita-favorites-modal]');
        var list = modal ? modal.querySelector('[data-facilita-favorites-list]') : null;
        var empty = modal ? modal.querySelector('[data-facilita-favorites-empty]') : null;
        var items = readFacilitaFavorites();

        if (!modal || !list || !empty) {
            syncFacilitaFavoriteControls(items);
            return;
        }

        while (list.firstChild) {
            list.removeChild(list.firstChild);
        }

        items.forEach(function (item) {
            list.appendChild(createFacilitaFavoriteListItem(item));
        });

        list.hidden = items.length === 0;
        empty.hidden = items.length > 0;

        Array.prototype.forEach.call(modal.querySelectorAll('[data-facilita-favorites-total]'), function (node) {
            node.textContent = String(items.length);
        });
        Array.prototype.forEach.call(modal.querySelectorAll('[data-facilita-favorites-plural]'), function (node) {
            node.hidden = items.length === 1;
        });

        syncFacilitaFavoriteControls(items);
    }

    function closeFacilitaNativeModals(exceptSelector) {
        var openModals = Array.prototype.slice.call(document.querySelectorAll('.js-modal.modal-show'));
        openModals.forEach(function (modalEl) {
            if (exceptSelector && modalEl.matches && modalEl.matches(exceptSelector)) {
                return;
            }
            var id = modalEl.getAttribute('id');
            modalEl.classList.remove('modal-show');
            modalEl.style.display = 'none';
            if (id) {
                var overlay = document.querySelector('.js-modal-overlay[data-modal-id="#' + id + '"]');
                if (overlay) {
                    overlay.style.display = 'none';
                }
            }
        });
        if (!exceptSelector || document.querySelectorAll('.js-modal.modal-show').length === 0) {
            document.body.classList.remove('overflow-none', 'move-right');
        }
    }

    function openFacilitaFavorites() {
        var modal = document.querySelector('[data-facilita-favorites-modal]');
        var panel = modal ? modal.querySelector('.facilita-favorites__panel') : null;

        if (!modal || !panel) {
            return;
        }

        if (!modal.hidden && modal.classList.contains('is-open')) {
            closeFacilitaFavorites();
            return;
        }

        closeFacilitaNativeModals();
        facilitaFavoritesLastFocus = document.activeElement;
        renderFacilitaFavorites();
        modal.hidden = false;
        document.documentElement.classList.add('facilita-favorites-open');
        window.requestAnimationFrame(function () {
            modal.classList.add('is-open');
            panel.focus();
        });
    }

    function closeFacilitaFavorites(immediate) {
        var modal = document.querySelector('[data-facilita-favorites-modal]');

        if (!modal || modal.hidden) {
            return;
        }

        modal.classList.remove('is-open');
        document.documentElement.classList.remove('facilita-favorites-open');
        if (immediate) {
            modal.hidden = true;
            return;
        }
        window.setTimeout(function () {
            if (!modal.classList.contains('is-open')) {
                modal.hidden = true;
            }
        }, 260);

        if (facilitaFavoritesLastFocus && facilitaFavoritesLastFocus.focus) {
            facilitaFavoritesLastFocus.focus();
        }
    }

    function toggleFacilitaFavorite(button) {
        var item = getFacilitaFavoriteFromButton(button);
        var items = readFacilitaFavorites();
        var active = isFacilitaFavorite(item.id, items);

        if (active) {
            items = items.filter(function (favorite) {
                return String(favorite.id) !== String(item.id);
            });
            showFacilitaFavoriteToast('Removido dos favoritos');
        } else {
            items.unshift(item);
            showFacilitaFavoriteToast('Salvo nos favoritos');
        }

        writeFacilitaFavorites(items);
        renderFacilitaFavorites();
    }

    function removeFacilitaFavorite(id) {
        var items = readFacilitaFavorites().filter(function (item) {
            return String(item.id) !== String(id);
        });

        writeFacilitaFavorites(items);
        renderFacilitaFavorites();
        showFacilitaFavoriteToast('Removido dos favoritos');
    }

    function getFacilitaCardProductId(card) {
        var direct = card.getAttribute('data-product-id');
        var storeData = card.getAttribute('data-store') || '';
        var match = storeData.match(/product(?:-item)?-(\d+)/);

        return direct || (match ? match[1] : '');
    }

    function createFacilitaInjectedFavorite(card) {
        var media;
        var link;
        var image;
        var name;
        var price;
        var button;
        var id;

        if (!card || card.closest('#single-product') || card.querySelector('[data-facilita-favorite]')) {
            return;
        }

        id = getFacilitaCardProductId(card);
        media = card.querySelector('[data-store^="product-item-image-"], .item-image, .js-product-image, .facilita-card__media');
        link = media ? media.querySelector('a[href]') : card.querySelector('a[href]');
        image = media
            ? (media.querySelector('.facilita-product-fallback-image') || media.querySelector('img'))
            : card.querySelector('img');
        name = card.querySelector('.js-product-name, [data-store*="product-name"], .item-name, h3, h2');
        price = card.querySelector('.js-price-display, [data-product-price], .item-price');

        if (!id || !media || !link || !name) {
            return;
        }

        button = document.createElement('button');
        button.type = 'button';
        button.className = 'facilita-card__wish facilita-favorite-button facilita-favorite-button--injected';
        button.setAttribute('data-facilita-favorite', '');
        button.setAttribute('data-favorite-id', id);
        button.setAttribute('data-favorite-url', link.href);
        button.setAttribute('data-favorite-name', name.textContent.trim());
        button.setAttribute('data-favorite-image', resolveFacilitaImageCandidate(image));
        button.setAttribute('data-favorite-price', price ? price.textContent.trim() : '');
        button.setAttribute('aria-pressed', 'false');
        button.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M20 8.7c0 4.8-8 10-8 10s-8-5.2-8-10A4.3 4.3 0 0 1 12 6a4.3 4.3 0 0 1 8 2.7Z"></path></svg>';
        media.appendChild(button);
    }

    function scanFacilitaFavoriteProducts() {
        Array.prototype.forEach.call(document.querySelectorAll('[data-product-id]'), createFacilitaInjectedFavorite);
        syncFacilitaFavoriteControls();
    }

    function initFacilitaFavorites() {
        scanFacilitaFavoriteProducts();

        if (facilitaFavoritesEventsReady) {
            return;
        }

        facilitaFavoritesEventsReady = true;
        readFacilitaFavorites();
        renderFacilitaFavorites();

        /* Capture phase: opening Cart, Menu or Search ALWAYS closes Favorites and any other open drawer first */
        document.addEventListener('click', function (event) {
            if (!event.target || !event.target.closest) {
                return;
            }
            var nativeOpener = event.target.closest('.js-modal-open, .js-fullscreen-modal-open, [data-toggle="#modal-cart"], [data-toggle="#nav-hamburger"], [data-toggle="#nav-search"]');
            if (nativeOpener) {
                var targetSel = nativeOpener.getAttribute('data-toggle') || '';
                closeFacilitaFavorites(true);
                closeFacilitaNativeModals(targetSel || null);
            }
        }, true);

        document.addEventListener('click', function (event) {
            var favoriteButton = event.target.closest ? event.target.closest('[data-facilita-favorite]') : null;
            var openButton = event.target.closest ? event.target.closest('[data-facilita-favorites-open]') : null;
            var closeButton = event.target.closest ? event.target.closest('[data-facilita-favorites-close]') : null;
            var removeButton = event.target.closest ? event.target.closest('[data-facilita-favorite-remove]') : null;

            if (favoriteButton) {
                event.preventDefault();
                event.stopPropagation();
                toggleFacilitaFavorite(favoriteButton);
                return;
            }

            if (openButton) {
                event.preventDefault();
                openFacilitaFavorites();
                return;
            }

            if (closeButton) {
                event.preventDefault();
                closeFacilitaFavorites();
                return;
            }

            if (removeButton) {
                event.preventDefault();
                removeFacilitaFavorite(removeButton.getAttribute('data-facilita-favorite-remove'));
            }
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                closeFacilitaFavorites();
            }
        });

        window.addEventListener('storage', function (event) {
            if (event.key === FAVORITES_STORAGE_KEY) {
                renderFacilitaFavorites();
            }
        });

        window.FacilitaFavorites = {
            open: openFacilitaFavorites,
            close: closeFacilitaFavorites,
            list: readFacilitaFavorites
        };

        if (window.location.hash === '#favoritos') {
            window.setTimeout(openFacilitaFavorites, 80);
        }
    }

    function initFacilitaWhatsappLead(form) {
        var phoneInput;
        var messageInput;

        if (!form || form.getAttribute('data-facilita-whatsapp-ready') === 'true') {
            return;
        }

        phoneInput = form.querySelector('[data-facilita-whatsapp-input]');
        messageInput = form.querySelector('[data-facilita-whatsapp-message]');

        if (!phoneInput) {
            return;
        }

        form.setAttribute('data-facilita-whatsapp-ready', 'true');

        function digitsOnly(value) {
            return String(value || '').replace(/\D/g, '').slice(0, 11);
        }

        function formatPhone(value) {
            var digits = digitsOnly(value);

            if (digits.length <= 2) {
                return digits.length ? '(' + digits : '';
            }

            if (digits.length <= 6) {
                return '(' + digits.slice(0, 2) + ') ' + digits.slice(2);
            }

            if (digits.length <= 10) {
                return '(' + digits.slice(0, 2) + ') ' + digits.slice(2, 6) + '-' + digits.slice(6);
            }

            return '(' + digits.slice(0, 2) + ') ' + digits.slice(2, 7) + '-' + digits.slice(7);
        }

        function validatePhone() {
            var digits = digitsOnly(phoneInput.value);
            var valid = digits.length === 10 || digits.length === 11;

            phoneInput.setCustomValidity(valid ? '' : 'Informe um WhatsApp com DDD.');
            return valid;
        }

        phoneInput.addEventListener('input', function () {
            phoneInput.value = formatPhone(phoneInput.value);
            phoneInput.setCustomValidity('');
        });

        phoneInput.addEventListener('blur', validatePhone);

        form.addEventListener('submit', function (event) {
            var nameInput = form.querySelector('[name="name"]');
            var formattedPhone = formatPhone(phoneInput.value);

            phoneInput.value = formattedPhone;

            if (!validatePhone()) {
                event.preventDefault();
                phoneInput.reportValidity();
                return;
            }

            if (messageInput) {
                messageInput.value = 'Inscrição no Clube Facilita por WhatsApp. Nome: '
                    + (nameInput ? nameInput.value.trim() : '')
                    + ' | WhatsApp: ' + formattedPhone
                    + ' | Consentimento para novidades: sim.';
            }
        });
    }

    function initFacilitaProductReviews(section) {
        var app;
        var emptyState;
        var summaryLink;
        var summaryCta;
        var observer;

        if (!section || section.getAttribute('data-facilita-reviews-ready') === 'true') {
            return;
        }

        app = section.querySelector('[data-facilita-reviews-app]');
        emptyState = section.querySelector('[data-facilita-reviews-empty]');
        summaryLink = document.querySelector('[data-facilita-rating-summary]');
        summaryCta = summaryLink ? summaryLink.querySelector('[data-facilita-rating-cta]') : null;

        if (!app || !emptyState) {
            return;
        }

        section.setAttribute('data-facilita-reviews-ready', 'true');

        if (summaryLink && summaryLink.getAttribute('data-facilita-rating-bound') !== 'true') {
            summaryLink.setAttribute('data-facilita-rating-bound', 'true');
            summaryLink.addEventListener('click', function (event) {
                event.preventDefault();
                section.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        }

        function syncReviewsState() {
            var hasAppContent = app.children.length > 0 || app.textContent.trim().length > 0;

            section.classList.toggle('is-empty', !hasAppContent);
            section.classList.toggle('has-reviews-app', hasAppContent);
            emptyState.setAttribute('aria-hidden', hasAppContent ? 'true' : 'false');

            if (summaryLink) {
                summaryLink.classList.toggle('has-reviews', hasAppContent);
                if (summaryCta) {
                    summaryCta.textContent = hasAppContent ? 'Ver avaliações ↓' : 'Ver opiniões ↓';
                }
            }
        }

        syncReviewsState();

        if ('MutationObserver' in window) {
            observer = new MutationObserver(syncReviewsState);
            observer.observe(app, { childList: true, subtree: true, characterData: true });
        }

        window.setTimeout(syncReviewsState, 1200);
        window.setTimeout(syncReviewsState, 3500);
    }

    function initFacilitaUpsellCarousel() {
        Array.prototype.forEach.call(document.querySelectorAll('.facilita-product-upsell'), function (section) {
            if (section.getAttribute('data-facilita-upsell-ready') === 'true') {
                return;
            }
            var track = section.querySelector('[data-facilita-upsell-track]');
            var prevBtn = section.querySelector('[data-facilita-upsell-prev]');
            var nextBtn = section.querySelector('[data-facilita-upsell-next]');
            if (!track) {
                return;
            }
            section.setAttribute('data-facilita-upsell-ready', 'true');

            function updateButtons() {
                if (!prevBtn || !nextBtn) {
                    return;
                }
                var maxScroll = Math.max(0, track.scrollWidth - track.clientWidth - 4);
                prevBtn.disabled = track.scrollLeft <= 4;
                nextBtn.disabled = track.scrollLeft >= maxScroll;
            }

            if (prevBtn) {
                prevBtn.addEventListener('click', function () {
                    var step = Math.max(240, Math.round(track.clientWidth * 0.75));
                    track.scrollBy({ left: -step, behavior: 'smooth' });
                });
            }

            if (nextBtn) {
                nextBtn.addEventListener('click', function () {
                    var step = Math.max(240, Math.round(track.clientWidth * 0.75));
                    track.scrollBy({ left: step, behavior: 'smooth' });
                });
            }

            track.addEventListener('scroll', updateButtons, { passive: true });
            window.addEventListener('resize', updateButtons);
            updateButtons();
        });
    }

    var facilitaModalEscapeBound = false;

    function initFacilitaModalGuards() {
        if (facilitaModalEscapeBound) {
            return;
        }
        facilitaModalEscapeBound = true;

        document.addEventListener('keydown', function (event) {
            if (event.key !== 'Escape') {
                return;
            }
            var openModals = Array.prototype.slice.call(document.querySelectorAll('.js-modal.modal-show'));
            if (!openModals.length) {
                return;
            }
            openModals.forEach(function (modal) {
                var closeTrigger = modal.querySelector('.js-modal-close');
                if (closeTrigger) {
                    closeTrigger.click();
                } else {
                    modal.classList.remove('modal-show');
                    modal.style.display = 'none';
                    var overlay = document.querySelector('.js-modal-overlay[data-modal-id="#' + modal.id + '"]');
                    if (overlay) {
                        overlay.style.display = 'none';
                    }
                }
            });
            document.body.classList.remove('overflow-none', 'move-right');
        });
    }

    function initFacilitaCategoryPills() {
        Array.prototype.forEach.call(document.querySelectorAll('.facilita-cat-pills__track'), function (track) {
            if (track.getAttribute('data-facilita-pills-ready') === 'true') {
                return;
            }
            track.setAttribute('data-facilita-pills-ready', 'true');
            var activePill = track.querySelector('.facilita-cat-pills__item.is-active');
            if (!activePill || track.scrollWidth <= track.clientWidth) {
                return;
            }
            var targetLeft = Math.max(0, activePill.offsetLeft - ((track.clientWidth - activePill.clientWidth) / 2));
            track.scrollLeft = targetLeft;
        });
    }

    function initFacilitaPalettePreview() {
        var allowed = { seda: true, champagne: true, areia: true };
        var storageKey = 'facilita_paleta_preview';
        var selected = '';
        try {
            var params = new URLSearchParams(window.location.search || '');
            var qp = (params.get('paleta') || '').toLowerCase().trim();
            if (qp === 'branco' || qp === 'padrao' || qp === 'off' || qp === 'reset') {
                window.sessionStorage.removeItem(storageKey);
                document.documentElement.removeAttribute('data-facilita-paleta');
                return;
            }
            if (allowed[qp]) {
                selected = qp;
                window.sessionStorage.setItem(storageKey, qp);
            } else {
                var saved = (window.sessionStorage.getItem(storageKey) || '').toLowerCase().trim();
                if (allowed[saved]) {
                    selected = saved;
                }
            }
        } catch (err) {
            selected = '';
        }

        if (selected) {
            document.documentElement.setAttribute('data-facilita-paleta', selected);
        }
    }

    function initFacilitaEditorialReveal() {
        var cards = Array.prototype.slice.call(
            document.querySelectorAll('.facilita-gift, .facilita-proof__card')
        );
        if (!cards.length) {
            return;
        }
        var reduceMotion = shouldReduceFacilitaMotion(
            window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
        );
        if (reduceMotion || !('IntersectionObserver' in window)) {
            cards.forEach(function (card) {
                card.classList.add('is-revealed');
            });
            return;
        }

        cards.forEach(function (card, idx) {
            if (card.getAttribute('data-facilita-reveal-bound') === 'true') {
                return;
            }
            card.setAttribute('data-facilita-reveal-bound', 'true');
            card.classList.add('has-scroll-reveal');
            card.style.setProperty('--reveal-delay', ((idx % 4) * 85) + 'ms');
        });

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting || entry.boundingClientRect.top < (window.innerHeight || 900) + 120) {
                    entry.target.classList.add('is-revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.01, rootMargin: '120px 0px 120px 0px' });

        function revealVisibleOrPassed() {
            var cutoff = (window.innerHeight || 900) + 160;
            cards.forEach(function (card) {
                if (card.classList.contains('is-revealed')) {
                    return;
                }
                var rect = card.getBoundingClientRect();
                if (rect.top < cutoff) {
                    card.classList.add('is-revealed');
                    observer.unobserve(card);
                }
            });
        }

        cards.forEach(function (card) {
            if (!card.classList.contains('is-revealed')) {
                observer.observe(card);
            }
        });

        var revealRaf = null;
        function scheduleRevealSweep() {
            if (revealRaf !== null) {
                return;
            }
            revealRaf = window.requestAnimationFrame(function () {
                revealRaf = null;
                revealVisibleOrPassed();
            });
        }

        window.addEventListener('scroll', scheduleRevealSweep, { passive: true });
        window.addEventListener('resize', scheduleRevealSweep, { passive: true });
        window.addEventListener('hashchange', scheduleRevealSweep, { passive: true });
        revealVisibleOrPassed();
        window.setTimeout(revealVisibleOrPassed, 600);
    }

    function initFacilitaCategoryCirclesNav() {
        var section = document.querySelector('#categorias.facilita-categories');
        if (!section || section.getAttribute('data-facilita-cat-nav-ready') === 'true') {
            return;
        }
        var track = section.querySelector('[data-facilita-category-track]');
        if (!track) {
            return;
        }
        section.setAttribute('data-facilita-cat-nav-ready', 'true');

        var motionPreference = window.matchMedia
            ? window.matchMedia('(prefers-reduced-motion: reduce)')
            : null;
        if (shouldReduceFacilitaMotion(motionPreference)) {
            return;
        }

        var originals = Array.prototype.slice.call(track.children);
        var originalCount = originals.length;
        if (!originalCount) {
            return;
        }

        /* Duplica os 12 círculos 1 vez para loop horizontal infinito sem costura */
        if (track.getAttribute('data-facilita-cats-cloned') !== 'true') {
            var frag = document.createDocumentFragment();
            originals.forEach(function (node) {
                var clone = node.cloneNode(true);
                clone.setAttribute('aria-hidden', 'true');
                var link = clone.querySelector('a');
                if (link) {
                    link.setAttribute('tabindex', '-1');
                }
                frag.appendChild(clone);
            });
            track.appendChild(frag);
            track.setAttribute('data-facilita-cats-cloned', 'true');
        }

        section.classList.add('is-cat-marquee-active');

        var animationFrame = null;
        var isVisible = true;
        var isHovering = false;
        var isFocused = false;
        var pauseUntil = 0;
        var virtualX = 0;
        var lastTimestamp = 0;
        var loopWidth = 0;

        function getSpeedPxPerSec() {
            return window.innerWidth >= 768 ? 16 : 14;
        }

        function measureLoopWidth() {
            if (track.children.length > originalCount) {
                var first = track.children[0];
                var firstClone = track.children[originalCount];
                var delta = firstClone.offsetLeft - first.offsetLeft;
                if (delta > 100) {
                    loopWidth = delta;
                    return;
                }
            }
            loopWidth = track.scrollWidth / 2;
        }

        function stopAnimation() {
            if (animationFrame !== null) {
                window.cancelAnimationFrame(animationFrame);
                animationFrame = null;
            }
            lastTimestamp = 0;
        }

        function tick(now) {
            animationFrame = null;
            if (!isVisible || document.hidden) {
                lastTimestamp = 0;
                return;
            }

            if (isHovering || isFocused || Date.now() < pauseUntil) {
                lastTimestamp = now;
                virtualX = track.scrollLeft;
                animationFrame = window.requestAnimationFrame(tick);
                return;
            }

            if (!loopWidth || loopWidth < 100) {
                measureLoopWidth();
            }

            if (lastTimestamp > 0 && loopWidth > 0) {
                var dt = Math.min(64, now - lastTimestamp);
                virtualX += (dt / 1000) * getSpeedPxPerSec();
                if (virtualX >= loopWidth) {
                    virtualX -= loopWidth;
                } else if (virtualX < 0) {
                    virtualX += loopWidth;
                }
                track.scrollLeft = virtualX;
            }

            lastTimestamp = now;
            animationFrame = window.requestAnimationFrame(tick);
        }

        function startAnimation() {
            if (animationFrame === null && isVisible && !document.hidden) {
                measureLoopWidth();
                virtualX = track.scrollLeft;
                lastTimestamp = 0;
                animationFrame = window.requestAnimationFrame(tick);
            }
        }

        function pauseForManualNavigation() {
            pauseUntil = Date.now() + 1800;
            virtualX = track.scrollLeft;
        }

        track.addEventListener('mouseenter', function () {
            isHovering = true;
        });

        track.addEventListener('mouseleave', function () {
            isHovering = false;
            virtualX = track.scrollLeft;
        });

        track.addEventListener('focusin', function () {
            isFocused = true;
        });

        track.addEventListener('focusout', function () {
            isFocused = false;
            virtualX = track.scrollLeft;
        });

        ['pointerdown', 'touchstart', 'wheel'].forEach(function (eventName) {
            track.addEventListener(eventName, pauseForManualNavigation, { passive: true });
        });

        track.addEventListener('scroll', function () {
            if (isHovering || isFocused || Date.now() < pauseUntil) {
                if (loopWidth > 0) {
                    if (track.scrollLeft >= loopWidth) {
                        track.scrollLeft -= loopWidth;
                    }
                }
                virtualX = track.scrollLeft;
            }
        }, { passive: true });

        window.addEventListener('resize', measureLoopWidth, { passive: true });
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                stopAnimation();
            } else {
                startAnimation();
            }
        });

        if ('IntersectionObserver' in window) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    isVisible = entry.isIntersecting;
                    if (isVisible) {
                        startAnimation();
                    } else {
                        stopAnimation();
                    }
                });
            }, { threshold: 0.01, rootMargin: '120px 0px' });
            observer.observe(section);
        }

        measureLoopWidth();
        startAnimation();
    }

    function initFacilitaFooterSignatureReveal() {
        var sig = document.querySelector('.facilita-footer__signature');
        if (!sig || sig.getAttribute('data-facilita-sig-ready') === 'true') {
            return;
        }
        sig.setAttribute('data-facilita-sig-ready', 'true');
        var reduceMotion = shouldReduceFacilitaMotion(
            window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
        );
        if (reduceMotion || !('IntersectionObserver' in window)) {
            sig.classList.add('is-signature-visible');
            return;
        }
        sig.classList.add('has-signature-motion');
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    sig.classList.add('is-signature-visible');
                }
            });
        }, { threshold: 0.2 });
        observer.observe(sig);
    }

    function initFacilitaCookieGuard() {
        var banners = Array.prototype.slice.call(document.querySelectorAll('.js-notification-cookie-banner'));
        if (banners.length > 1) {
            banners.slice(1).forEach(function (extra) {
                if (extra && extra.parentNode) {
                    extra.parentNode.removeChild(extra);
                }
            });
        }
        var accepted = false;
        try {
            if (window.localStorage && window.localStorage.getItem('facilita_cookie_consent_v1') === '1') {
                accepted = true;
            }
        } catch (err) {}
        if (document.cookie && document.cookie.indexOf('facilita_cookie_ok=1') !== -1) {
            accepted = true;
        }
        if (accepted) {
            banners.forEach(function (banner) {
                banner.style.display = 'none';
            });
        }
        document.addEventListener('click', function (event) {
            var btn = event.target && event.target.closest ? event.target.closest('.js-acknowledge-cookies') : null;
            if (!btn) {
                return;
            }
            try {
                if (window.localStorage) {
                    window.localStorage.setItem('facilita_cookie_consent_v1', '1');
                }
            } catch (err) {}
            try {
                document.cookie = 'facilita_cookie_ok=1; path=/; max-age=31536000; SameSite=Lax';
            } catch (err) {}
            Array.prototype.forEach.call(document.querySelectorAll('.js-notification-cookie-banner'), function (banner) {
                banner.style.display = 'none';
            });
        }, true);
    }

    function initFacilitaSmartSubbar() {
        var bar = document.querySelector('[data-facilita-subbar]');
        if (!bar || bar.getAttribute('data-facilita-subbar-ready') === 'true') {
            return;
        }
        bar.setAttribute('data-facilita-subbar-ready', 'true');

        var track = bar.querySelector('[data-facilita-subbar-track]');
        var links = Array.prototype.slice.call(bar.querySelectorAll('.facilita-subbar__link'));
        var currentPath = (window.location.pathname || '/').toLowerCase();
        if (currentPath.charAt(currentPath.length - 1) !== '/') {
            currentPath += '/';
        }

        /* Destaca automaticamente a categoria ativa e centraliza no trilho mobile */
        var activeLink = null;
        links.forEach(function (link) {
            var p = (link.getAttribute('data-subbar-path') || '').toLowerCase();
            if (p && currentPath === p) {
                link.classList.add('is-active');
                link.setAttribute('aria-current', 'page');
                activeLink = link;
            }
        });
        if (activeLink && track) {
            window.requestAnimationFrame(function () {
                var targetLeft = activeLink.offsetLeft - (track.clientWidth / 2) + (activeLink.offsetWidth / 2);
                track.scrollLeft = Math.max(0, targetLeft);
            });
        }

        /* Contexto inteligente: detecta seções redundantes (Categorias/Subcategorias/Rodapé) e direção do scroll */
        var isPdp = Boolean(document.getElementById('single-product'));
        var suppressSelectors = ['#categorias', '#subcategorias', '.facilita-footer', '#clube-facilita'];
        var suppressMap = {};
        var lastScrollY = window.scrollY || 0;
        var anchorScrollY = lastScrollY;
        var lastDir = 0;
        var scrollHidden = false;
        var rafId = null;

        function isSuppressedBySection() {
            for (var key in suppressMap) {
                if (Object.prototype.hasOwnProperty.call(suppressMap, key) && suppressMap[key]) {
                    return true;
                }
            }
            return false;
        }

        function applyBarVisibility() {
            var y = window.scrollY || 0;
            var nearTop = y <= (isPdp ? 36 : 80);
            var suppressed = isSuppressedBySection();
            var shouldHide = suppressed || (!nearTop && scrollHidden);
            bar.classList.toggle('is-hidden', shouldHide);
        }

        if ('IntersectionObserver' in window) {
            var sectionObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    var key = entry.target.id || entry.target.className;
                    suppressMap[key] = entry.isIntersecting;
                });
                applyBarVisibility();
            }, { threshold: 0.15, rootMargin: '-40px 0px -40px 0px' });

            suppressSelectors.forEach(function (sel) {
                var el = document.querySelector(sel);
                if (el) {
                    sectionObserver.observe(el);
                }
            });
        }

        window.addEventListener('scroll', function () {
            if (rafId !== null) {
                return;
            }
            rafId = window.requestAnimationFrame(function () {
                rafId = null;
                var y = window.scrollY || 0;
                var topZone = isPdp ? 36 : 80;
                if (y <= topZone) {
                    scrollHidden = false;
                    anchorScrollY = y;
                    lastScrollY = y;
                    lastDir = 0;
                    applyBarVisibility();
                    return;
                }

                var step = y - lastScrollY;
                lastScrollY = y;
                if (step !== 0) {
                    var dir = step > 0 ? 1 : -1;
                    if (lastDir !== 0 && dir !== lastDir) {
                        anchorScrollY = y;
                    }
                    lastDir = dir;
                }

                var traveled = y - anchorScrollY;
                if (traveled >= 18) {
                    scrollHidden = true;
                    anchorScrollY = y;
                } else if (traveled <= -18) {
                    scrollHidden = false;
                    anchorScrollY = y;
                }
                applyBarVisibility();
            });
        }, { passive: true });

        applyBarVisibility();
    }

    function initFacilitaFaviconPreview() {
        var params;
        try {
            params = new URLSearchParams(window.location.search || '');
        } catch (err) {
            return;
        }
        if (params.get('favicon') !== '2') {
            return;
        }
        var links = document.querySelectorAll('link[data-facilita-favicon][data-facilita-favicon-v2]');
        Array.prototype.forEach.call(links, function (link) {
            var v2 = link.getAttribute('data-facilita-favicon-v2');
            if (v2) {
                link.setAttribute('href', v2);
            }
        });
    }

    function initFacilita() {
        initFacilitaFaviconPreview();
        initFacilitaCookieGuard();
        initFacilitaSmartSubbar();
        initFacilitaPalettePreview();
        initFacilitaEditorialReveal();
        initFacilitaFooterSignatureReveal();
        initFacilitaCategoryCirclesNav();
        initFacilitaHomeStart();
        initFacilitaVariantScrollToPhoto();
        initFacilitaModalGuards();
        initFacilitaCategoryPills();
        Array.prototype.forEach.call(document.querySelectorAll(HERO_SELECTOR), initFacilitaHero);
        Array.prototype.forEach.call(document.querySelectorAll('.facilita-gifts__track'), function (track) {
            initFacilitaSwipeRail(track, '.facilita-gift');
        });
        Array.prototype.forEach.call(document.querySelectorAll('[data-facilita-match]'), initFacilitaMatch);
        Array.prototype.forEach.call(document.querySelectorAll('[data-facilita-tone]'), initFacilitaToneFinder);
        Array.prototype.forEach.call(document.querySelectorAll('[data-facilita-store-map]'), initFacilitaStoreMap);
        Array.prototype.forEach.call(document.querySelectorAll('[data-facilita-brand-scroll]'), initFacilitaBrandScroll);
        Array.prototype.forEach.call(document.querySelectorAll('[data-facilita-whatsapp-form]'), initFacilitaWhatsappLead);
        Array.prototype.forEach.call(document.querySelectorAll('[data-facilita-product-reviews]'), initFacilitaProductReviews);
        initFacilitaUpsellCarousel();
        initFacilitaMobileNav();
        initFacilitaCartFeedback();
        initFacilitaFavorites();
        initFacilitaMotion();
        initFacilitaScrollProgress();
    }

    function bootFacilita() {
        var motionPreference;
        var shouldWaitForPreview;

        if (facilitaBootReady) {
            return;
        }

        motionPreference = window.matchMedia
            ? window.matchMedia('(prefers-reduced-motion: reduce)')
            : null;
        shouldWaitForPreview = motionPreference
            && motionPreference.matches
            && !isFacilitaStorePreview()
            && (Date.now() - facilitaBootStartedAt < 750);

        if (shouldWaitForPreview) {
            window.setTimeout(bootFacilita, 50);
            return;
        }

        facilitaBootReady = true;
        initFacilita();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootFacilita);
    } else {
        bootFacilita();
    }

    if ('MutationObserver' in window) {
        new MutationObserver(function (mutations) {
            var dynamicSelector = [
                HERO_SELECTOR,
                '[data-facilita-match]',
                '[data-facilita-tone]',
                '[data-facilita-store-map]',
                '[data-facilita-brand-scroll]',
                '[data-facilita-whatsapp-form]',
                '[data-facilita-product-reviews]',
                '[data-product-id]',
                MOTION_SELECTORS
            ].join(',');
            var shouldInitialize = mutations.some(function (mutation) {
                return Array.prototype.some.call(mutation.addedNodes || [], function (node) {
                    if (!node || node.nodeType !== 1) {
                        return false;
                    }

                    return (node.matches && node.matches(dynamicSelector))
                        || (node.querySelector && node.querySelector(dynamicSelector));
                });
            });

            if (shouldInitialize) {
                if (!facilitaBootReady) {
                    return;
                }

                if (facilitaInitFrame !== null) {
                    return;
                }

                facilitaInitFrame = window.requestAnimationFrame(function () {
                    facilitaInitFrame = null;
                    initFacilita();
                });
            }
        }).observe(document.documentElement, { childList: true, subtree: true });
    }
})();

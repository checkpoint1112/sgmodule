// ==UserScript==
// @name         Bilibili iPad Safari True Fullscreen Fix
// @namespace    https://www.bilibili.com/
// @version      1.0.0
// @description  Fix top safe-area gap in Bilibili fullscreen while preserving danmaku
// @match        *://www.bilibili.com/*
// @match        *://m.bilibili.com/*
// @match        *://www.bilibili.com
// @run-at       document-end
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const CONFIG = {
        // 額外頂部修正量，預設自動
        extraTopFix: 0,

        // 是否顯示除錯資訊
        debug: false
    };

    const STYLE_ID = 'bili-ipad-fullscreen-fix';

    const CSS = `
        html.bili-ipad-true-fullscreen,
        html.bili-ipad-true-fullscreen body {
            margin: 0 !important;
            padding: 0 !important;
        }

        /* Bilibili fullscreen player */
        html.bili-ipad-true-fullscreen
        .bpx-player-container[data-screen="full"],
        html.bili-ipad-true-fullscreen
        .bpx-player-container[data-screen="web"] {
            top: 0 !important;
            margin-top: 0 !important;
            padding-top: 0 !important;

            width: 100vw !important;
            height: 100dvh !important;
            max-height: none !important;
        }

        /* Remove safe-area spacing */
        html.bili-ipad-true-fullscreen
        .bpx-player-video-area {
            margin-top: 0 !important;
            padding-top: 0 !important;
        }

        html.bili-ipad-true-fullscreen
        .bpx-player-video-wrap {
            margin-top: 0 !important;
            padding-top: 0 !important;
        }

        /* Preserve video aspect ratio */
        html.bili-ipad-true-fullscreen
        .bpx-player-video-wrap video {
            object-fit: contain !important;
        }
    `;

    function log(...args) {
        if (CONFIG.debug) {
            console.log('[Bili Fullscreen Fix]', ...args);
        }
    }

    function installStyle() {
        if (document.getElementById(STYLE_ID)) return;

        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = CSS;

        document.head.appendChild(style);
    }

    function getPlayer() {
        return document.querySelector(
            '.bpx-player-container'
        );
    }

    function isFullscreen(player) {
        if (!player) return false;

        const screen = player.getAttribute('data-screen');

        if (screen === 'full' || screen === 'web') {
            return true;
        }

        if (document.fullscreenElement) {
            return document.fullscreenElement.contains(player) ||
                   player.contains(document.fullscreenElement);
        }

        return false;
    }

    function applyFix() {
        const player = getPlayer();

        if (!player) return;

        const active = isFullscreen(player);

        document.documentElement.classList.toggle(
            'bili-ipad-true-fullscreen',
            active
        );

        if (!active) return;

        const video = player.querySelector('video');

        if (!video) return;

        const rect = video.getBoundingClientRect();

        log('Video top:', rect.top);
        log('Viewport height:', window.innerHeight);
        log('Screen mode:', player.getAttribute('data-screen'));
    }

    let scheduled = false;

    function scheduleFix() {
        if (scheduled) return;

        scheduled = true;

        requestAnimationFrame(() => {
            scheduled = false;
            applyFix();
        });
    }

    function init() {
        installStyle();
        applyFix();

        const observer = new MutationObserver(scheduleFix);

        observer.observe(document.documentElement, {
            attributes: true,
            childList: true,
            subtree: true,
            attributeFilter: [
                'class',
                'style',
                'data-screen'
            ]
        });

        document.addEventListener(
            'fullscreenchange',
            scheduleFix
        );

        window.addEventListener(
            'resize',
            scheduleFix
        );

        window.addEventListener(
            'orientationchange',
            scheduleFix
        );

        log('Initialized');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();

// ==UserScript==
// @name         Bilibili iPad True Fullscreen Fix v2
// @namespace    https://www.bilibili.com/
// @version      2.0
// @description  Fix iPad Safari fullscreen top gap
// @match        *://www.bilibili.com/*
// @match        *://m.bilibili.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // 頂部修正高度
    const TOP_FIX = 32;

    const STYLE_ID = 'bili-fullscreen-v2';

    function fixViewport() {
        let meta = document.querySelector(
            'meta[name="viewport"]'
        );

        if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'viewport';
            document.head.appendChild(meta);
        }

        let content = meta.getAttribute('content') || '';

        if (/viewport-fit\s*=/.test(content)) {
            content = content.replace(
                /viewport-fit\s*=\s*[^,\s]+/,
                'viewport-fit=cover'
            );
        } else {
            content += ', viewport-fit=cover';
        }

        meta.setAttribute('content', content.replace(/^,\s*/, ''));
    }

    function installCSS() {
        if (document.getElementById(STYLE_ID)) return;

        const style = document.createElement('style');
        style.id = STYLE_ID;

        style.textContent = `
            html {
                --bili-top-fix: ${TOP_FIX}px;
            }

            /* Fullscreen element */
            :fullscreen {
                margin: 0 !important;
                padding: 0 !important;
                background: black !important;
            }

            /* Bilibili fullscreen container */
            :fullscreen .bpx-player-container,
            .bpx-player-container:fullscreen {
                margin: 0 !important;
                padding: 0 !important;
                max-height: none !important;
            }

            /*
             * Expand the inner player upward.
             * Keep video and danmaku in the same container.
             */
            :fullscreen .bpx-player-container:not(:fullscreen) {
                position: absolute !important;
                top: calc(-1 * var(--bili-top-fix)) !important;
                left: 0 !important;
                width: 100% !important;
                height: calc(100% + var(--bili-top-fix)) !important;
            }

            /* Fullscreen player video area */
            :fullscreen .bpx-player-video-area {
                margin-top: 0 !important;
                padding-top: 0 !important;
            }

            /* Preserve original video ratio */
            :fullscreen video {
                object-fit: contain !important;
            }
        `;

        document.head.appendChild(style);
    }

    function applyFix() {
        const fs = document.fullscreenElement;

        if (!fs) return;

        const player = fs.matches('.bpx-player-container')
            ? fs
            : fs.querySelector('.bpx-player-container');

        if (!player) return;

        // Fullscreen element is the player itself
        if (player === fs) {
            const inner = player.querySelector(
                '.bpx-player-video-area'
            );

            if (inner) {
                inner.style.setProperty(
                    'margin-top',
                    '0px',
                    'important'
                );

                inner.style.setProperty(
                    'padding-top',
                    '0px',
                    'important'
                );
            }
        }
    }

    function init() {
        fixViewport();
        installCSS();

        document.addEventListener(
            'fullscreenchange',
            () => {
                setTimeout(applyFix, 100);
                setTimeout(applyFix, 500);
            }
        );

        window.addEventListener('resize', applyFix);
    }

    if (document.readyState === 'loading') {
        document.addEventListener(
            'DOMContentLoaded',
            init,
            { once: true }
        );
    } else {
        init();
    }

})();

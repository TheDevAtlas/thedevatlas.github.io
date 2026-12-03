/* TheDevAtlas shared header + footer.
 *
 * Usage on any page (any repo):
 *   <div data-site-header></div>                 (add `data-solid` to keep the glass look when the page never scrolls)
 *   <div data-site-footer></div>                 (optional)
 *   <script src="https://thedevatlas.com/shared/chrome.js"></script>
 *
 * Add a social or change a logo here once; every site updates.
 */
(function () {
  'use strict';

  var script = document.currentScript;
  var ROOT = new URL('../', script.src).href;          // e.g. https://thedevatlas.com/

  var SOCIALS = [
    { name: 'YouTube', href: 'https://www.youtube.com/@thedevatlas/videos', icon: 'assets/icons/youtube.png' },
    { name: 'Instagram', href: 'https://www.instagram.com/thedevatlas/',    icon: 'assets/icons/instagram.svg' },
    { name: 'TikTok',    href: 'https://www.tiktok.com/@thedevatlas',          icon: 'assets/icons/tiktok.svg' },
    { name: 'GitHub',  href: 'https://github.com/TheDevAtlas',              icon: 'assets/icons/github.png' },
    { name: 'Discord', href: 'https://discord.com/invite/BUEZUdaeWJ',       icon: 'assets/icons/discord.png' },
    { name: 'Steam',   href: 'https://steamcommunity.com/id/thedevatlas',   icon: 'assets/icons/steam.png' }
  ];

  // Make sure the stylesheet is present (pages may also <link> it in <head> to avoid a flash).
  var cssUrl = ROOT + 'shared/chrome.css';
  if (!document.querySelector('link[href="' + cssUrl + '"]') && !document.querySelector('link[href$="shared/chrome.css"]')) {
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = cssUrl;
    document.head.appendChild(link);
  }

  var ext = ' target="_blank" rel="noopener noreferrer"';
  var logo = '<img src="' + ROOT + 'assets/branding/logo.png" alt="" class="header-logo" />';
  var wordmark = '<img src="' + ROOT + 'assets/branding/WordMark.png" alt="TheDevAtlas" class="header-wordmark" />';

  function iconLinks() {
    return SOCIALS.map(function (s) {
      return '<a class="social-link" href="' + s.href + '" aria-label="' + s.name + '"' + ext + '>' +
             '<img src="' + ROOT + s.icon + '" alt="" /></a>';
    }).join('');
  }

  function headerHTML() {
    var items = SOCIALS.map(function (s) {
      return '<a class="logo-dropdown-item" role="menuitem" href="' + s.href + '"' + ext + '>' +
             '<img src="' + ROOT + s.icon + '" alt="" />' + s.name + '</a>';
    }).join('');
    return '<header class="site-header">' +
      '<div class="header-inner">' +
        '<div class="header-left">' +
          '<div class="logo-wrapper">' +
            '<button class="logo-btn fx-ring" aria-label="TheDevAtlas menu" aria-haspopup="true">' + logo +
              '<svg class="chevron-down" width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true"><path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            '</button>' +
            '<div class="logo-dropdown" role="menu" aria-label="Socials"><p class="logo-dropdown-heading">Socials</p>' + items + '</div>' +
          '</div>' +
          '<a href="' + ROOT + '" aria-label="TheDevAtlas home">' + wordmark + '</a>' +
        '</div>' +
        '<nav class="header-right" aria-label="Socials">' + iconLinks() + '</nav>' +
      '</div></header>';
  }

  function footerHTML() {
    return '<footer class="site-footer">' +
      '<div class="footer-inner">' +
        '<a class="footer-brand" href="' + ROOT + '" aria-label="TheDevAtlas home">' + logo + wordmark + '</a>' +
        '<nav class="footer-socials" aria-label="Socials">' + iconLinks() + '</nav>' +
      '</div>' +
      '<p class="footer-copy">&copy; ' + new Date().getFullYear() + ' TheDevAtlas. All rights reserved.</p>' +
    '</footer>';
  }

  function mount() {
    var h = document.querySelector('[data-site-header]');
    if (h) {
      var solid = h.hasAttribute('data-solid');
      h.outerHTML = headerHTML();
      initHeader(solid);
    }
    var f = document.querySelector('[data-site-footer]');
    if (f) f.outerHTML = footerHTML();
  }

  function initHeader(solid) {
    var header  = document.querySelector('.site-header');
    var wrapper = header.querySelector('.logo-wrapper');
    var btn     = header.querySelector('.logo-btn');

    function onScroll() { header.classList.toggle('is-scrolled', solid || window.scrollY > 0); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Click toggle for touch + keyboard (hover handles desktop in CSS)
    btn.addEventListener('click', function (e) { e.stopPropagation(); wrapper.classList.toggle('is-open'); });
    document.addEventListener('click', function (e) { if (!wrapper.contains(e.target)) wrapper.classList.remove('is-open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') wrapper.classList.remove('is-open'); });
    wrapper.addEventListener('mouseleave', function () { wrapper.classList.remove('is-open'); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();

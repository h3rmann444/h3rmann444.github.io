/* Навигация по разделам: ссылки с #, поддержка прямых ссылок и кнопки «назад». */
(function () {
    'use strict';
    var names = ['home', 'mechanics', 'races', 'crafts', 'rules', 'donate'];

    function openSection(name, updateUrl) {
        if (names.indexOf(name) === -1) name = 'home';
        var section = document.getElementById('sec-' + name);
        if (!section) return;

        document.querySelectorAll('.section-view').forEach(function (el) { el.classList.remove('active'); });
        document.querySelectorAll('.mc-tab').forEach(function (el) {
            el.classList.toggle('active', el.getAttribute('data-target') === name);
        });
        section.classList.add('active');
        window.scrollTo(0, 0);

        if (updateUrl) {
            var url = name === 'home' ? location.pathname + location.search : '#' + name;
            if (location.pathname + location.search + location.hash !== url) {
                history.pushState({ section: name }, '', url);
            }
        }
    }

    window.openSection = openSection;

    function fromHash() {
        openSection(location.hash.replace(/^#/, '') || 'home', false);
    }

    document.addEventListener('click', function (e) {
        var el = e.target.closest('[data-target], [data-goto]');
        if (!el) return;
        if (el.tagName === 'A') e.preventDefault();
        openSection(el.getAttribute('data-target') || el.getAttribute('data-goto'), true);
    });

    window.addEventListener('hashchange', fromHash);
    window.addEventListener('popstate', fromHash);

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fromHash);
    else fromHash();
})();

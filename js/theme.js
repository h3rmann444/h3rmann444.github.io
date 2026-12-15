/* Тема. Подключается в <head>, чтобы страница не мигала.
   По умолчанию — тема браузера/системы, выбор пользователя запоминается. */
(function () {
    var KEY = 'ous_theme';
    var root = document.documentElement;
    var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

    function saved() {
        try {
            var v = localStorage.getItem(KEY);
            return v === 'light' || v === 'dark' ? v : null;
        } catch (e) { return null; }
    }

    function system() {
        return mq && mq.matches ? 'light' : 'dark';
    }

    function apply(theme) {
        root.classList.toggle('light-theme', theme === 'light');
        root.style.colorScheme = theme;
        var d = document.getElementById('btn-dark');
        var l = document.getElementById('btn-light');
        if (d) d.classList.toggle('active', theme === 'dark');
        if (l) l.classList.toggle('active', theme === 'light');
    }

    window.setTheme = function (theme) {
        try { localStorage.setItem(KEY, theme); } catch (e) {}
        apply(theme);
    };

    apply(saved() || system());

    // если пользователь сам не выбирал — следуем за системой
    if (mq) {
        var onChange = function () { if (!saved()) apply(system()); };
        if (mq.addEventListener) mq.addEventListener('change', onChange);
        else if (mq.addListener) mq.addListener(onChange);
    }

    // кнопки есть только после загрузки DOM
    document.addEventListener('DOMContentLoaded', function () {
        apply(saved() || system());
        document.querySelectorAll('[data-theme]').forEach(function (b) {
            b.addEventListener('click', function () { window.setTheme(b.getAttribute('data-theme')); });
        });
    });
})();

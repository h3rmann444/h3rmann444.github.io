/* Копирование IP по клику */
(function () {
    function fallbackCopy(text) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
    }

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).catch(function () { fallbackCopy(text); });
        }
        fallbackCopy(text);
        return Promise.resolve();
    }

    document.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-ip]');
        if (!btn) return;
        var ip = btn.getAttribute('data-ip');
        copyText(ip).then(function () {
            btn.textContent = 'Скопировано!';
            clearTimeout(btn._t);
            btn._t = setTimeout(function () { btn.textContent = ip; }, 1500);
        });
    });
})();

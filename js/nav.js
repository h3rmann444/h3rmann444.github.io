/* Переключение разделов: вкладки в шапке и кнопки с data-goto */
function openSection(name) {
    var section = document.getElementById('sec-' + name);
    if (!section) return;

    document.querySelectorAll('.section-view').forEach(function (el) { el.classList.remove('active'); });
    document.querySelectorAll('.mc-tab').forEach(function (el) {
        el.classList.toggle('active', el.getAttribute('data-target') === name);
    });
    section.classList.add('active');
    window.scrollTo(0, 0);
}

document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-target], [data-goto]');
    if (!el) return;
    openSection(el.getAttribute('data-target') || el.getAttribute('data-goto'));
});

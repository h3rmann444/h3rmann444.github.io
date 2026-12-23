/* Загрузка расы / механик / крафтов / донатов из data/*.txt
   Формат файла описан в комментариях в начале каждого файла. */
(function () {
    'use strict';

    /* ---------- парсер ---------- */
    function parseEntries(text) {
        var lines = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
        var entries = [], cur = {}, multi = null;

        function push() {
            if (Object.keys(cur).length) entries.push(cur);
            cur = {};
        }

        for (var i = 0; i < lines.length; i++) {
            var line = lines[i], m;

            if (multi) {                                   // внутри """ ... """
                var end = line.indexOf('"""');
                if (end !== -1) {
                    multi.buf.push(line.slice(0, end));
                    cur[multi.key] = multi.buf.join('\n').trim();
                    multi = null;
                } else {
                    multi.buf.push(line);
                }
                continue;
            }

            var t = line.trim();
            if (!t || t.charAt(0) === '#') continue;       // пусто / комментарий
            if (/^-{3,}$/.test(t)) { push(); continue; }   // разделитель

            m = t.match(/^([A-Za-z_]+)\s*:\s*"""(.*)$/);   // Key:"""...
            if (m) {
                var key = m[1].toLowerCase(), rest = m[2], e2 = rest.indexOf('"""');
                if (e2 !== -1) cur[key] = rest.slice(0, e2).trim();   // """...""" в одну строку
                else multi = { key: key, buf: [rest] };
                continue;
            }

            m = t.match(/^([A-Za-z_]+)\s*:\s*"(.*)"$/);    // Key:"..."
            if (m) cur[m[1].toLowerCase()] = m[2];
        }

        if (multi) cur[multi.key] = multi.buf.join('\n').trim();      // не закрыли """ — берём что есть
        push();
        return entries;
    }

    /* ---------- разметка текста ---------- */
    function esc(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function inline(s) {
        return esc(s)
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');
    }

    function paragraphs(text, recipe) {
        var html = '', used = false;
        (text || '').split(/\n\s*\n/).forEach(function (p) {
            p = p.trim();
            if (!p) return;
            if (p === '{recipe}' && recipe) {
                html += '<pre class="craft-recipe">' + esc(recipe) + '</pre>';
                used = true;
            } else {
                html += '<p>' + inline(p) + '</p>';
            }
        });
        if (recipe && !used) html += '<pre class="craft-recipe">' + esc(recipe) + '</pre>';
        return html;
    }

    /* ---------- отрисовка ---------- */
    var renderers = {
        races: function (e) {
            return '<article class="origin-card"><h2>' + esc(e.title || '') + '</h2>' + paragraphs(e.text) + '</article>';
        },
        mechanics: function (e) {
            return '<div class="mc-panel feature-card"><h2>' + esc(e.title || '') + '</h2>' +
                paragraphs(e.text) +
                (e.note ? '<div class="feature-note">' + inline(e.note) + '</div>' : '') + '</div>';
        },
        crafts: function (e) {
            return '<div class="mc-panel feature-card"><h2>' + esc(e.title || '') + '</h2>' +
                paragraphs(e.text, e.recipe) +
                (e.note ? '<div class="feature-note">' + inline(e.note) + '</div>' : '') + '</div>';
        },
        donate: function (e) {
            var admin = /^(yes|true|1|да)$/i.test(e.admin || '');
            return '<div class="perk-card' + (admin ? ' admin-perk' : '') + '"><div>' +
                '<div class="perk-name">' + esc(e.title || '') + '</div>' +
                '<div class="perk-desc">' + inline(e.text || '') + '</div></div>' +
                (e.cost ? '<div class="perk-cost">' + esc(e.cost) + '</div>' : '') + '</div>';
        }
    };

    function load(container) {
        var name = container.getAttribute('data-list');
        var render = renderers[name];
        if (!render) return;
        var url = 'data/' + name + '.txt';

        fetch(url, { cache: 'no-cache' })
            .then(function (r) {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.text();
            })
            .then(function (text) {
                var entries = parseEntries(text);
                container.innerHTML = entries.map(render).join('');
                document.querySelectorAll('[data-count="' + name + '"]').forEach(function (el) {
                    el.textContent = entries.length;
                });
            })
            .catch(function (err) {
                // Если в HTML уже есть статическая версия — оставляем её.
                if (container.children.length) return;
                container.innerHTML = '<div class="mc-panel"><p>Не удалось загрузить <code>' + esc(url) +
                    '</code> (' + esc(err.message) + '). Если открываете файл напрямую с диска — нужен локальный сервер.</p></div>';
            });
    }

    document.querySelectorAll('[data-list]').forEach(load);

    // для тестов
    window.__parseEntries = parseEntries;
})();

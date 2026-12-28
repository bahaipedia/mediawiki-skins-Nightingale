/**
 * Skin:Nightingale Core Logic
 * Reconciles "Alpha" (Visual Tracking) and "Beta" (Layout/Columns)
 * Final Version: Skewed Timing + Skip First Page
 */
(function ($) {
    $(function () {

        /* ==================================================================
           1. MENU LOGIC
           ================================================================== */
        var $menuContainers = $('.mw-portlet, .nightingale-dropup');
        var $menuCheckboxes = $menuContainers.find('input[type="checkbox"]');

        $(window).on('click', function () {
            $menuCheckboxes.prop('checked', false);
        });

        $menuContainers.on('click', function (e) {
            e.stopPropagation();
        });

        $menuCheckboxes.on('change', function () {
            if ($(this).is(':checked')) {
                $menuCheckboxes.not(this).prop('checked', false);
            }
        });

        /* ==================================================================
           2. SPECIAL:SEARCH COMPANION CARDS (bahai.chat & bahai.quest)
           ================================================================== */
        if ($('body').hasClass('mw-special-Search')) {
            var $sr = $('#mw-content-text .searchresults').first();
            var term = $.trim($('#searchText input[name="search"]').val() || '');

            if ($sr.length && term) {
                var $sidebar = $sr.find('#mw-interwiki-results');
                if (!$sidebar.length) {
                    $sr.addClass('mw-searchresults-has-iw');
                    $sidebar = $('<div>', { id: 'mw-interwiki-results' }).append($('<ul>', { 'class': 'iw-results' }));
                    var $rc = $sr.find('.mw-search-results-container');
                    if ($rc.length) { $rc.after($sidebar); } else { $sr.append($sidebar); }
                }
                var $iwList = $sidebar.find('ul.iw-results');
                if (!$iwList.length) { $iwList = $('<ul>', { 'class': 'iw-results' }).appendTo($sidebar); }

                var mkHeader = function (title, href, ico) {
                    return $('<div>', { 'class': 'iw-result__header' }).append(
                        $('<span>', { 'class': 'mw-companion-favicon', style: 'background-image:url(' + ico + ');' }),
                        $('<a>', { href: href, target: '_blank', rel: 'noopener', text: title })
                    );
                };

                // 1. bahai.chat companion card
                var $chatCard = $('<li>', { 'class': 'iw-resultset mw-companion-card mw-companion-card--chat' }).append(
                    mkHeader('bahai.chat', 'https://bahai.chat', 'https://bahai.chat/favicon.ico'),
                    $('<div>', { 'class': 'iw-result__content', text: 'Ask questions about anything in the Bahá\u2019í Writings and texts on bahai.works.' }),
                    $('<div>', { 'class': 'iw-result__footer' }).append(
                        $('<a>', { href: 'https://bahai.chat', target: '_blank', rel: 'noopener', text: 'Ask a question on bahai.chat' })
                    )
                );
                $iwList.prepend($chatCard);

                // 2. bahai.quest live concordance card (clean 1-2 word queries only)
                if (window.fetch && /^[A-Za-z\u00C0-\u00FF'\-]{2,32}(?:\s+[A-Za-z\u00C0-\u00FF'\-]{2,32})?$/.test(term)) {
                    var ctrl = window.AbortController ? new AbortController() : null;
                    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 2500) : null;
                    fetch('https://bahai.quest/api/v1/interwiki-search?q=' + encodeURIComponent(term) + '&limit=2', ctrl ? { signal: ctrl.signal } : {})
                        .then(function (r) { return r.ok ? r.json() : null; })
                        .then(function (data) {
                            if (timer) { clearTimeout(timer); }
                            if (!data || !Array.isArray(data.results) || !data.results.length) { return; }

                            var $qCard = $('<li>', { 'class': 'iw-resultset mw-companion-card mw-companion-card--quest' })
                                .append(mkHeader('bahai.quest', 'https://bahai.quest', 'https://bahai.quest/favicon.ico'));

                            data.results.slice(0, 2).forEach(function (item) {
                                if (!item || !item.display_word || !item.url) { return; }
                                var $entry = $('<div>', { 'class': 'iw-result' }).append(
                                    $('<div>', { 'class': 'iw-result__title' }).append(
                                        $('<a>', { href: item.url, target: '_blank', rel: 'noopener', text: item.display_word })
                                    )
                                );
                                var meta = [];
                                if (item.total_occurrences) { meta.push(Number(item.total_occurrences).toLocaleString() + ' occurrences'); }
                                if (item.work_count) { meta.push(Number(item.work_count).toLocaleString() + ' works'); }
                                if (meta.length) { $entry.append($('<div>', { 'class': 'mw-companion-meta', text: meta.join(' across ') })); }
                                if (item.snippet) { $entry.append($('<div>', { 'class': 'iw-result__content', text: item.snippet })); }
                                $qCard.append($entry);
                            });

                            $qCard.append(
                                $('<div>', { 'class': 'iw-result__footer' }).append(
                                    $('<a>', { href: 'https://bahai.quest', target: '_blank', rel: 'noopener', text: 'Explore the concordance' })
                                )
                            );
                            $chatCard.after($qCard);
                        })
                        .catch(function () { if (timer) { clearTimeout(timer); } });
                }
            }
        }
    });
})(jQuery);

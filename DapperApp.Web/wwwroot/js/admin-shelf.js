/* =========================================================
   Admin · Raf etiketi davranışları
   Sayfalar kendi <script> bloğunu taşımaz; özellikler
   data- nitelikleriyle açılır.
   ========================================================= */
(() => {
    'use strict';

    const lower = text => (text || '').toLocaleLowerCase('tr');
    const parseDecimal = value => parseFloat(String(value).replace(/\s/g, '').replace(',', '.'));
    const money = n => n.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' });

    /* ---------- 1. Liste araması ----------
       <input data-shelf-search>
       <li data-shelf-item data-name="...">
       <span data-shelf-result>   (isteğe bağlı)
       <p data-shelf-noresult hidden>  (isteğe bağlı)            */
    const search = document.querySelector('[data-shelf-search]');

    if (search) {
        const items = [...document.querySelectorAll('[data-shelf-item]')];
        const result = document.querySelector('[data-shelf-result]');
        const noResult = document.querySelector('[data-shelf-noresult]');

        const filter = () => {
            const raw = search.value.trim();
            const term = lower(raw);
            let matched = 0;

            items.forEach(item => {
                const isMatch = lower(item.dataset.name).includes(term);
                item.classList.toggle('is-dimmed', !isMatch);
                if (isMatch) matched++;
            });

            if (result) result.textContent = term ? `${matched} / ${items.length} kayıt eşleşti` : '';

            if (noResult) {
                noResult.hidden = !term || matched > 0;
                noResult.textContent = `“${raw}” ile eşleşen kayıt yok. Aramayı kısaltmayı deneyin.`;
            }
        };

        search.addEventListener('input', filter);
        search.addEventListener('keydown', e => {
            if (e.key === 'Escape' && search.value) {
                e.preventDefault();
                search.value = '';
                filter();
            }
        });
    }

    /* ---------- 2. Silme onayı ----------
       <form method="post"
             data-confirm="Kayıt adı"
             data-confirm-title="Kategoriyi sil"            (isteğe bağlı)
             data-confirm-text="rafı listeden kaldırılacak." (isteğe bağlı)
             data-confirm-button="Kategoriyi sil">          (isteğe bağlı)
       Pencere _AdminLayout içinde bir kez tanımlıdır.                 */
    const dialog = document.getElementById('shelfConfirm');
    const confirmForms = document.querySelectorAll('form[data-confirm]');

    if (confirmForms.length) {
        const supportsDialog = dialog && typeof dialog.showModal === 'function';
        const title = document.getElementById('shelfConfirmTitle');
        const name = document.getElementById('shelfConfirmName');
        const text = document.getElementById('shelfConfirmText');
        const button = document.getElementById('shelfConfirmButton');
        let pendingForm = null;

        confirmForms.forEach(form => {
            form.addEventListener('submit', e => {
                e.preventDefault();
                const d = form.dataset;

                if (!supportsDialog) {
                    if (confirm(`“${d.confirm}” silinsin mi? Bu işlem geri alınamaz.`)) form.submit();
                    return;
                }

                pendingForm = form;
                title.textContent = d.confirmTitle || 'Kaydı sil';
                name.textContent = `“${d.confirm}”`;
                text.textContent = d.confirmText || 'kalıcı olarak silinecek. Bu işlem geri alınamaz.';
                button.textContent = d.confirmButton || 'Sil';
                button.disabled = false;
                dialog.showModal();
            });
        });

        if (supportsDialog) {
            button.addEventListener('click', () => {
                if (!pendingForm) return;
                button.disabled = true;
                button.textContent = 'Siliniyor';
                pendingForm.submit();
            });

            dialog.addEventListener('click', e => {
                if (e.target === dialog) dialog.close();
            });

            dialog.addEventListener('close', () => {
                if (!button.disabled) pendingForm = null;
            });
        }
    }

    /* ---------- 3. Form: önizleme · sayaç · tek alan değişiklik takibi ----------
       <form data-shelf-form [data-original="eski değer"]>
         <input data-shelf-input>
         <span data-shelf-count>
         <p data-shelf-hint>
         <button data-shelf-submit data-busy-text="Kaydediliyor">
       <span data-shelf-preview data-placeholder="Kategori adı">
       <span data-shelf-was hidden>
       data-original varsa: değişiklik yoksa kaydet butonu kapalı kalır. */
    document.querySelectorAll('form[data-shelf-form]').forEach(form => {
        const input = form.querySelector('[data-shelf-input]');
        if (!input) return;

        const preview = document.querySelector('[data-shelf-preview]');
        const was = document.querySelector('[data-shelf-was]');
        const count = form.querySelector('[data-shelf-count]');
        const hint = form.querySelector('[data-shelf-hint]');
        const submit = form.querySelector('[data-shelf-submit]');
        const submitLabel = submit ? submit.textContent : '';
        const tracksChanges = form.hasAttribute('data-original');
        const original = (form.dataset.original || '').trim();
        const placeholder = preview ? (preview.dataset.placeholder || '') : '';
        const max = input.maxLength > 0 ? input.maxLength : 50;

        const update = () => {
            const value = input.value.trim();

            if (preview) {
                preview.textContent = value || placeholder;
                preview.classList.toggle('is-placeholder', !value);
            }

            if (count) {
                count.textContent = `${input.value.length} / ${max}`;
                count.classList.toggle('is-near', input.value.length >= max - 5);
            }

            if (tracksChanges) {
                const changed = value !== original;
                if (was) was.hidden = !changed || !original;
                if (submit) submit.disabled = !value || !changed;
                if (hint) {
                    hint.textContent = !value
                        ? 'Kaydetmek için bir değer yazın.'
                        : !changed ? 'Henüz bir değişiklik yapmadınız.' : '';
                }
            }
        };

        input.addEventListener('input', update);
        if (tracksChanges) input.addEventListener('focus', () => input.select(), { once: true });
        update();

        form.addEventListener('submit', e => {
            if (submit && submit.disabled) { e.preventDefault(); return; }

            const $form = window.jQuery ? window.jQuery(form) : null;
            if ($form && typeof $form.valid === 'function' && !$form.valid()) return;

            if (submit) {
                submit.disabled = true;
                submit.textContent = submit.dataset.busyText || 'Kaydediliyor';
            }
        });

        // Tarayıcının "geri" tuşuyla dönülünce buton "Kaydediliyor"da kalmasın
        window.addEventListener('pageshow', e => {
            if (!e.persisted || !submit) return;
            submit.disabled = false;
            submit.textContent = submitLabel;
            update();
        });
    });

    /* ---------- 4. Çok alanlı canlı önizleme ----------
       <span data-bind="#AlanId" data-bind-format="...">
       Biçimler: text (varsayılan), initial, currency, stock,
                 select, image, passive, passive-text              */
    document.querySelectorAll('[data-bind]').forEach(target => {
        const source = document.querySelector(target.dataset.bind);
        if (!source) return;

        const format = target.dataset.bindFormat || 'text';
        const placeholder = target.dataset.placeholder || '';
        let imageTimer = null;

        const render = () => {
            const raw = source.type === 'checkbox' ? source.checked : (source.value || '').trim();

            switch (format) {
                case 'initial':
                    target.textContent = raw ? raw.charAt(0).toLocaleUpperCase('tr') : '?';
                    break;

                case 'currency': {
                    const n = parseDecimal(raw);
                    target.textContent = isNaN(n) ? placeholder : money(n);
                    break;
                }

                case 'stock': {
                    const n = parseInt(raw, 10);
                    target.textContent = isNaN(n) ? placeholder
                        : n <= 0 ? 'Stokta yok'
                            : n <= 5 ? `Son ${n} adet`
                                : `${n} adet stokta`;
                    target.classList.toggle('stock-out', !isNaN(n) && n <= 0);
                    target.classList.toggle('stock-low', n > 0 && n <= 5);
                    break;
                }

                case 'select': {
                    const option = source.options[source.selectedIndex];
                    target.textContent = option && option.value ? option.text : placeholder;
                    break;
                }

                case 'image':
                    clearTimeout(imageTimer);
                    imageTimer = setTimeout(() => {
                        if (raw) {
                            target.classList.remove('is-broken');
                            target.src = raw;
                            target.hidden = false;
                        } else {
                            target.removeAttribute('src');
                            target.hidden = true;
                        }
                    }, 400);
                    break;

                case 'passive':
                    target.classList.toggle('is-passive', !raw);
                    break;

                case 'passive-text':
                    target.hidden = !!raw;
                    break;

                default:
                    target.textContent = raw || placeholder;
                    target.classList.toggle('is-placeholder', !raw);
            }
        };

        const eventName = source.tagName === 'SELECT' || source.type === 'checkbox' ? 'change' : 'input';
        source.addEventListener(eventName, render);
        render();
    });

    /* ---------- 5. Türkçe ondalık alanı ----------
       <input data-decimal>  → nokta yazılırsa virgüle çevrilir,
       en fazla 2 kuruş basamağı. Sunucu tr-TR olduğu için virgül şart. */
    document.querySelectorAll('[data-decimal]').forEach(input => {
        input.addEventListener('input', () => {
            let value = input.value.replace(/\./g, ',').replace(/[^\d,]/g, '');
            const parts = value.split(',');
            if (parts.length > 1) value = `${parts[0]},${parts.slice(1).join('').slice(0, 2)}`;
            if (value !== input.value) input.value = value;
        });
    });

    // jQuery Validate'in "sayı" kuralı virgülü de kabul etsin
    document.addEventListener('DOMContentLoaded', () => {
        const validator = window.jQuery && window.jQuery.validator;
        if (!validator) return;
        validator.methods.number = function (value, element) {
            return this.optional(element) || /^-?\d+(?:[.,]\d+)?$/.test(value);
        };
    });

    /* ---------- 6. Çok alanlı değişiklik takibi + indirim etiketi ----------
       <form data-track-changes>
         <input data-track="text|select|toggle|price|stock" data-label="Fiyat">
       <div data-change-summary hidden><span data-change-list></span></div>
       <p data-change-hint>
       <s data-price-was hidden>  <span data-price-off hidden>          */
    document.querySelectorAll('form[data-track-changes]').forEach(form => {
        const fields = [...form.querySelectorAll('[data-track]')];
        const summary = document.querySelector('[data-change-summary]');
        const list = document.querySelector('[data-change-list]');
        const hint = form.querySelector('[data-change-hint]');
        const submit = form.querySelector('[data-shelf-submit]');
        const priceWas = document.querySelector('[data-price-was]');
        const priceOff = document.querySelector('[data-price-off]');

        const valueOf = el => el.type === 'checkbox' ? el.checked : el.value.trim();
        const textOf = el => el.type === 'checkbox'
            ? (el.checked ? 'Satışta' : 'Satışta değil')
            : el.tagName === 'SELECT'
                ? (el.options[el.selectedIndex] ? el.options[el.selectedIndex].text : '')
                : el.value.trim();

        const originals = new Map(fields.map(f => [f, { value: valueOf(f), text: textOf(f) }]));
        const priceField = fields.find(f => f.dataset.track === 'price');
        const oldPrice = priceField ? parseDecimal(priceField.value) : NaN;

        const describe = field => {
            const original = originals.get(field);
            const label = field.dataset.label;

            switch (field.dataset.track) {
                case 'price': {
                    const n = parseDecimal(field.value);
                    if (isNaN(n) && isNaN(oldPrice)) return null;
                    if (n === oldPrice) return null;
                    if (isNaN(n)) return `${label} silindi`;
                    return n < oldPrice
                        ? `${label} ${money(oldPrice - n)} indi`
                        : `${label} ${money(n - oldPrice)} arttı`;
                }
                case 'stock': {
                    const before = parseInt(original.value, 10) || 0;
                    const after = parseInt(field.value, 10) || 0;
                    return before === after ? null : `${label}: ${before} yerine ${after}`;
                }
                case 'toggle':
                    return valueOf(field) === original.value ? null : textOf(field);
                case 'select':
                    return valueOf(field) === original.value ? null : `${label}: ${textOf(field)}`;
                default:
                    return valueOf(field) === original.value ? null : `${label} değişti`;
            }
        };

        const update = () => {
            const changes = fields.map(describe).filter(Boolean);

            list.replaceChildren(...changes.map(text => {
                const chip = document.createElement('span');
                chip.className = 'change-chip';
                chip.textContent = text;
                return chip;
            }));

            summary.hidden = changes.length === 0;
            if (submit) submit.disabled = changes.length === 0;
            if (hint) hint.textContent = changes.length ? '' : 'Henüz bir değişiklik yapmadınız.';

            if (priceField && priceWas) {
                const n = parseDecimal(priceField.value);
                const isDown = !isNaN(n) && !isNaN(oldPrice) && n < oldPrice;
                priceWas.hidden = !isDown;
                priceWas.textContent = isNaN(oldPrice) ? '' : money(oldPrice);
                if (priceOff) {
                    priceOff.hidden = !isDown;
                    priceOff.textContent = isDown ? `%${Math.round((1 - n / oldPrice) * 100)} indirim` : '';
                }
            }
        };

        fields.forEach(f => f.addEventListener(f.tagName === 'SELECT' || f.type === 'checkbox' ? 'change' : 'input', update));
        update();
    });
})();

(function () {
    'use strict';

    function reveal() {
        initRotators();
        initLightbox();
        initSpanishTextCleanup();
        initAuditEnhancements();
        initProductTrust();
        initCheckoutExperience();
        initMobileAvailabilityCta();
        initCroTracking();

        var hero = document.querySelector('.qlohome-hero-boost');
        if (hero) {
            var welcome = document.querySelector('.header-desc-welcome');
            if (welcome) {
                welcome.innerHTML = 'Caba&ntilde;as en Circuito Chico';
            }
        }

        var nodes = document.querySelectorAll('[data-qlohome-reveal]');
        if (!nodes.length) {
            return;
        }

        if (!('IntersectionObserver' in window)) {
            for (var i = 0; i < nodes.length; i++) {
                nodes[i].className += ' qlohome-is-visible';
            }
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            for (var i = 0; i < entries.length; i++) {
                if (entries[i].isIntersecting) {
                    entries[i].target.className += ' qlohome-is-visible';
                    observer.unobserve(entries[i].target);
                }
            }
        }, { threshold: 0.14 });

        for (var j = 0; j < nodes.length; j++) {
            observer.observe(nodes[j]);
        }
    }

    function initRotators() {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        var rotators = document.querySelectorAll('[data-qlohome-rotator]');
        for (var i = 0; i < rotators.length; i++) {
            if (rotators[i].getAttribute('data-qlohome-ready') === '1') {
                continue;
            }

            var slides = rotators[i].getElementsByTagName('img');
            if (slides.length < 2) {
                continue;
            }

            rotators[i].setAttribute('data-qlohome-ready', '1');
            startRotator(rotators[i], slides);
        }
    }

    function startRotator(rotator, slides) {
        var current = 0;
        var interval = parseInt(rotator.getAttribute('data-qlohome-interval'), 10);
        if (!interval || interval < 1500) {
            interval = 5000;
        }

        setInterval(function () {
            var next = current + 1;
            if (next >= slides.length) {
                next = 0;
            }

            slides[current].className = slides[current].className.replace(/\bqlohome-rotator-active\b/g, '').replace(/\s{2,}/g, ' ');
            slides[next].className += ' qlohome-rotator-active';
            current = next;
        }, interval);
    }

    function initLightbox() {
        var shell = document.querySelector('[data-qlohome]');
        if (!shell || shell.getAttribute('data-qlohome-lightbox-ready') === '1') {
            return;
        }

        shell.setAttribute('data-qlohome-lightbox-ready', '1');
        var lightbox = createLightbox();
        var lightboxImage = lightbox.getElementsByTagName('img')[0];
        var lightboxCaption = lightbox.querySelector('.qlohome-lightbox-caption');
        document.body.appendChild(lightbox);

        shell.addEventListener('click', function (event) {
            var image = getClickedImage(event.target);
            if (!image || !isLightboxImage(image)) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();
            openLightbox(lightbox, lightboxImage, lightboxCaption, image);
        });

        lightbox.addEventListener('click', function (event) {
            if (event.target === lightbox || hasClass(event.target, 'qlohome-lightbox-close')) {
                closeLightbox(lightbox);
            }
        });

        document.addEventListener('keydown', function (event) {
            event = event || window.event;
            if ((event.key === 'Escape' || event.keyCode === 27) && hasClass(lightbox, 'qlohome-lightbox-open')) {
                closeLightbox(lightbox);
            }
        });
    }

    function createLightbox() {
        var lightbox = document.createElement('div');
        lightbox.className = 'qlohome-lightbox';
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-modal', 'true');
        lightbox.setAttribute('aria-hidden', 'true');
        lightbox.innerHTML = '<button type="button" class="qlohome-lightbox-close" aria-label="Cerrar imagen ampliada">&times;</button><figure><img src="" alt="" /><figcaption class="qlohome-lightbox-caption"></figcaption></figure>';

        return lightbox;
    }

    function getClickedImage(target) {
        while (target && target !== document) {
            if (target.tagName && target.tagName.toLowerCase() === 'img') {
                return target;
            }
            target = target.parentNode;
        }

        return null;
    }

    function isLightboxImage(image) {
        var shell = image;
        while (shell && shell !== document) {
            if (shell.getAttribute && shell.getAttribute('data-qlohome') !== null) {
                break;
            }
            shell = shell.parentNode;
        }

        if (!shell || shell === document) {
            return false;
        }

        if (closestWithClass(image, 'qlohome-rotator') && !hasClass(image, 'qlohome-rotator-active')) {
            return false;
        }

        return true;
    }

    function openLightbox(lightbox, lightboxImage, lightboxCaption, sourceImage) {
        var src = sourceImage.currentSrc || sourceImage.src;
        lightboxImage.src = src;
        lightboxImage.alt = sourceImage.alt || 'Imagen ampliada';
        lightboxCaption.innerHTML = getImageCaption(sourceImage);
        lightbox.className = 'qlohome-lightbox qlohome-lightbox-open';
        lightbox.setAttribute('aria-hidden', 'false');
        document.documentElement.className += ' qlohome-lightbox-lock';
    }

    function closeLightbox(lightbox) {
        lightbox.className = 'qlohome-lightbox';
        lightbox.setAttribute('aria-hidden', 'true');
        document.documentElement.className = document.documentElement.className.replace(/\bqlohome-lightbox-lock\b/g, '').replace(/\s{2,}/g, ' ');
    }

    function getImageCaption(image) {
        var figure = closestTag(image, 'figure');
        var caption = figure ? figure.getElementsByTagName('figcaption')[0] : null;
        if (caption && caption.innerHTML) {
            return caption.innerHTML;
        }

        var card = closestWithClass(image, 'qlohome-location-card');
        var cardTitle = card ? card.getElementsByTagName('strong')[0] : null;
        var cardText = card ? card.getElementsByTagName('small')[0] : null;
        if (cardTitle) {
            return cardTitle.innerHTML + (cardText ? '<span>' + cardText.innerHTML + '</span>' : '');
        }

        var feature = closestWithClass(image, 'qlohome-feature');
        var featureTitle = feature ? feature.getElementsByTagName('h3')[0] : null;
        if (featureTitle) {
            return featureTitle.innerHTML;
        }

        return image.alt || '';
    }

    function closestTag(node, tagName) {
        tagName = tagName.toLowerCase();
        while (node && node !== document) {
            if (node.tagName && node.tagName.toLowerCase() === tagName) {
                return node;
            }
            node = node.parentNode;
        }

        return null;
    }

    function closestWithClass(node, className) {
        while (node && node !== document) {
            if (hasClass(node, className)) {
                return node;
            }
            node = node.parentNode;
        }

        return null;
    }

    function hasClass(node, className) {
        return !!(node && node.className && (' ' + node.className + ' ').indexOf(' ' + className + ' ') > -1);
    }

    function initSpanishTextCleanup() {
        if (!isSpanishPage()) {
            return;
        }

        applySpanishTextCleanup(document.body);

        if (!('MutationObserver' in window) || document.body.getAttribute('data-qlohome-es-cleanup') === '1') {
            return;
        }

        document.body.setAttribute('data-qlohome-es-cleanup', '1');
        var observer = new MutationObserver(function (mutations) {
            for (var i = 0; i < mutations.length; i++) {
                for (var j = 0; j < mutations[i].addedNodes.length; j++) {
                    applySpanishTextCleanup(mutations[i].addedNodes[j]);
                }
            }
        });

        observer.observe(document.body, { childList: true, subtree: true });
    }

    function isSpanishPage() {
        var lang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
        return lang.indexOf('es') === 0 || window.location.pathname.indexOf('/es/') === 0;
    }

    function applySpanishTextCleanup(root) {
        if (!root) {
            return;
        }

        var replacements = {
            'Welcome To': 'Cabañas en Circuito Chico',
            'Make Booking': 'Ver disponibilidad y precios',
            'Search Rooms': 'Ver disponibilidad y precios',
            'Book Now': 'Ver disponibilidad y precios',
            'book now': 'Ver disponibilidad y precios',
            'Reservar': 'Ver disponibilidad y precios',
            'Reservar ahora': 'Ver disponibilidad y precios',
            'Buscar alojamiento': 'Ver disponibilidad y precios',
            'Per Night': 'por noche',
            'Read More.': 'Ver detalles',
            'Read Less.': 'Ver menos',
            'Check In - Check Out': 'Ingreso y salida',
            'Check-in - Check-out': 'Ingreso y salida',
            'Add Room': 'Añadir habitación',
            'Done': 'Hecho',
            'Sign in': 'Iniciar sesión',
            'Guest checkout': 'Reservar como invitado',
            'Create an account': 'Crear cuenta (opcional)',
            'Login now': 'Iniciar sesión (opcional)',
            'No products': 'No hay productos',
            'Check out': 'Finalizar',
            'Proceed to checkout': 'Continuar reserva',
            'Room successfully added to your cart': 'Habitación añadida correctamente al carrito',
            'Product successfully added to your cart': 'Producto añadido correctamente al carrito',
            '1 Adult, 1 Room': '1 adulto, 1 habitación'
        };

        cleanTextNode(root, replacements);
        if (root.getElementsByTagName) {
            var all = root.getElementsByTagName('*');
            for (var i = 0; i < all.length; i++) {
                cleanTextNode(all[i], replacements);
                cleanAttributes(all[i], replacements);
            }
        }
    }

    function cleanTextNode(node, replacements) {
        if (!node || !node.childNodes) {
            return;
        }

        for (var i = 0; i < node.childNodes.length; i++) {
            var child = node.childNodes[i];
            if (child.nodeType === 3) {
                var original = child.nodeValue;
                var cleaned = replaceExactText(original, replacements);
                if (cleaned !== original) {
                    child.nodeValue = cleaned;
                }
            }
        }
    }

    function cleanAttributes(node, replacements) {
        if (!node || !node.getAttribute) {
            return;
        }

        var attrs = ['title', 'placeholder', 'aria-label'];
        for (var i = 0; i < attrs.length; i++) {
            var attr = node.getAttribute(attrs[i]);
            if (!attr) {
                continue;
            }

            var cleaned = replaceExactText(attr, replacements);
            if (cleaned !== attr) {
                node.setAttribute(attrs[i], cleaned);
            }
        }
    }

    function replaceExactText(value, replacements) {
        var trimmed = value.replace(/^\s+|\s+$/g, '');
        if (!replacements[trimmed]) {
            return value;
        }

        return value.replace(trimmed, replacements[trimmed]);
    }

    function initAuditEnhancements() {
        applyAuditEnhancements(document);

        if (!('MutationObserver' in window) || document.body.getAttribute('data-qlohome-audit-ready') === '1') {
            return;
        }

        document.body.setAttribute('data-qlohome-audit-ready', '1');
        var observer = new MutationObserver(function (mutations) {
            for (var i = 0; i < mutations.length; i++) {
                for (var j = 0; j < mutations[i].addedNodes.length; j++) {
                    applyAuditEnhancements(mutations[i].addedNodes[j]);
                }
            }
            initCheckoutExperience();
            initProductTrust();
            initMobileAvailabilityCta();
        });

        observer.observe(document.body, { childList: true, subtree: true });
    }

    function applyAuditEnhancements(root) {
        if (!root || !root.querySelectorAll) {
            return;
        }

        var isSpanish = isSpanishPage();
        var primaryLabel = isSpanish ? 'Ver disponibilidad y precios' : 'View availability and prices';
        var selectors = '#xs_room_search, #search_room_submit, .htlRoomTypeBookNow, .ajax_add_to_cart_button, .book_now_submit';
        var ctas = root.querySelectorAll(selectors);
        for (var i = 0; i < ctas.length; i++) {
            ctas[i].className += ' qlohome-audit-cta';
            var label = ctas[i].getElementsByTagName('span')[0];
            if (label) {
                label.textContent = primaryLabel;
            } else {
                ctas[i].textContent = primaryLabel;
            }
        }

        var perNight = root.querySelectorAll('.wk_roomType_price_type, .rm_price_txt');
        for (var j = 0; j < perNight.length; j++) {
            perNight[j].textContent = isSpanish ? 'por noche' : 'per night';
        }

        var descriptions = root.querySelectorAll('.htlRoomTypeDescTextContainer');
        for (var k = 0; k < descriptions.length; k++) {
            descriptions[k].className = descriptions[k].className.replace(/\bhtlRoomTypeDescTextContainer\b/g, '').replace(/\s{2,}/g, ' ');
        }

        var discountedPrices = root.querySelectorAll('.room_type_old_price, .old-price');
        for (var m = 0; m < discountedPrices.length; m++) {
            var priceContainer = discountedPrices[m].parentNode;
            if (!priceContainer || priceContainer.querySelector('.qlohome-promo-validity')) {
                continue;
            }
            var validity = document.createElement('small');
            validity.className = 'qlohome-promo-validity';
            validity.textContent = isSpanish
                ? 'Beneficio directo del 10% vigente hasta el 31/12/2026, sujeto a disponibilidad.'
                : '10% direct-booking benefit valid until Dec 31, 2026, subject to availability.';
            priceContainer.appendChild(validity);
        }

        enhanceCheckoutForms(root);
    }

    function enhanceCheckoutForms(root) {
        var fields = [
            { selector: 'input[name="customer_firstname"], input[name="firstname"], input[name="customer_guest_detail_firstname"]', autocomplete: 'given-name' },
            { selector: 'input[name="customer_lastname"], input[name="lastname"], input[name="customer_guest_detail_lastname"]', autocomplete: 'family-name' },
            { selector: 'input[type="email"], input[name="email"]', autocomplete: 'email', inputmode: 'email' },
            { selector: 'input[name="customer_phone"], input[name="phone"], input[name="phone_mobile"], input[name="customer_guest_detail_phone"]', autocomplete: 'tel', inputmode: 'tel', type: 'tel' },
            { selector: 'input[name="address1"]', autocomplete: 'street-address' },
            { selector: 'input[name="city"]', autocomplete: 'address-level2' },
            { selector: 'input[name="postcode"]', autocomplete: 'postal-code' }
        ];

        for (var i = 0; i < fields.length; i++) {
            var inputs = root.querySelectorAll(fields[i].selector);
            for (var j = 0; j < inputs.length; j++) {
                inputs[j].setAttribute('autocomplete', fields[i].autocomplete);
                if (fields[i].inputmode) {
                    inputs[j].setAttribute('inputmode', fields[i].inputmode);
                }
                if (fields[i].type) {
                    inputs[j].setAttribute('type', fields[i].type);
                }
            }
        }
    }

    function initCheckoutExperience() {
        var accordion = document.getElementById('oprder-opc-accordion');
        if (!accordion || document.getElementById('qlohome-checkout-assurance')) {
            return;
        }

        var isSpanish = isSpanishPage();
        var assurance = document.createElement('section');
        assurance.id = 'qlohome-checkout-assurance';
        assurance.className = 'qlohome-checkout-assurance';
        assurance.setAttribute('aria-label', isSpanish ? 'Condiciones principales de la reserva' : 'Main booking conditions');
        assurance.innerHTML = isSpanish
            ? '<h2>Reserv&aacute; sin sorpresas</h2><ul><li>Reserva como invitado; la cuenta es opcional</li><li>Booking.com 9,6 &middot; 158 opiniones verificadas</li><li>Check-in 13:00 &middot; check-out 10:00</li><li>100% de la se&ntilde;a reintegrable con m&aacute;s de 15 d&iacute;as</li><li>Se&ntilde;a del 50% antes de confirmar</li><li>Mercado Pago y transferencia bancaria</li></ul><p>Revis&aacute; el importe, la pol&iacute;tica aplicable y el medio de pago antes de confirmar.</p>'
            : '<h2>Book with confidence</h2><ul><li>Guest booking; an account is optional</li><li>Booking.com 9.6 &middot; 158 verified reviews</li><li>Check-in 1 pm &middot; check-out 10 am</li><li>100% deposit refund more than 15 days ahead</li><li>50% deposit before confirmation</li><li>Mercado Pago and bank transfer</li></ul><p>Review the amount, applicable policy and payment method before confirming.</p>';
        accordion.parentNode.insertBefore(assurance, accordion);

        var guestButton = document.getElementById('opc_guestCheckout');
        if (guestButton) {
            guestButton.className += ' qlohome-audit-cta';
            var guestLabel = guestButton.getElementsByTagName('span')[0];
            if (guestLabel) {
                guestLabel.textContent = isSpanish ? 'Reservar como invitado' : 'Book as a guest';
            }
        }

        var accountButton = document.getElementById('opc_createAccount');
        if (accountButton) {
            var accountLabel = accountButton.getElementsByTagName('span')[0];
            if (accountLabel) {
                accountLabel.textContent = isSpanish ? 'Crear cuenta (opcional)' : 'Create an account (optional)';
            }
        }
    }

    function initProductTrust() {
        var bookingCard = document.querySelector('.booking-form.card');
        if (!bookingCard || document.getElementById('qlohome-product-trust')) {
            return;
        }

        var isSpanish = isSpanishPage();
        var trust = document.createElement('section');
        trust.id = 'qlohome-product-trust';
        trust.className = 'qlohome-product-trust';
        trust.setAttribute('aria-label', isSpanish ? 'Confianza y datos de la cabaña' : 'Cabin trust and facts');
        trust.innerHTML = isSpanish
            ? '<p class="qlohome-product-trust-score"><strong>9,6</strong><span>Booking.com &middot; 158 opiniones verificadas</span></p><p>Atendido por sus due&ntilde;os</p><ul><li>Hasta 4 hu&eacute;spedes</li><li>46 m&sup2;</li><li>2 dormitorios</li><li>Cocina equipada</li><li>Vista al jard&iacute;n y bosque</li><li>A 22 km del Centro C&iacute;vico</li></ul><p class="qlohome-product-trust-policy">Check-in 13:00 &middot; cancelaci&oacute;n flexible &middot; reserva como invitado</p>'
            : '<p class="qlohome-product-trust-score"><strong>9.6</strong><span>Booking.com &middot; 158 verified reviews</span></p><p>Hosted by the owners</p><ul><li>Up to 4 guests</li><li>46 m&sup2;</li><li>2 bedrooms</li><li>Equipped kitchen</li><li>Garden and forest view</li><li>22 km from Civic Center</li></ul><p class="qlohome-product-trust-policy">Check-in 1 pm &middot; flexible cancellation &middot; guest booking</p>';
        bookingCard.insertBefore(trust, bookingCard.firstChild);
    }

    function initMobileAvailabilityCta() {
        if (document.querySelector('.qlohome-mobile-cta')) {
            return;
        }

        var source = document.querySelector('[data-qlohome-cta="availability"]');
        var productSubmit = document.querySelector('.book_now_submit');
        var hasBookingSurface = document.getElementById('search_hotel_block_form')
            || document.querySelector('.hotelRoomDescContainer')
            || document.querySelector('.room_type_list');
        if ((!source && !productSubmit) || !hasBookingSurface) {
            return;
        }

        var mobileCta = document.createElement('a');
        mobileCta.className = 'qlohome-mobile-cta';
        mobileCta.href = source ? source.href : '#booking-form';
        mobileCta.textContent = isSpanishPage() ? 'Ver disponibilidad y precios' : 'View availability and prices';
        document.body.appendChild(mobileCta);
        document.body.className += ' qlohome-has-mobile-cta';
    }

    function initCroTracking() {
        if (document.body.getAttribute('data-qlohome-tracking-ready') === '1') {
            return;
        }

        document.body.setAttribute('data-qlohome-tracking-ready', '1');
        document.addEventListener('click', function (event) {
            var target = event.target;
            while (target && target !== document) {
                if (target.getAttribute && (
                    target.getAttribute('data-qlohome-cta')
                    || hasClass(target, 'qlohome-audit-cta')
                    || hasClass(target, 'qlohome-mobile-cta')
                    || target.id === 'opc_guestCheckout'
                    || target.id === 'opc_createAccount'
                )) {
                    break;
                }
                target = target.parentNode;
            }

            if (!target || target === document) {
                return;
            }

            var action = target.id === 'opc_guestCheckout'
                ? 'guest_checkout'
                : (target.id === 'opc_createAccount' ? 'optional_account' : 'availability_click');
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({
                event: 'qlohome_cro',
                qlohome_action: action,
                qlohome_path: window.location.pathname,
                qlohome_label: (target.textContent || '').replace(/^\s+|\s+$/g, '')
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', reveal);
    } else {
        reveal();
    }
})();

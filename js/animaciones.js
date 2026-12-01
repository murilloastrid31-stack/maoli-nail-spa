// Motor compartido de Maoli Nail Spa:
// 1. Divulgación progresiva al hacer scroll (una sola vez por elemento, en cascada)
// 2. Esqueleto de carga al cambiar entre páginas del menú, filtros internos e imágenes
(() => {
    const reduceMotion = Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    const NAV_FLAG = 'maoli_nav_skeleton_ts';

    const SELECTORES_REVELAR = [
        'main > section .contenedor > .encabezado-centrado',
        'main > section .contenedor > .campana-cabecera',
        'main > section .contenedor > .bloque-titulo-servicios',
        'main > section .contenedor > h2',
        'main > section .contenedor > .intro',
        '.historia-item',
        '.card-conversion',
        '.card-editorial',
        '.card-producto',
        '.card-oni',
        '.card-consejo',
        '.servicio',
        '.tarjeta-detalle',
        '.tarjeta-nosotros',
        '.tarjeta-forma',
        '.forma',
        '.tarjeta-valor',
        '.tarjeta-testimonio',
        '.spotlight-grid > *',
        '.banner-guia-card',
        '.bloque-fidelidad',
        '.salon-ficha',
        '.caja-evaluador',
        '.ficha-detalle-oni',
        '.caja-checklist',
        '.panel-habito',
        '.lista-faq details',
        '.reserva > *',
        '.caja-auth',
        '.gate-tienda',
        '.disenador-layout > *',
        '.experiencia-destacada',
        '.muestra-destacada',
        '.ocasion-bloque',
        '.ocasion-fotos figure'
    ];

    let observadorScroll = null;
    let overlayPagina = null;
    let timerSalidaOverlay = null;

    function crearOverlayPagina() {
        if (overlayPagina) return overlayPagina;
        const div = document.createElement('div');
        div.id = 'maoli-esqueleto-pagina';
        div.className = 'maoli-esqueleto-pagina';
        div.setAttribute('aria-hidden', 'true');
        div.innerHTML = `
            <div class="maoli-esqueleto-top">
                <div class="maoli-esqueleto-marca maoli-shimmer"></div>
            </div>
            <div class="maoli-esqueleto-cuerpo">
                <div class="maoli-esqueleto-hero">
                    <div class="maoli-esqueleto-linea corta maoli-shimmer"></div>
                    <div class="maoli-esqueleto-linea titulo maoli-shimmer"></div>
                    <div class="maoli-esqueleto-linea media maoli-shimmer"></div>
                </div>
                <div class="maoli-esqueleto-grid">
                    <div class="maoli-esqueleto-card">
                        <div class="maoli-esqueleto-foto maoli-shimmer"></div>
                        <div class="maoli-esqueleto-linea corta maoli-shimmer"></div>
                        <div class="maoli-esqueleto-linea media maoli-shimmer"></div>
                    </div>
                    <div class="maoli-esqueleto-card">
                        <div class="maoli-esqueleto-foto maoli-shimmer"></div>
                        <div class="maoli-esqueleto-linea corta maoli-shimmer"></div>
                        <div class="maoli-esqueleto-linea media maoli-shimmer"></div>
                    </div>
                    <div class="maoli-esqueleto-card">
                        <div class="maoli-esqueleto-foto maoli-shimmer"></div>
                        <div class="maoli-esqueleto-linea corta maoli-shimmer"></div>
                        <div class="maoli-esqueleto-linea media maoli-shimmer"></div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(div);
        overlayPagina = div;
        return div;
    }

    function ocultarOverlayPagina() {
        if (timerSalidaOverlay) {
            clearTimeout(timerSalidaOverlay);
            timerSalidaOverlay = null;
        }
        if (overlayPagina) {
            overlayPagina.classList.remove('activo');
        }
    }

    function mostrarOverlayPagina() {
        if (reduceMotion) return;
        const ov = crearOverlayPagina();
        ov.classList.add('activo');
        if (timerSalidaOverlay) clearTimeout(timerSalidaOverlay);
        // Seguridad: nunca quedarse pegado si la navegación se cancela
        timerSalidaOverlay = setTimeout(ocultarOverlayPagina, 1400);
    }

    function configurarTransicionPaginas() {
        if (reduceMotion) return;

        // Si llegamos desde un clic interno reciente, disolver suavemente el esqueleto
        try {
            const ts = Number(sessionStorage.getItem(NAV_FLAG) || '0');
            if (ts && Date.now() - ts < 2500) {
                sessionStorage.removeItem(NAV_FLAG);
                const ov = crearOverlayPagina();
                ov.classList.add('activo');
                requestAnimationFrame(() => {
                    setTimeout(() => {
                        ov.classList.remove('activo');
                    }, 90);
                });
            }
        } catch {
            // Silencioso si sessionStorage no está disponible
        }

        // Al volver atrás desde bfcache, asegurar que el esqueleto quede oculto
        window.addEventListener('pageshow', () => {
            ocultarOverlayPagina();
        });

        // Evitar AbortError en consola si el usuario cambia rápido entre páginas con View Transitions
        window.addEventListener('pagereveal', (e) => {
            if (e && e.viewTransition) {
                if (e.viewTransition.ready) e.viewTransition.ready.catch(() => {});
                if (e.viewTransition.finished) e.viewTransition.finished.catch(() => {});
            }
        });

        document.addEventListener('click', (e) => {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
                return;
            }
            const enlace = e.target.closest('a[href]');
            if (!enlace) return;
            const href = enlace.getAttribute('href') || '';
            if (
                !href ||
                href.startsWith('#') ||
                href.startsWith('mailto:') ||
                href.startsWith('tel:') ||
                href.startsWith('javascript:') ||
                enlace.target === '_blank' ||
                enlace.hasAttribute('download')
            ) {
                return;
            }

            let destino;
            try {
                destino = new URL(enlace.href, window.location.href);
            } catch {
                return;
            }

            if (destino.origin !== window.location.origin) return;
            // Si es un ancla dentro de la misma página, no mostrar cortina
            if (destino.pathname === window.location.pathname && destino.search === window.location.search) {
                return;
            }

            try {
                sessionStorage.setItem(NAV_FLAG, String(Date.now()));
            } catch {
                // Silencioso
            }

            // Si el navegador soporta Cross-Document View Transitions, dejamos la transición nativa
            // y mostramos la cortina cálida solo si tarda un poco o no la soporta
            const soportaVT = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('view-transition-name: root');
            if (!soportaVT) {
                mostrarOverlayPagina();
            } else {
                // Respaldo suave en conexiones lentas si tarda más de 90 ms en cambiar de documento
                setTimeout(() => {
                    if (document.visibilityState === 'visible') {
                        mostrarOverlayPagina();
                    }
                }, 95);
            }
        });
    }

    // ---- 1. DIVULGACIÓN PROGRESIVA AL BAJAR EL SCROLL (UNA SOLA VEZ) ----
    function revelarElemento(el) {
        if (!el || el.dataset.revelado === '1') return;
        el.dataset.revelado = '1';
        el.classList.remove('revelar-pendiente');
        el.classList.add('revelar-visible');
        if (observadorScroll) {
            observadorScroll.unobserve(el);
        }
        setTimeout(() => {
            el.style.willChange = 'auto';
        }, 720);
    }

    function asegurarObservador() {
        if (observadorScroll || reduceMotion || !('IntersectionObserver' in window)) return;
        observadorScroll = new IntersectionObserver(
            (entradas) => {
                entradas.forEach((entrada) => {
                    if (entrada.isIntersecting) {
                        revelarElemento(entrada.target);
                    }
                });
            },
            {
                threshold: 0.06,
                rootMargin: '0px 0px -4% 0px'
            }
        );
    }

    function estaOcultoOEnHero(el) {
        if (!el) return true;
        if (el.closest('header, footer, .hero-panoramico, .cabecera-pagina, [hidden]')) return true;
        if (el.offsetParent === null) return true;
        return false;
    }

    function observar(raiz = document, forzarNuevo = false) {
        if (reduceMotion) return;
        asegurarObservador();

        const candidatos = Array.from(raiz.querySelectorAll(SELECTORES_REVELAR.join(', ')));
        if (raiz !== document && raiz.matches && raiz.matches(SELECTORES_REVELAR.join(', '))) {
            candidatos.unshift(raiz);
        }

        const porPadre = new Map();
        const altoVista = window.innerHeight || 800;

        candidatos.forEach((el) => {
            if (!forzarNuevo && (el.dataset.revelarInit === '1' || el.dataset.revelado === '1')) {
                return;
            }
            if (estaOcultoOEnHero(el)) return;

            const rect = el.getBoundingClientRect();
            // Todo lo que ya está visible arriba al abrir aparece inmediato sin espera
            if (!forzarNuevo && rect.top < altoVista * 0.90) {
                el.dataset.revelarInit = '1';
                el.dataset.revelado = '1';
                return;
            }

            const padre = el.parentElement || document.body;
            const grupo = porPadre.get(padre) || [];
            grupo.push(el);
            porPadre.set(padre, grupo);
        });

        porPadre.forEach((grupo) => {
            grupo.forEach((el, idx) => {
                el.dataset.revelarInit = '1';
                delete el.dataset.revelado;
                el.classList.add('revelar-scroll', 'revelar-pendiente');
                el.classList.remove('revelar-visible');
                el.style.setProperty('--revelar-delay', `${(idx % 4) * 65}ms`);

                if (observadorScroll) {
                    observadorScroll.observe(el);
                } else {
                    revelarElemento(el);
                }
            });
        });

        if (forzarNuevo) {
            requestAnimationFrame(() => {
                const ahoraAlto = window.innerHeight || 800;
                porPadre.forEach((grupo) => {
                    grupo.forEach((el) => {
                        const r = el.getBoundingClientRect();
                        if (r.top < ahoraAlto * 1.02 && r.bottom > 0) {
                            revelarElemento(el);
                        }
                    });
                });
            });
        }
    }

    // ---- 2. ESQUELETO DE CARGA EN IMÁGENES (SHIMMER SUAVE HASTA DECODIFICAR) ----
    function prepararImagenes(raiz = document) {
        const imgs = raiz.querySelectorAll('main img');
        imgs.forEach((img) => {
            if (img.dataset.skeletonImg === '1') return;
            if (img.classList.contains('presentacion-ancla-oculta')) return;
            img.dataset.skeletonImg = '1';

            const marco = img.parentElement;
            if (img.complete && img.naturalWidth > 0) {
                img.classList.add('maoli-img-lista');
                return;
            }

            img.classList.add('maoli-img-cargando');
            if (marco) marco.classList.add('maoli-marco-carga');

            let listo = false;
            function finalizar() {
                if (listo) return;
                listo = true;
                img.classList.remove('maoli-img-cargando');
                img.classList.add('maoli-img-lista');
                if (marco) marco.classList.remove('maoli-marco-carga');
            }

            img.addEventListener('load', finalizar, { once: true });
            img.addEventListener('error', finalizar, { once: true });
            setTimeout(finalizar, 1300);
        });
    }

    // ---- 3. MICRO-ESQUELETO SIN PARPADEO AL CAMBIAR FILTROS O PESTAÑAS ----
    function transicionSeccion(contenedor, alCambiar, opciones = {}) {
        if (!contenedor || typeof alCambiar !== 'function') {
            if (typeof alCambiar === 'function') alCambiar();
            return;
        }
        if (reduceMotion) {
            alCambiar();
            return;
        }

        const cols = opciones.columnas || 3;
        const tarjetas = opciones.tarjetas || cols;
        const oscuro = Boolean(opciones.oscuro);
        const duracion = opciones.duracion || 170;

        contenedor.classList.add('maoli-seccion-relativa');

        // Reemplazar velo anterior si el usuario hace clic rápido varias veces
        const anterior = contenedor.querySelector(':scope > .maoli-velo-seccion');
        if (anterior) anterior.remove();

        const velo = document.createElement('div');
        velo.className = `maoli-velo-seccion${oscuro ? ' oscuro' : ''}`;
        velo.style.setProperty('--velo-cols', String(cols));
        velo.setAttribute('aria-hidden', 'true');

        let htmlCards = '';
        for (let i = 0; i < tarjetas; i++) {
            htmlCards += `
                <div class="maoli-esqueleto-card">
                    <div class="maoli-esqueleto-foto maoli-shimmer"></div>
                    <div class="maoli-esqueleto-linea corta maoli-shimmer"></div>
                    <div class="maoli-esqueleto-linea media maoli-shimmer"></div>
                </div>
            `;
        }
        velo.innerHTML = htmlCards;
        contenedor.appendChild(velo);

        setTimeout(() => {
            alCambiar();
            prepararImagenes(contenedor);
            observar(contenedor, true);

            requestAnimationFrame(() => {
                velo.classList.add('saliendo');
                setTimeout(() => {
                    if (velo.parentElement) velo.remove();
                }, 230);
            });
        }, duracion);
    }

    window.MaoliAnimaciones = {
        observar,
        prepararImagenes,
        transicionSeccion
    };

    document.addEventListener('DOMContentLoaded', () => {
        configurarTransicionPaginas();
        prepararImagenes(document);
        observar(document, false);

        // Respaldo de scroll: si algún elemento ya pasó el viewport por cambio de altura, revelarlo
        let tick = false;
        window.addEventListener(
            'scroll',
            () => {
                if (tick || reduceMotion) return;
                tick = true;
                requestAnimationFrame(() => {
                    tick = false;
                    const alto = window.innerHeight || 800;
                    document.querySelectorAll('.revelar-pendiente').forEach((el) => {
                        if (el.offsetParent === null) return;
                        const r = el.getBoundingClientRect();
                        if (r.top < alto * 0.96) {
                            revelarElemento(el);
                        }
                    });
                });
            },
            { passive: true }
        );
    });
})();

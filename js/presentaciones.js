// Motor global de carruseles deslizantes para cada recuadro fotográfico con varias fotos en Maoli Nail Spa
document.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    // Catálogo curado por estilo combinando todos los trabajos reales + fotos dedicadas
    const COLECCIONES = {
        natural: [
            'imagenes/reales/trabajo-12.jpeg',
            'imagenes/reales/trabajo-15.jpg',
            'imagenes/reales/trabajo-17.jpg',
            'imagenes/reales/trabajo-21.jpg',
            'imagenes/reales/trabajo-26.jpg',
            'imagenes/reales/trabajo-28.jpg'
        ],
        francesa: [
            'imagenes/reales/trabajo-05.jpeg',
            'imagenes/reales/trabajo-20.jpg',
            'imagenes/reales/trabajo-24.jpg',
            'imagenes/reales/trabajo-29.jpg',
            'imagenes/reales/trabajo-09.jpeg',
            'imagenes/reales/trabajo-31.jpg'
        ],
        flores3d: [
            'imagenes/reales/trabajo-16.jpg',
            'imagenes/reales/trabajo-18.jpg',
            'imagenes/reales/trabajo-23.jpg',
            'imagenes/reales/trabajo-27.jpg',
            'imagenes/reales/trabajo-06.jpeg',
            'imagenes/reales/trabajo-14.jpg'
        ],
        fiesta: [
            'imagenes/reales/trabajo-30.jpg',
            'imagenes/reales/trabajo-07.jpeg',
            'imagenes/reales/trabajo-08.jpeg',
            'imagenes/reales/trabajo-11.jpeg',
            'imagenes/reales/trabajo-14.jpg',
            'imagenes/reales/trabajo-22.jpg'
        ],
        tonosTierra: [
            'imagenes/reales/trabajo-19.jpg',
            'imagenes/reales/trabajo-25.jpg',
            'imagenes/reales/trabajo-17.jpg',
            'imagenes/reales/trabajo-28.jpg',
            'imagenes/reales/trabajo-21.jpg'
        ],
        divertido: [
            'imagenes/reales/trabajo-02.jpeg',
            'imagenes/reales/trabajo-03.jpeg',
            'imagenes/reales/trabajo-13.jpeg',
            'imagenes/reales/trabajo-29.jpg',
            'imagenes/reales/trabajo-23.jpg',
            'imagenes/reales/trabajo-22.jpg'
        ],
        pedicure: [
            'imagenes/pedicure/pedicure-01.jpg',
            'imagenes/pedicure/pedicure-02.jpg',
            'imagenes/pedicure/pedicure-03.jpg',
            'imagenes/pedicure/pedicure-04.jpg',
            'imagenes/pedicure/pedicure-05.jpg',
            'imagenes/pedicure/pedicure-06.jpg',
            'imagenes/pedicure/pedicure-07.jpg',
            'imagenes/pedicure/pedicure-08.jpg'
        ],
        parafina: [
            'imagenes/parafina/parafina-04.jpg',
            'imagenes/parafina/parafina-03.jpg',
            'imagenes/parafina/parafina-01.jpg',
            'imagenes/parafina/parafina-02.jpg'
        ],
        acrilicas: [
            'imagenes/reales/trabajo-16.jpg',
            'imagenes/reales/trabajo-27.jpg',
            'imagenes/reales/trabajo-31.jpg',
            'imagenes/reales/trabajo-14.jpg',
            'imagenes/reales/trabajo-22.jpg',
            'imagenes/reales/trabajo-06.jpeg'
        ]
    };

    // Observador compartido para pausar carruseles fuera de pantalla (ahorra batería y mantiene 60fps)
    const estadosVisibles = new WeakMap();
    const observadorVisibilidad = ('IntersectionObserver' in window)
        ? new IntersectionObserver(
            (entradas) => {
                entradas.forEach((entrada) => {
                    estadosVisibles.set(entrada.target, entrada.isIntersecting);
                });
            },
            { threshold: 0.12 }
        )
        : null;

    function deducirListaParaImagen(img) {
        const attr = img.dataset.slides || (img.parentElement && img.parentElement.dataset.slides);
        if (attr) {
            return attr.split(',').map((s) => s.trim()).filter(Boolean);
        }

        const src = (img.getAttribute('src') || '').trim();
        const alt = (img.getAttribute('alt') || '').toLowerCase();

        let base = COLECCIONES.francesa;
        if (alt.includes('parafina') || src.includes('imagenes/parafina/')) {
            base = COLECCIONES.parafina;
        } else if (alt.includes('pedicure') || alt.includes('pies') || src.includes('imagenes/pedicure/') || src.includes('pedicure_spa') || src.includes('trabajo-04')) {
            base = COLECCIONES.pedicure;
        } else if (alt.includes('acrílic') || alt.includes('coffin') || src.includes('trabajo-06') || src.includes('trabajo-16') || src.includes('trabajo-27')) {
            base = COLECCIONES.acrilicas;
        } else if (alt.includes('rojo') || alt.includes('cereza') || alt.includes('navid') || alt.includes('catrina') || src.includes('trabajo-07') || src.includes('trabajo-08') || src.includes('trabajo-11') || src.includes('trabajo-30')) {
            base = COLECCIONES.fiesta;
        } else if (alt.includes('café') || alt.includes('marrón') || alt.includes('tierra') || src.includes('trabajo-19') || src.includes('trabajo-25') || src.includes('trabajo-28')) {
            base = COLECCIONES.tonosTierra;
        } else if (alt.includes('jirafa') || alt.includes('pastel') || alt.includes('animal') || alt.includes('divert') || src.includes('trabajo-02') || src.includes('trabajo-03') || src.includes('trabajo-13')) {
            base = COLECCIONES.divertido;
        } else if (alt.includes('3d') || alt.includes('flor') || alt.includes('relieve') || src.includes('trabajo-05') || src.includes('trabajo-18') || src.includes('trabajo-23')) {
            base = COLECCIONES.flores3d;
        } else if (alt.includes('nude') || alt.includes('natural') || alt.includes('redond') || src.includes('trabajo-12') || src.includes('trabajo-15') || src.includes('trabajo-17')) {
            base = COLECCIONES.natural;
        }

        const lista = [];
        if (src) lista.push(src);
        for (const item of base) {
            if (!lista.includes(item)) lista.push(item);
            if (lista.length >= 4) break;
        }
        return lista;
    }

    function inicializarCarruselEnImagen(img, indiceGlobal) {
        if (!img || img.dataset.presentacionInit === '1') return;
        const contenedor = img.parentElement;
        if (!contenedor) return;

        // Evitar previews del formulario de reserva o miniaturas de confirmación
        if (img.id === 'img-preview' || img.classList.contains('miniatura-confirmacion')) return;

        const lista = deducirListaParaImagen(img);
        if (lista.length < 2) return;

        img.dataset.presentacionInit = '1';

        const esCircular = contenedor.classList.contains('historia-aro') || contenedor.classList.contains('circulo');
        const estiloImg = window.getComputedStyle(img);
        const ajusteFit = (estiloImg.objectFit && estiloImg.objectFit !== 'fill') ? estiloImg.objectFit : 'cover';
        const ajustePos = estiloImg.objectPosition || 'center center';
        const radioImg = estiloImg.borderRadius && estiloImg.borderRadius !== '0px' ? estiloImg.borderRadius : '';
        const paddingImg = estiloImg.padding;
        const fondoImg = (estiloImg.backgroundColor && estiloImg.backgroundColor !== 'rgba(0, 0, 0, 0)')
            ? estiloImg.backgroundColor
            : '';
        const bordeImg = (estiloImg.borderWidth && estiloImg.borderWidth !== '0px') ? estiloImg.border : '';
        const altOriginal = img.getAttribute('alt') || '';

        // Envolver la imagen para mantener intactos el tamaño, aspecto, bordes y badges hermanos
        const wrapper = document.createElement('div');
        wrapper.className = 'presentacion-activa presentacion-capas';
        if (esCircular) {
            wrapper.classList.add('presentacion-circular');
        }
        if (img.classList.contains('foto-servicio')) {
            wrapper.classList.add('presentacion-foto-servicio');
        }
        if (img.classList.contains('foto-experiencia')) {
            wrapper.classList.add('presentacion-llena');
        }
        if (radioImg) {
            wrapper.style.borderRadius = radioImg;
        }

        // Asegurar que badges hermanos en el contenedor sigan quedando por encima
        if (contenedor.querySelector(':scope > .pill-flotante, :scope > .cinta-esquina')) {
            contenedor.classList.add('presentacion-activa');
        }

        contenedor.insertBefore(wrapper, img);
        wrapper.appendChild(img);

        // Mantener la imagen original solo como ancla invisible para preservar exactamente el alto/aspecto
        img.classList.add('presentacion-ancla-oculta');
        img.setAttribute('aria-hidden', 'true');
        img.alt = '';

        // Visor + pista horizontal deslizante estilo carrusel
        const visor = document.createElement('div');
        visor.className = 'presentacion-visor';
        if (radioImg) visor.style.borderRadius = radioImg;
        if (bordeImg) visor.style.border = bordeImg;

        const pista = document.createElement('div');
        pista.className = 'presentacion-pista';

        lista.forEach((srcSlide, idx) => {
            const diapo = document.createElement('div');
            diapo.className = 'presentacion-diapo maoli-marco-carga';
            if (fondoImg) diapo.style.backgroundColor = fondoImg;

            const foto = document.createElement('img');
            foto.className = 'presentacion-diapo-img';
            foto.src = srcSlide;
            foto.loading = idx === 0 ? 'eager' : 'lazy';
            foto.decoding = 'async';
            foto.alt = idx === 0 ? altOriginal : '';
            if (idx > 0) foto.setAttribute('aria-hidden', 'true');

            foto.style.objectFit = ajusteFit;
            foto.style.objectPosition = ajustePos;
            if (paddingImg && paddingImg !== '0px') {
                foto.style.padding = paddingImg;
            }
            if (fondoImg) {
                foto.style.backgroundColor = fondoImg;
            }

            if (foto.complete && foto.naturalWidth > 0) {
                diapo.classList.remove('maoli-marco-carga');
            } else {
                const quitarShimmer = () => diapo.classList.remove('maoli-marco-carga');
                foto.addEventListener('load', quitarShimmer, { once: true });
                foto.addEventListener('error', quitarShimmer, { once: true });
                setTimeout(quitarShimmer, 1400);
            }

            diapo.appendChild(foto);
            pista.appendChild(diapo);
        });

        visor.appendChild(pista);
        wrapper.appendChild(visor);

        let actual = 0;
        let pausado = false;
        let puntos = [];

        function irA(nuevo) {
            actual = (nuevo + lista.length) % lista.length;
            pista.style.transform = `translate3d(${-actual * 100}%, 0, 0)`;
            puntos.forEach((p, i) => p.classList.toggle('activo', i === actual));
        }

        // Controles interactivos (puntos + flechas discretas) en recuadros no circulares
        if (!esCircular) {
            const btnAnt = document.createElement('button');
            btnAnt.type = 'button';
            btnAnt.className = 'presentacion-flecha ant';
            btnAnt.setAttribute('aria-label', 'Foto anterior');
            btnAnt.textContent = '‹';
            btnAnt.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                irA(actual - 1);
            });

            const btnSig = document.createElement('button');
            btnSig.type = 'button';
            btnSig.className = 'presentacion-flecha sig';
            btnSig.setAttribute('aria-label', 'Foto siguiente');
            btnSig.textContent = '›';
            btnSig.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                irA(actual + 1);
            });

            wrapper.append(btnAnt, btnSig);

            const barraPuntos = document.createElement('div');
            barraPuntos.className = 'presentacion-puntos';
            barraPuntos.setAttribute('aria-hidden', 'true');

            puntos = lista.map((_, i) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.tabIndex = -1;
                btn.className = `presentacion-punto${i === 0 ? ' activo' : ''}`;
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    irA(i);
                });
                barraPuntos.appendChild(btn);
                return btn;
            });
            wrapper.appendChild(barraPuntos);

            // Soporte de deslizamiento táctil (swipe) en celular sin bloquear el scroll vertical
            let inicioX = 0;
            let inicioY = 0;
            visor.addEventListener(
                'touchstart',
                (e) => {
                    if (!e.touches || !e.touches[0]) return;
                    inicioX = e.touches[0].clientX;
                    inicioY = e.touches[0].clientY;
                    pausado = true;
                },
                { passive: true }
            );
            visor.addEventListener(
                'touchend',
                (e) => {
                    if (e.changedTouches && e.changedTouches[0]) {
                        const dx = e.changedTouches[0].clientX - inicioX;
                        const dy = e.changedTouches[0].clientY - inicioY;
                        if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                            irA(dx < 0 ? actual + 1 : actual - 1);
                        }
                    }
                    setTimeout(() => {
                        pausado = false;
                    }, 900);
                },
                { passive: true }
            );
        }

        wrapper.addEventListener('mouseenter', () => {
            pausado = true;
        });
        wrapper.addEventListener('mouseleave', () => {
            pausado = false;
        });

        estadosVisibles.set(wrapper, true);
        if (observadorVisibilidad) {
            observadorVisibilidad.observe(wrapper);
        }

        if (!reduceMotion) {
            const cadencia = esCircular
                ? 3900 + (indiceGlobal % 4) * 600
                : 3500 + (indiceGlobal % 5) * 650;

            setInterval(() => {
                if (pausado || document.hidden) return;
                if (wrapper.offsetParent === null) return;
                if (observadorVisibilidad && !estadosVisibles.get(wrapper)) return;
                irA(actual + 1);
            }, cadencia);
        }
    }

    const selectores = [
        '.hero-marco-foto img',
        '.historia-aro img',
        '.servicio .circulo img',
        '.card-media img',
        '.banner-guia-fotos img',
        '.spotlight-media img',
        '.card-editorial-img img',
        '.salon-ficha-visual img',
        '.card-consejo img',
        '.foto-servicio',
        '.tarjeta-marco img',
        '.foto-experiencia',
        '.forma-fotos img',
        '.ocasion-fotos img',
        '.muestra-destacada img'
    ];

    const imagenes = document.querySelectorAll(selectores.join(', '));
    imagenes.forEach((img, i) => inicializarCarruselEnImagen(img, i));
});

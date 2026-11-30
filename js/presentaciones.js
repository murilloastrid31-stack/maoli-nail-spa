// Motor global de presentaciones animadas en cada recuadro fotográfico de Maoli Nail Spa
document.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Catálogo curado por estilo combinando todos los trabajos reales + las 18 fotos nuevas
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

    function inicializarPresentacionEnImagen(img, indiceGlobal) {
        if (!img || img.dataset.presentacionInit === '1') return;
        const contenedor = img.parentElement;
        if (!contenedor) return;

        // Evitar previews del formulario de reserva o canvas/iconos
        if (img.id === 'img-preview' || img.classList.contains('miniatura-confirmacion')) return;

        const lista = deducirListaParaImagen(img);
        if (lista.length < 2) return;

        img.dataset.presentacionInit = '1';

        // Caso especial: aros circulares de historias y medallones de categorías (transición suave sin puntos encima)
        if (contenedor.classList.contains('historia-aro') || contenedor.classList.contains('circulo')) {
            let idx = 0;
            img.classList.add('presentacion-historia-fade');
            if (!reduceMotion) {
                const intervalo = 3600 + (indiceGlobal % 4) * 550;
                setInterval(() => {
                    idx = (idx + 1) % lista.length;
                    img.classList.add('cambiando');
                    setTimeout(() => {
                        img.src = lista[idx];
                        img.classList.remove('cambiando');
                    }, 260);
                }, intervalo);
            }
            return;
        }

        // Si el contenedor tiene varias imágenes hermanas (como .forma-fotos o .banner-guia-fotos), envolver esta imagen
        let marco = contenedor;
        const imgsHermanas = Array.from(contenedor.children).filter((el) => el.tagName === 'IMG');
        if (imgsHermanas.length > 1 || contenedor.classList.contains('muestra-destacada') || contenedor.classList.contains('tarjeta-detalle') || contenedor.classList.contains('experiencia-destacada') || contenedor.classList.contains('salon-ficha-visual') || contenedor.classList.contains('card-consejo') || contenedor.tagName === 'FIGURE') {
            const wrapper = document.createElement('div');
            wrapper.className = 'presentacion-activa presentacion-capas';
            if (img.classList.contains('foto-servicio')) {
                wrapper.style.borderRadius = '90px 90px 16px 16px';
            } else if (img.classList.contains('foto-experiencia')) {
                wrapper.style.height = '100%';
            }
            contenedor.insertBefore(wrapper, img);
            wrapper.appendChild(img);
            marco = wrapper;
        } else {
            marco.classList.add('presentacion-activa');
        }

        img.classList.add('presentacion-img-base');

        // Capa secundaria para fundido cruzado sin parpadeo ni cambio de tamaño
        const capa = document.createElement('img');
        capa.className = 'presentacion-img-capa';
        capa.alt = '';
        capa.setAttribute('aria-hidden', 'true');
        capa.src = lista[1];
        marco.appendChild(capa);

        // Indicadores discretos clickeables
        const barraPuntos = document.createElement('div');
        barraPuntos.className = 'presentacion-puntos';
        barraPuntos.setAttribute('aria-hidden', 'true');

        const puntos = lista.map((_, i) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.tabIndex = -1;
            btn.className = `presentacion-punto${i === 0 ? ' activo' : ''}`;
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                mostrarIndice(i);
            });
            barraPuntos.appendChild(btn);
            return btn;
        });
        marco.appendChild(barraPuntos);

        let actual = 0;
        let pausado = false;

        function mostrarIndice(nuevo) {
            actual = (nuevo + lista.length) % lista.length;
            puntos.forEach((p, i) => p.classList.toggle('activo', i === actual));

            if (actual === 0) {
                capa.classList.remove('visible');
                img.classList.remove('oculta');
            } else {
                capa.src = lista[actual];
                requestAnimationFrame(() => {
                    capa.classList.add('visible');
                    img.classList.add('oculta');
                });
            }
        }

        marco.addEventListener('mouseenter', () => { pausado = true; });
        marco.addEventListener('mouseleave', () => { pausado = false; });

        if (!reduceMotion) {
            const cadencia = 3400 + (indiceGlobal % 5) * 650;
            setInterval(() => {
                if (pausado) return;
                // Solo animar si es visible en el DOM (no dentro de una pestaña oculta)
                if (marco.offsetParent === null) return;
                mostrarIndice(actual + 1);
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
    imagenes.forEach((img, i) => inicializarPresentacionEnImagen(img, i));
});

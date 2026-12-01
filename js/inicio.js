// Interactividad dinámica de la portada: hero panorámico, filtros, carruseles con progreso y pestañas
document.addEventListener('DOMContentLoaded', () => {
    // 1. Hero panorámico (3 slides con auto-avance respetando prefers-reduced-motion)
    const slides = document.querySelectorAll('.hero-slide');
    const segmentos = document.querySelectorAll('.hero-segmento');
    const btnHeroAnt = document.getElementById('hero-ant');
    const btnHeroSig = document.getElementById('hero-sig');
    const heroContenedor = document.querySelector('.hero-panoramico');

    if (slides.length) {
        let indiceHero = 0;
        let temporizadorHero = null;
        const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function mostrarSlide(nuevoIndice) {
            indiceHero = (nuevoIndice + slides.length) % slides.length;
            slides.forEach((sl, i) => sl.classList.toggle('activo', i === indiceHero));
            segmentos.forEach((seg, i) => {
                const activo = i === indiceHero;
                seg.classList.toggle('activo', activo);
                seg.setAttribute('aria-pressed', activo ? 'true' : 'false');
            });
        }

        function iniciarAutoHero() {
            if (reduceMotion) return;
            clearInterval(temporizadorHero);
            temporizadorHero = setInterval(() => mostrarSlide(indiceHero + 1), 6500);
        }

        if (btnHeroAnt) {
            btnHeroAnt.addEventListener('click', () => {
                mostrarSlide(indiceHero - 1);
                iniciarAutoHero();
            });
        }
        if (btnHeroSig) {
            btnHeroSig.addEventListener('click', () => {
                mostrarSlide(indiceHero + 1);
                iniciarAutoHero();
            });
        }
        segmentos.forEach((seg, i) => {
            seg.addEventListener('click', () => {
                mostrarSlide(i);
                iniciarAutoHero();
            });
        });

        if (heroContenedor) {
            heroContenedor.addEventListener('mouseenter', () => clearInterval(temporizadorHero));
            heroContenedor.addEventListener('mouseleave', iniciarAutoHero);
        }

        iniciarAutoHero();
    }

    // 2. Carrusel filtrable de servicios favoritos + barra de progreso viva
    const railServicios = document.getElementById('rail-servicios');
    const progresoServicios = document.getElementById('progreso-servicios');
    const btnRailAnt = document.getElementById('rail-servicios-ant');
    const btnRailSig = document.getElementById('rail-servicios-sig');
    const botonesFiltro = document.querySelectorAll('.filtro-pill');
    const contadorServicios = document.getElementById('contador-servicios');

    function actualizarProgresoRail() {
        if (!railServicios || !progresoServicios) return;
        const maxScroll = railServicios.scrollWidth - railServicios.clientWidth;
        if (maxScroll <= 4) {
            progresoServicios.style.width = '100%';
            return;
        }
        const porcentaje = 25 + (railServicios.scrollLeft / maxScroll) * 75;
        progresoServicios.style.width = `${Math.min(100, Math.max(25, porcentaje))}%`;
    }

    if (railServicios) {
        railServicios.addEventListener('scroll', actualizarProgresoRail, { passive: true });
        window.addEventListener('resize', actualizarProgresoRail);
        actualizarProgresoRail();

        if (btnRailAnt) {
            btnRailAnt.addEventListener('click', () => {
                railServicios.scrollBy({ left: -290, behavior: 'smooth' });
            });
        }
        if (btnRailSig) {
            btnRailSig.addEventListener('click', () => {
                railServicios.scrollBy({ left: 290, behavior: 'smooth' });
            });
        }
    }

    botonesFiltro.forEach((btn) => {
        btn.addEventListener('click', () => {
            const cat = btn.dataset.cat;
            botonesFiltro.forEach((b) => {
                const activo = b === btn;
                b.classList.toggle('activo', activo);
                b.setAttribute('aria-pressed', activo ? 'true' : 'false');
            });

            if (!railServicios) return;

            const aplicarFiltro = () => {
                const cards = railServicios.querySelectorAll('.card-conversion');
                let visibles = 0;
                cards.forEach((card) => {
                    const cats = (card.dataset.categoria || '').split(',');
                    const mostrar = cat === 'todos' || cats.includes(cat);
                    card.hidden = !mostrar;
                    if (mostrar) visibles++;
                });

                if (contadorServicios) {
                    contadorServicios.textContent = `Mostrando ${visibles} de ${cards.length} opciones disponibles`;
                }

                railServicios.scrollTo({ left: 0, behavior: 'smooth' });
                setTimeout(actualizarProgresoRail, 120);
            };

            if (window.MaoliAnimaciones) {
                window.MaoliAnimaciones.transicionSeccion(railServicios, aplicarFiltro, {
                    columnas: 3,
                    tarjetas: 3,
                    oscuro: true,
                    duracion: 160
                });
            } else {
                aplicarFiltro();
            }
        });
    });

    // 3. Pestañas subrayadas de "Recomendados por ocasión" (banda blanca)
    const tabsOcasion = document.querySelectorAll('.tab-linea');
    const panelesOcasion = document.querySelectorAll('.grid-editorial');
    const contenedorTabsOcasion = panelesOcasion.length ? panelesOcasion[0].parentElement : null;

    tabsOcasion.forEach((tab) => {
        tab.addEventListener('click', () => {
            const destino = tab.dataset.ocasion;
            tabsOcasion.forEach((t) => {
                const activo = t === tab;
                t.classList.toggle('activo', activo);
                t.setAttribute('aria-selected', activo ? 'true' : 'false');
            });

            const cambiarPanel = () => {
                panelesOcasion.forEach((panel) => {
                    panel.hidden = panel.id !== destino;
                });
            };

            if (window.MaoliAnimaciones && contenedorTabsOcasion) {
                window.MaoliAnimaciones.transicionSeccion(contenedorTabsOcasion, cambiarPanel, {
                    columnas: 4,
                    tarjetas: 4,
                    duracion: 160
                });
            } else {
                cambiarPanel();
            }
        });
    });
});

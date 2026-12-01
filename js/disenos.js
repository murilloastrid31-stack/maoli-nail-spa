// Controlador de pestañas de ocasiones y estilos con micro-esqueleto sin parpadeo
document.addEventListener('DOMContentLoaded', () => {
    const pestanas = document.querySelectorAll('.pestana');
    const paneles = document.querySelectorAll('.panel');

    if (!pestanas.length) return;
    const zonaPaneles = paneles.length ? paneles[0].parentElement : null;

    pestanas.forEach((btn) => {
        btn.addEventListener('click', () => {
            const panelId = btn.dataset.panel;

            pestanas.forEach((b) => {
                const activa = b === btn;
                b.classList.toggle('activa', activa);
                b.setAttribute('aria-selected', activa ? 'true' : 'false');
            });

            const activarPanel = () => {
                paneles.forEach((p) => {
                    const activo = p.id === panelId;
                    p.classList.toggle('activo', activo);
                    p.hidden = !activo;
                });
            };

            if (window.MaoliAnimaciones && zonaPaneles) {
                window.MaoliAnimaciones.transicionSeccion(zonaPaneles, activarPanel, {
                    columnas: 3,
                    tarjetas: 3,
                    duracion: 165
                });
            } else {
                activarPanel();
            }
        });
    });
});

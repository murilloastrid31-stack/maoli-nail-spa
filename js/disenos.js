// Controlador de pestañas de ocasiones y estilos
document.addEventListener('DOMContentLoaded', () => {
    const pestanas = document.querySelectorAll('.pestana');
    const paneles = document.querySelectorAll('.panel');

    if (!pestanas.length) return;

    pestanas.forEach(btn => {
        btn.addEventListener('click', () => {
            const panelId = btn.dataset.panel;

            pestanas.forEach(b => {
                const activa = b === btn;
                b.classList.toggle('activa', activa);
                b.setAttribute('aria-selected', activa ? 'true' : 'false');
            });

            paneles.forEach(p => {
                const activo = p.id === panelId;
                p.classList.toggle('activo', activo);
                p.hidden = !activo;
            });
        });
    });
});

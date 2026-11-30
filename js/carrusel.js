// Controlador del carrusel de inicio
document.addEventListener('DOMContentLoaded', () => {
    const slides = document.querySelectorAll('.slide');
    const puntos = document.querySelectorAll('.punto');
    const btnAnt = document.getElementById('ant');
    const btnSig = document.getElementById('sig');

    if (!slides.length) return;

    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let actual = 0;
    let timer;

    function mostrar(i) {
        actual = (i + slides.length) % slides.length;
        slides.forEach((s, n) => s.classList.toggle('activo', n === actual));
        puntos.forEach((p, n) => p.classList.toggle('activo', n === actual));
    }

    function reiniciar() {
        clearInterval(timer);
        if (!quieto) {
            timer = setInterval(() => mostrar(actual + 1), 6000);
        }
    }

    if (btnAnt) {
        btnAnt.addEventListener('click', () => {
            mostrar(actual - 1);
            reiniciar();
        });
    }

    if (btnSig) {
        btnSig.addEventListener('click', () => {
            mostrar(actual + 1);
            reiniciar();
        });
    }

    puntos.forEach((p, n) => {
        p.addEventListener('click', () => {
            mostrar(n);
            reiniciar();
        });
    });

    reiniciar();
});

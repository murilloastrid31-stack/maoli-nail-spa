
const slides = document.querySelectorAll('.slide');
const puntos = document.querySelectorAll('.punto');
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
    if (!quieto) timer = setInterval(() => mostrar(actual + 1), 6000);
}

document.getElementById('ant').onclick = () => { mostrar(actual - 1); reiniciar(); };
document.getElementById('sig').onclick = () => { mostrar(actual + 1); reiniciar(); };
puntos.forEach((p, n) => p.onclick = () => { mostrar(n); reiniciar(); });
reiniciar();


const hoy = new Date().toISOString().split('T')[0];
document.getElementById('fecha').min = hoy;

document.getElementById('formulario').addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = document.getElementById('nombre').value.trim();
    const servicio = document.getElementById('servicio').value;
    const fecha = document.getElementById('fecha').value;

    const mensaje = document.getElementById('mensaje');
    mensaje.textContent = `¡Listo, ${nombre}! Recibimos tu solicitud de ${servicio} para el ${fecha}.`;
    mensaje.hidden = false;
    e.target.reset();
});


const RECOMENDACIONES = {
    'cortos': {
        formas: ['ovalada', 'almendra'],
        texto: 'Las formas que se estrechan hacia la punta alargan visualmente los dedos cortos o anchos. Un tono nude o claro refuerza ese efecto.'
    },
    'largos': {
        formas: ['cuadrada', 'cuadrada-suave', 'bailarina'],
        texto: 'Los dedos largos y delgados aguantan casi cualquier forma. Las rectas o bailarina equilibran muy bien las proporciones.'
    },
    'lecho-corto': {
        formas: ['ovalada', 'redonda'],
        texto: 'Las puntas redondeadas o suavemente ovaladas hacen que la uña se vea más larga. Evita las cuadradas muy marcadas.'
    },
    'anchas': {
        formas: ['almendra', 'ovalada'],
        texto: 'Limar los lados hacia adentro y terminar en punta suave estiliza las uñas anchas.'
    },
    'trabajo': {
        formas: ['redonda', 'cuadrada-suave'],
        texto: 'Las uñas cortas con bordes redondeados se enganchan menos y se rompen menos. Un semipermanente ayuda a protegerlas.'
    },
    'no-se': {
        formas: ['cuadrada-suave', 'ovalada'],
        texto: 'Son las más versátiles y fáciles de llevar para empezar. Después puedes probar formas más atrevidas.'
    }
};

const formas = document.querySelectorAll('.forma');
const resultado = document.getElementById('resultadoForma');

document.getElementById('tipoDedo').addEventListener('change', (e) => {
    const rec = RECOMENDACIONES[e.target.value];
    formas.forEach(f => {
        const recomendada = !!rec && rec.formas.includes(f.dataset.forma);
        f.classList.toggle('recomendada', recomendada);
        f.classList.toggle('atenuada', !!rec && !recomendada);
    });
    if (!rec) { resultado.hidden = true; return; }
    const nombres = rec.formas.map(id => document.querySelector(`.forma[data-forma="${id}"] h3`).textContent);
    resultado.innerHTML = `<strong>Te sugerimos:</strong> ${nombres.join(', ')}. ${rec.texto}`;
    resultado.hidden = false;
});


const pestanas = document.querySelectorAll('.pestana');
const paneles = document.querySelectorAll('.panel');

pestanas.forEach(btn => btn.addEventListener('click', () => {
    pestanas.forEach(b => {
        const activa = b === btn;
        b.classList.toggle('activa', activa);
        b.setAttribute('aria-selected', activa);
    });
    paneles.forEach(p => {
        const activo = p.id === btn.dataset.panel;
        p.classList.toggle('activo', activo);
        p.hidden = !activo;
    });
}));

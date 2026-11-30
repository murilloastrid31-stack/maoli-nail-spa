// Recomendaciones interactivas para formas de uñas con miniaturas visuales
document.addEventListener('DOMContentLoaded', () => {
    const selector = document.getElementById('tipoDedo');
    const resultado = document.getElementById('resultadoForma');
    const formas = document.querySelectorAll('.forma');

    if (!selector || !resultado || !formas.length) return;

    const RECOMENDACIONES = {
        'cortos': {
            formas: ['ovalada', 'almendra'],
            texto: 'Las formas que se afinan hacia la punta alargan visualmente los dedos cortos o anchos.'
        },
        'largos': {
            formas: ['cuadrada', 'cuadrada-suave', 'coffin'],
            texto: 'Los dedos largos lucen bien con casi cualquier forma. Las rectas o coffin equilibran la mano.'
        },
        'lecho-corto': {
            formas: ['ovalada', 'redonda'],
            texto: 'Las puntas redondeadas o ovaladas hacen ver la uña más larga que las cuadradas marcadas.'
        },
        'anchas': {
            formas: ['almendra', 'ovalada'],
            texto: 'Limar los lados hacia adentro en punta suave ayuda a estilizar las uñas anchas.'
        },
        'trabajo': {
            formas: ['redonda', 'cuadrada-suave'],
            texto: 'Las uñas cortas y redondeadas se enganchan menos y resisten mejor el uso diario.'
        },
        'no-se': {
            formas: ['cuadrada-suave', 'ovalada'],
            texto: 'Son las opciones más cómodas para empezar y fáciles de mantener.'
        }
    };

    selector.addEventListener('change', (e) => {
        const valor = e.target.value;
        const rec = RECOMENDACIONES[valor];

        formas.forEach((forma) => {
            const claveForma = forma.dataset.forma;
            const esRecomendada = Boolean(rec && rec.formas.includes(claveForma));
            forma.classList.toggle('recomendada', esRecomendada);
            forma.classList.toggle('atenuada', Boolean(rec && !esRecomendada));
        });

        if (!rec) {
            resultado.hidden = true;
            return;
        }

        const detalles = rec.formas.map((id) => {
            const card = document.querySelector(`.forma[data-forma="${id}"]`);
            const tituloEl = card ? card.querySelector('h3') : null;
            const imgEl = card ? card.querySelector('img') : null;
            return {
                nombre: tituloEl ? tituloEl.textContent.trim() : id,
                src: imgEl ? imgEl.getAttribute('src') : ''
            };
        });

        resultado.replaceChildren();
        const textoP = document.createElement('p');
        const etiqueta = document.createElement('strong');
        etiqueta.textContent = 'Le sugerimos: ';
        const nombres = detalles.map((d) => d.nombre);
        textoP.append(etiqueta, `${nombres.join(', ')}. ${rec.texto}`);
        resultado.appendChild(textoP);

        const tiraFotos = document.createElement('div');
        tiraFotos.className = 'resultado-fotos';
        detalles.forEach((d) => {
            if (!d.src) return;
            const item = document.createElement('div');
            item.className = 'resultado-foto-item';
            const img = document.createElement('img');
            img.src = d.src;
            img.alt = `Ejemplo de forma ${d.nombre}`;
            const span = document.createElement('span');
            span.textContent = d.nombre;
            item.append(img, span);
            tiraFotos.appendChild(item);
        });
        resultado.appendChild(tiraFotos);
        resultado.hidden = false;
    });
});
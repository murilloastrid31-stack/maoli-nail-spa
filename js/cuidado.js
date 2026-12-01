// Guía interactiva de onicopatías, evaluador orientativo de síntomas y hábitos de cuidado
document.addEventListener('DOMContentLoaded', () => {
    const ONICOPATIAS = [
        {
            id: 'onicomicosis',
            nombre: 'Onicomicosis',
            apodo: 'Sospecha de hongos en la uña',
            categoria: 'infeccion',
            imagen: 'imagenes/cuidado/onicomicosis.svg',
            pieImagen: 'Ejemplo visual: tono amarillento o café en el borde con textura engrosada y opaca.',
            resumen: 'Infección progresiva que cambia el color hacia amarillo o café, engrosa la uña y vuelve la punta quebradiza.',
            semaforo: 'rojo',
            semaforoTexto: 'Aplazar esmaltado · Consultar dermatólogo',
            aptoSpa: false,
            senales: [
                'Color amarillento, blanquecino opaco o marrón que avanza desde la punta.',
                'Uña más gruesa, dura o irregular al limar.',
                'Borde que se desmorona en polvito o se despega parcialmente.',
                'Puede acompañarse de olor persistente, sobre todo en los pies.'
            ],
            queHacer: [
                'Consultar con un dermatólogo para confirmar y recibir tratamiento antimicótico.',
                'Mantener las uñas cortas, limpias y completamente secas después de bañarse.',
                'Usar cortaúñas y limas de uso estrictamente personal.',
                'Ventilar el calzado y cambiar medias diariamente.'
            ],
            queEvitar: [
                'Tapar la uña con esmalte semipermanente, gel o acrílico (atrapa humedad).',
                'Compartir alicates, limas o toallas en casa.',
                'Aplicar remedios caseros ácidos o irritantes sin indicación médica.',
                'Caminar descalza en pisos húmedos o duchas compartidas.'
            ],
            chipsIds: ['amarillo', 'gruesa', 'despega', 'olor'],
            palabras: [
                { p: 'amarill', w: 5, label: 'Color amarillento' },
                { p: 'hongo', w: 6, label: 'Sospecha de hongo' },
                { p: 'grues', w: 5, label: 'Uña engrosada' },
                { p: 'engros', w: 5, label: 'Engrosamiento' },
                { p: 'desmoron', w: 5, label: 'Punta que se desmorona' },
                { p: 'polv', w: 4, label: 'Polvo bajo la uña' },
                { p: 'cafe', w: 3, label: 'Tono café o marrón' },
                { p: 'marron', w: 3, label: 'Tono marrón' },
                { p: 'olor', w: 5, label: 'Olor persistente' },
                { p: 'opac', w: 3, label: 'Pérdida de brillo' },
                { p: 'picaz', w: 3, label: 'Picazón' },
                { p: 'pie', w: 2, label: 'En uñas del pie' }
            ]
        },
        {
            id: 'una-verde',
            nombre: 'Síndrome de uña verde',
            apodo: 'Humedad retenida (Pseudomona)',
            categoria: 'infeccion',
            imagen: 'imagenes/cuidado/una-verde.svg',
            pieImagen: 'Ejemplo visual: mancha verdosa plana en el centro o borde tras levantar gel o acrílico.',
            resumen: 'Mancha de tono verde oliva o azulado causada por humedad atrapada debajo de esmaltes levantados o acrílico.',
            semaforo: 'rojo',
            semaforoTexto: 'Retirar producto · Dejar al aire y consultar',
            aptoSpa: false,
            senales: [
                'Mancha plana de color verde claro, oliva o azul verdoso sobre la lámina.',
                'Aparece con frecuencia al retirar acrílico, polygel o semipermanente con filtración.',
                'Generalmente no duele al principio, pero no se quita lavando.',
                'Puede presentarse junto con un leve desprendimiento de la uña.'
            ],
            queHacer: [
                'Mantener la uña completamente sin esmalte y bien seca durante la recuperación.',
                'Consultar con un profesional de salud si la mancha crece o cambia de tono.',
                'Lavar y secar muy bien las manos después de cada contacto con agua.',
                'Esperar a que la mancha salga por completo con el crecimiento natural.'
            ],
            queEvitar: [
                'Volver a sellar encima con base gel, semipermanente o extensiones.',
                'Limar agresivamente la superficie intentando borrar la mancha (adelgaza la uña).',
                'Dejar uñas levantadas o filtradas por varios días sin retirarlas.'
            ],
            chipsIds: ['verde', 'gel', 'despega'],
            palabras: [
                { p: 'verd', w: 8, label: 'Mancha verdosa' },
                { p: 'oliva', w: 6, label: 'Tono verde oliva' },
                { p: 'moh', w: 5, label: 'Aspecto de humedad' },
                { p: 'humed', w: 4, label: 'Humedad atrapada' },
                { p: 'acrilic', w: 3, label: 'Tras acrílico' },
                { p: 'gel', w: 3, label: 'Tras esmalte gel' },
                { p: 'filtr', w: 4, label: 'Filtración bajo el producto' },
                { p: 'pseudomon', w: 8, label: 'Pseudomona' }
            ]
        },
        {
            id: 'onicolisis',
            nombre: 'Onicólisis',
            apodo: 'Desprendimiento de la lámina',
            categoria: 'estructura',
            imagen: 'imagenes/cuidado/onicolisis.svg',
            pieImagen: 'Ejemplo visual: la uña se separa del lecho rosado y deja una zona blanca opaca.',
            resumen: 'Separación gradual de la uña respecto a la piel rosada que está debajo, dejando un espacio blanco o hueco.',
            semaforo: 'ambar',
            semaforoTexto: 'Descanso de extensiones · Mantener corta',
            aptoSpa: false,
            senales: [
                'La parte blanca de la punta baja de forma irregular hacia el centro de la uña.',
                'Sensación de uña levantada o hueca al limpiarla.',
                'Puede ocurrir tras un golpe, palanca con uñas muy largas o alergia a productos.',
                'Se acumula agua o suciedad fácilmente debajo de la zona desprendida.'
            ],
            queHacer: [
                'Cortar o limar la uña bien corta para evitar que haga palanca y se levante más.',
                'Secar suavemente después del lavado para evitar que entren hongos o bacterias.',
                'Hacer pausa de acrílicos y semipermanentes hasta que crezca adherida.',
                'Consultar al dermatólogo si ocurre en varias uñas sin golpe previo.'
            ],
            queEvitar: [
                'Meter palitos, limas o cepillos duros debajo de la zona desprendida.',
                'Aplicar extensiones largas sobre una lámina parcialmente levantada.',
                'Usar la uña para abrir latas, etiquetas o envases.'
            ],
            chipsIds: ['despega', 'golpe', 'gel'],
            palabras: [
                { p: 'despeg', w: 7, label: 'Uña despegada' },
                { p: 'levant', w: 6, label: 'Uña levantada' },
                { p: 'desprend', w: 7, label: 'Desprendimiento' },
                { p: 'huec', w: 5, label: 'Espacio hueco debajo' },
                { p: 'separ', w: 6, label: 'Separación de la piel' },
                { p: 'golp', w: 3, label: 'Golpe o palanca' },
                { p: 'palanc', w: 4, label: 'Palanca en uña larga' }
            ]
        },
        {
            id: 'paroniquia',
            nombre: 'Paroniquia',
            apodo: 'Inflamación alrededor de la uña',
            categoria: 'piel',
            imagen: 'imagenes/cuidado/paroniquia.svg',
            pieImagen: 'Ejemplo visual: enrojecimiento, calor suave e hinchazón en la piel que rodea la uña.',
            resumen: 'Irritación o infección en el pliegue de piel y la cutícula que rodean la uña, frecuentemente tras cortar de más o morder padrastros.',
            semaforo: 'rojo',
            semaforoTexto: 'No manipular cutícula · Valoración médica',
            aptoSpa: false,
            senales: [
                'Piel enrojecida, tibia e hinchada junto al borde lateral o en la cutícula.',
                'Dolor o palpitación al tocar suavemente el dedo.',
                'Puede aparecer un pequeño punto blanquecino o secreción si se infecta.',
                'Frecuente después de arrancar pellejitos o cortar cutícula muy profundo.'
            ],
            queHacer: [
                'Lavar suavemente con agua tibia y jabón neutro y secar sin frotar.',
                'Consultar al médico si hay dolor fuerte, pus o el enrojecimiento aumenta.',
                'Proteger las manos con guantes al usar detergentes o agua frecuente.',
                'Aplazar el manicure hasta que la piel cierre y desinflame por completo.'
            ],
            queEvitar: [
                'Exprimir, pinchar o intentar drenar la inflamación en casa.',
                'Empujar o cortar la cutícula irritada.',
                'Morderse las uñas o halar pellejitos secos.'
            ],
            chipsIds: ['rojo', 'dolor', 'olor'],
            palabras: [
                { p: 'hinch', w: 6, label: 'Hinchazón al borde' },
                { p: 'inflam', w: 6, label: 'Inflamación' },
                { p: 'roj', w: 5, label: 'Piel enrojecida' },
                { p: 'cuticul', w: 5, label: 'Molestia en cutícula' },
                { p: 'pus', w: 7, label: 'Secreción o pus' },
                { p: 'palpit', w: 5, label: 'Dolor pulsante' },
                { p: 'pellej', w: 4, label: 'Tras arrancar pellejito' },
                { p: 'herid', w: 4, label: 'Herida en el borde' },
                { p: 'ardor', w: 4, label: 'Ardor local' }
            ]
        },
        {
            id: 'onicocriptosis',
            nombre: 'Onicocriptosis',
            apodo: 'Uña encarnada',
            categoria: 'piel',
            imagen: 'imagenes/cuidado/onicocriptosis.svg',
            pieImagen: 'Ejemplo visual: la esquina lateral de la uña del pie se clava en la piel generando enrojecimiento.',
            resumen: 'La esquina lateral de la uña (casi siempre del dedo gordo del pie) se incrusta en la piel por corte curvo o calzado estrecho.',
            semaforo: 'rojo',
            semaforoTexto: 'Acudir a podología · No excavar en casa',
            aptoSpa: false,
            senales: [
                'Dolor agudo en una esquina del dedo del pie al caminar o usar zapato cerrado.',
                'Enrojecimiento e inflamación justo donde la uña presiona el pliegue lateral.',
                'Sensibilidad intensa incluso con el roce de la media o sábana.',
                'Puede formar tejido inflamado o secreción si lleva varios días.'
            ],
            queHacer: [
                'Acudir a valoración con podología clínica o médico para liberar la esquina sin lastimar.',
                'Usar calzado ancho o abierto mientras baja la inflamación.',
                'Cuando esté sana, cortar siempre la uña en línea recta sin redondear las esquinas.',
                'Avisar de inmediato a su médico si tiene diabetes o mala circulación.'
            ],
            queEvitar: [
                'Cavar con alicates o tijeras buscando sacar la punta enterrada.',
                'Usar zapatos estrechos o tacones ajustados en la punta.',
                'Realizar pedicure cosmético sobre un dedo inflamado o con herida.'
            ],
            chipsIds: ['clavada', 'dolor', 'rojo'],
            palabras: [
                { p: 'encarn', w: 8, label: 'Uña encarnada' },
                { p: 'clav', w: 7, label: 'Uña clavada en la piel' },
                { p: 'enterr', w: 7, label: 'Uña enterrada' },
                { p: 'esquin', w: 5, label: 'Dolor en la esquina' },
                { p: 'camin', w: 5, label: 'Duele al caminar' },
                { p: 'zapat', w: 5, label: 'Molestia con zapatos' },
                { p: 'dedo gordo', w: 5, label: 'En el dedo gordo del pie' },
                { p: 'pie', w: 3, label: 'En el pie' },
                { p: 'dolor', w: 3, label: 'Dolor al presionar' }
            ]
        },
        {
            id: 'onicosquisis',
            nombre: 'Onicosquisis',
            apodo: 'Uñas quebradizas o en capas',
            categoria: 'estructura',
            imagen: 'imagenes/cuidado/onicosquisis.svg',
            pieImagen: 'Ejemplo visual: puntas resecas que se pelan o abren en láminas delgadas.',
            resumen: 'Descamación horizontal de la punta en capas delgadas causada por resequedad, agua frecuente, químicos o retiro brusco.',
            semaforo: 'verde',
            semaforoTexto: 'Apta para manicure hidratante y parafina',
            aptoSpa: true,
            senales: [
                'La punta de la uña se abre en laminitas finas que se levantan.',
                'Las uñas se parten o doblan con facilidad antes de crecer.',
                'Superficie opaca o reseca tras lavar loza sin guantes o arrancar esmalte.',
                'No presenta dolor, pus ni coloración verde o amarilla gruesa.'
            ],
            queHacer: [
                'Mantenerlas cortas con forma redonda o cuadrada suavizada para evitar enganches.',
                'Aplicar aceite nutritivo en uñas y cutículas cada noche y usar guantes en casa.',
                'Consentir sus manos con un Manicure Spa nutritivo y Baño de Parafina tibia.',
                'Limar suavemente en una sola dirección con lima de grano fino.'
            ],
            queEvitar: [
                'Halar las capitas levantadas porque adelgazan el resto de la lámina.',
                'Lavar platos o usar desinfectantes sin guantes de protección.',
                'Arrancar esmalte semipermanente o usar quitaesmaltes con acetona fuerte a diario.'
            ],
            chipsIds: ['capas', 'gel'],
            palabras: [
                { p: 'capa', w: 7, label: 'Se abre en capas' },
                { p: 'quebrad', w: 6, label: 'Uñas quebradizas' },
                { p: 'part', w: 5, label: 'Se parten fácil' },
                { p: 'pelan', w: 6, label: 'Se pelan en la punta' },
                { p: 'escam', w: 6, label: 'Descamación' },
                { p: 'debil', w: 5, label: 'Uñas débiles' },
                { p: 'delgad', w: 4, label: 'Lámina delgada' },
                { p: 'resec', w: 4, label: 'Resequedad' },
                { p: 'plato', w: 3, label: 'Contacto con agua y jabón' },
                { p: 'blanda', w: 4, label: 'Uñas blandas' }
            ]
        },
        {
            id: 'leuconiquia',
            nombre: 'Leuconiquia puntual',
            apodo: 'Manchitas o rayas blancas',
            categoria: 'color',
            imagen: 'imagenes/cuidado/leuconiquia.svg',
            pieImagen: 'Ejemplo visual: pequeños puntos o líneas blancas dentro de una uña lisa y sana.',
            resumen: 'Pequeños puntos o líneas blancas que aparecen tras golpes leves en la matriz de la uña y van subiendo con el crecimiento.',
            semaforo: 'verde',
            semaforoTexto: 'Apta para manicure normal en salón',
            aptoSpa: true,
            senales: [
                'Puntos blancos pequeños o rayitas horizontales tipo tiza en una o dos uñas.',
                'La uña sigue lisa, firme, sin grosor extraño ni dolor.',
                'Las manchitas se desplazan hacia la punta a medida que la uña crece.',
                'Suelen deberse a golpecitos cotidianos o empuje fuerte de cutícula.'
            ],
            queHacer: [
                'Tener paciencia: desaparecerán solas al crecer y cortar la punta.',
                'Hidratar la cutícula y proteger las uñas de golpes al trabajar con las manos.',
                'Puede realizarse manicure o semipermanente normalmente si la uña está sana.',
                'Consultar al médico solo si todas las uñas se vuelven completamente blancas.'
            ],
            queEvitar: [
                'Raspar o pulir en exceso la superficie intentando quitar el punto blanco.',
                'Empujar la cutícula con herramientas metálicas haciendo demasiada fuerza.'
            ],
            chipsIds: ['blancas', 'golpe'],
            palabras: [
                { p: 'blanc', w: 7, label: 'Manchitas blancas' },
                { p: 'punt', w: 5, label: 'Puntos pequeños' },
                { p: 'rayit', w: 5, label: 'Rayitas blancas' },
                { p: 'golp', w: 5, label: 'Golpe reciente' },
                { p: 'machuc', w: 5, label: 'Machucón leve' },
                { p: 'tiza', w: 4, label: 'Aspecto blanco tiza' },
                { p: 'mancha', w: 2, label: 'Mancha en la lámina' }
            ]
        }
    ];

    const CHIPS_SINTOMAS = [
        { id: 'amarillo', texto: 'Color amarillo o café', pista: 'amarilla cafe' },
        { id: 'verde', texto: 'Mancha verdosa', pista: 'mancha verde' },
        { id: 'blancas', texto: 'Puntos o rayas blancas', pista: 'manchas blancas puntos' },
        { id: 'gruesa', texto: 'Uña gruesa o áspera', pista: 'gruesa engrosada desmorona' },
        { id: 'despega', texto: 'Se despega o levanta', pista: 'despegada levantada hueca' },
        { id: 'capas', texto: 'Se abre en capas / quebradiza', pista: 'capas quebradiza debil parte' },
        { id: 'rojo', texto: 'Borde rojo o hinchado', pista: 'rojo hinchado inflamado cuticula' },
        { id: 'clavada', texto: 'Uña clavada en la piel', pista: 'encarnada clavada esquina pie' },
        { id: 'dolor', texto: 'Dolor al tocar o caminar', pista: 'dolor caminar presionar' },
        { id: 'olor', texto: 'Olor fuerte o secreción', pista: 'olor pus secrecion' },
        { id: 'golpe', texto: 'Golpe reciente', pista: 'golpe reciente' },
        { id: 'gel', texto: 'Tras usar acrílico o gel', pista: 'acrilico gel semipermanente' }
    ];

    const HABITOS = {
        lavado: {
            si: [
                'Use guantes de caucho forrados al lavar platos o usar limpiadores del hogar.',
                'Seque suavemente cada dedo y debajo de la punta después de mojar las manos.',
                'Aplique crema hidratante justo después de secarse para sellar la humedad.'
            ],
            no: [
                'Dejar las manos sumergidas en agua caliente con jabón por mucho tiempo.',
                'Usar sus uñas como herramienta para raspar ollas o abrir envases.'
            ]
        },
        limado: {
            si: [
                'Use lima de grano fino (180 o 240) para uñas naturales.',
                'Lime suavemente hacia un mismo sentido en lugar de hacer serrucho.',
                'En los pies, corte recto y suavice apenas los bordes sin redondear de más.'
            ],
            no: [
                'Limar la uña recién salida de la ducha cuando está blanda por el agua.',
                'Cortar o cavar las esquinas laterales de las uñas de los pies.'
            ]
        },
        noche: {
            si: [
                'Aplique una gota de aceite de jojoba, almendras o vitamina E en cada cutícula.',
                'Haga un masaje circular de 30 segundos para activar la circulación.',
                'Si tiene manos muy secas, complemente con baño de parafina tibia en el spa.'
            ],
            no: [
                'Arrancar pellejitos o cutícula seca con los dedos o dientes.',
                'Dormir con las manos resecas tras usar alcohol en gel todo el día.'
            ]
        },
        retiro: {
            si: [
                'Pida retiro profesional en salón para disolver el gel sin raspar su uña.',
                'Si nota un borde levantado, agende retiro pronto para evitar humedad atrapada.',
                'Aplique base fortalecedora y aceite nutritivo tras retirar extensiones.'
            ],
            no: [
                'Arrancar el esmalte semipermanente o acrílico como si fuera una calcomanía.',
                'Dejar acrílico levantado durante semanas metiendo agua al lavarse.'
            ]
        }
    };

    const chipsActivos = new Set();
    let categoriaAtlas = 'todas';
    let oniActivaId = ONICOPATIAS[0].id;
    let tabFichaActual = 'senales';

    function normalizarTexto(str) {
        return String(str || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }

    // 1. Renderizar chips seleccionables de síntomas
    const contChips = document.getElementById('chips-sintomas');
    const txtSintomas = document.getElementById('texto-sintomas');
    const contResultado = document.getElementById('resultado-evaluador');

    if (contChips) {
        CHIPS_SINTOMAS.forEach((chip) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'chip-sintoma';
            btn.textContent = chip.texto;
            btn.setAttribute('aria-pressed', 'false');
            btn.addEventListener('click', () => {
                if (chipsActivos.has(chip.id)) {
                    chipsActivos.delete(chip.id);
                    btn.classList.remove('activo');
                    btn.setAttribute('aria-pressed', 'false');
                } else {
                    chipsActivos.add(chip.id);
                    btn.classList.add('activo');
                    btn.setAttribute('aria-pressed', 'true');
                }
            });
            contChips.appendChild(btn);
        });
    }

    // Botones de ejemplo rápido (limpian chips previos para dar un resultado limpio)
    document.querySelectorAll('.btn-ejemplo').forEach((btn) => {
        btn.addEventListener('click', () => {
            chipsActivos.clear();
            if (contChips) {
                contChips.querySelectorAll('.chip-sintoma').forEach((b) => {
                    b.classList.remove('activo');
                    b.setAttribute('aria-pressed', 'false');
                });
            }
            if (txtSintomas) txtSintomas.value = btn.dataset.texto || '';
            analizarSintomas();
        });
    });

    function analizarSintomas() {
        const textoLibre = txtSintomas ? txtSintomas.value.trim() : '';
        if (!textoLibre && chipsActivos.size === 0) {
            if (contResultado) {
                contResultado.innerHTML = `
                    <div class="resultado-vacio">
                        <strong>Cuéntenos qué nota primero</strong>
                        <p>Toque al menos una señal de la lista o escriba brevemente cómo se ve o siente su uña para buscar similitudes.</p>
                    </div>
                `;
            }
            return;
        }

        const normLibre = normalizarTexto(textoLibre);

        const resultados = ONICOPATIAS.map((oni) => {
            let puntaje = 0;
            const coincidencias = [];

            // Coincidencias por chips tocados
            chipsActivos.forEach((chipId) => {
                if (oni.chipsIds.includes(chipId)) {
                    puntaje += 7;
                    const cObj = CHIPS_SINTOMAS.find((c) => c.id === chipId);
                    if (cObj) coincidencias.push(cObj.texto);
                }
            });

            // Coincidencias por palabras en el texto libre
            if (normLibre) {
                oni.palabras.forEach((regla) => {
                    if (normLibre.includes(regla.p)) {
                        puntaje += regla.w;
                        if (!coincidencias.includes(regla.label)) {
                            coincidencias.push(regla.label);
                        }
                    }
                });
            }

            return { oni, puntaje, coincidencias };
        })
            .filter((r) => r.puntaje > 0)
            .sort((a, b) => b.puntaje - a.puntaje);

        if (!contResultado) return;

        if (!resultados.length) {
            const msgWa = encodeURIComponent(`Hola Maoli Nail Spa, quisiera consultar sobre el estado de mis uñas: ${textoLibre}`);
            contResultado.innerHTML = `
                <div class="resultado-vacio">
                    <strong>No encontramos una coincidencia exacta</strong>
                    <p>Su descripción es muy general o combina síntomas poco específicos. Pruebe marcar alguna señal arriba (como color, textura o dolor) o consúltenos directamente.</p>
                    <div class="match-acciones">
                        <a class="boton rosa-claro" href="https://wa.me/573142543018?text=${msgWa}" target="_blank" rel="noopener noreferrer">Consultar por WhatsApp →</a>
                    </div>
                </div>
            `;
            return;
        }

        const top = resultados[0];
        const maxRef = Math.max(14, top.puntaje);
        const porcentaje = Math.min(95, Math.max(42, Math.round((top.puntaje / maxRef) * 86) + (top.coincidencias.length >= 2 ? 8 : 0)));
        const nivel = porcentaje >= 75 ? 'alta' : 'media';
        const nivelTexto = porcentaje >= 75 ? `Similitud alta · ${porcentaje}%` : `Similitud orientativa · ${porcentaje}%`;

        const textoResumenWa = encodeURIComponent(
            `Hola Maoli Nail Spa, usé el evaluador de cuidado en la web. Señales: ${top.coincidencias.join(', ')}. Similitud orientativa: ${top.oni.nombre}. Quisiera orientación antes de agendar.`
        );

        const otrosHtml = resultados.slice(1, 3).map((r) => {
            const pct = Math.min(82, Math.max(28, Math.round((r.puntaje / top.puntaje) * porcentaje * 0.85)));
            return `
                <button type="button" class="otro-match-btn" data-ver-oni="${r.oni.id}">
                    <span>${r.oni.nombre} (${r.oni.apodo})</span>
                    <strong>${pct}% →</strong>
                </button>
            `;
        }).join('');

        contResultado.innerHTML = `
            <div class="match-principal">
                <div class="match-top">
                    <img src="${top.oni.imagen}" alt="Ejemplo visual de ${top.oni.nombre}">
                    <div>
                        <span class="match-etiqueta ${nivel}">${nivelTexto}</span>
                        <h3>${top.oni.nombre}</h3>
                        <p class="match-sub">${top.oni.apodo}</p>
                    </div>
                </div>

                <div class="barra-similitud" aria-hidden="true">
                    <div class="barra-similitud-fill" style="width:${porcentaje}%"></div>
                </div>

                <div class="coincidencias-lista">
                    ${top.coincidencias.slice(0, 5).map((c) => `<span class="coincidencia-tag">Coincide: ${c}</span>`).join('')}
                </div>

                <p style="font-size:0.92rem;color:#f3e5e2;">${top.oni.resumen}</p>

                <div class="semaforo-pill ${top.oni.semaforo}">${top.oni.semaforoTexto}</div>

                <div class="match-acciones">
                    <button type="button" class="boton rosa-claro" data-ver-oni="${top.oni.id}">Ver guía completa ↓</button>
                    ${top.oni.aptoSpa
                        ? `<a class="boton" href="reservar.html?servicio=Manicure+Spa">Agendar cuidado hidratante →</a>`
                        : `<a class="boton" href="https://wa.me/573142543018?text=${textoResumenWa}" target="_blank" rel="noopener noreferrer">Consultar por WhatsApp →</a>`
                    }
                </div>

                ${otrosHtml ? `<div class="otros-matches"><small>Otras posibilidades con menor similitud</small>${otrosHtml}</div>` : ''}
            </div>
        `;

        // Sincronizar ficha del atlas con la coincidencia principal
        oniActivaId = top.oni.id;
        renderizarFichaDetalle();
        resaltarTarjetaActiva();

        contResultado.querySelectorAll('[data-ver-oni]').forEach((btn) => {
            btn.addEventListener('click', () => {
                oniActivaId = btn.dataset.verOni;
                categoriaAtlas = 'todas';
                actualizarFiltrosAtlasUI();
                renderizarGridAtlas();
                renderizarFichaDetalle();
                const ficha = document.getElementById('ficha-detalle-oni');
                if (ficha) ficha.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
        });
    }

    const btnAnalizar = document.getElementById('btn-analizar-sintomas');
    const btnLimpiar = document.getElementById('btn-limpiar-sintomas');
    if (btnAnalizar) btnAnalizar.addEventListener('click', analizarSintomas);
    if (btnLimpiar) {
        btnLimpiar.addEventListener('click', () => {
            chipsActivos.clear();
            if (contChips) {
                contChips.querySelectorAll('.chip-sintoma').forEach((b) => {
                    b.classList.remove('activo');
                    b.setAttribute('aria-pressed', 'false');
                });
            }
            if (txtSintomas) txtSintomas.value = '';
            if (contResultado) {
                contResultado.innerHTML = `
                    <div class="resultado-vacio">
                        <strong>Aquí verá el resultado orientativo</strong>
                        <p>Marque uno o varios signos o escriba su molestia y toque <em>Analizar similitud</em>. Le mostraremos la ilustración más parecida, qué hacer y si conviene aplazar el esmaltado.</p>
                    </div>
                `;
            }
        });
    }

    // 2. Atlas interactivo de onicopatías
    const contFicha = document.getElementById('ficha-detalle-oni');
    const contGrid = document.getElementById('grid-onicopatias');

    function renderizarFichaDetalle() {
        if (!contFicha) return;
        const oni = ONICOPATIAS.find((o) => o.id === oniActivaId) || ONICOPATIAS[0];
        const listaActual = tabFichaActual === 'hacer'
            ? oni.queHacer
            : (tabFichaActual === 'evitar' ? oni.queEvitar : oni.senales);

        contFicha.innerHTML = `
            <div class="ficha-visual">
                <img src="${oni.imagen}" alt="Ilustración de ejemplo de ${oni.nombre}">
                <p class="ficha-pie-img">${oni.pieImagen}</p>
            </div>
            <div class="ficha-info">
                <div class="ficha-titulo-fila">
                    <div>
                        <span class="kicker" style="margin-bottom:4px;">${oni.apodo}</span>
                        <h3>${oni.nombre}</h3>
                    </div>
                    <span class="semaforo-claro ${oni.semaforo}">${oni.semaforoTexto}</span>
                </div>
                <p class="ficha-sub">${oni.resumen}</p>
                <div class="ficha-tabs" role="tablist" aria-label="Detalle de ${oni.nombre}">
                    <button type="button" class="ficha-tab${tabFichaActual === 'senales' ? ' activo' : ''}" data-tab="senales">Señales visuales</button>
                    <button type="button" class="ficha-tab${tabFichaActual === 'hacer' ? ' activo' : ''}" data-tab="hacer">Qué hacer</button>
                    <button type="button" class="ficha-tab${tabFichaActual === 'evitar' ? ' activo' : ''}" data-tab="evitar">Qué evitar</button>
                </div>
                <ul class="ficha-lista">
                    ${listaActual.map((item) => `<li>${item}</li>`).join('')}
                </ul>
            </div>
        `;

        contFicha.querySelectorAll('.ficha-tab').forEach((btn) => {
            btn.addEventListener('click', () => {
                tabFichaActual = btn.dataset.tab;
                renderizarFichaDetalle();
            });
        });
    }

    function resaltarTarjetaActiva() {
        if (!contGrid) return;
        contGrid.querySelectorAll('.card-oni').forEach((card) => {
            card.classList.toggle('activa', card.dataset.id === oniActivaId);
        });
    }

    function renderizarGridAtlas() {
        if (!contGrid) return;
        const visibles = categoriaAtlas === 'todas'
            ? ONICOPATIAS
            : ONICOPATIAS.filter((o) => o.categoria === categoriaAtlas);

        contGrid.innerHTML = '';
        visibles.forEach((oni) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `card-oni${oni.id === oniActivaId ? ' activa' : ''}`;
            btn.dataset.id = oni.id;
            btn.innerHTML = `
                <div class="card-oni-media">
                    <img src="${oni.imagen}" alt="Ejemplo visual de ${oni.nombre}" loading="lazy">
                </div>
                <div class="card-oni-body">
                    <span class="semaforo-claro ${oni.semaforo}">${oni.semaforoTexto}</span>
                    <h3>${oni.nombre}</h3>
                    <p>${oni.resumen}</p>
                    <span class="card-oni-ver">Ver señales y cuidados →</span>
                </div>
            `;
            btn.addEventListener('click', () => {
                oniActivaId = oni.id;
                tabFichaActual = 'senales';
                renderizarFichaDetalle();
                resaltarTarjetaActiva();
                if (contFicha) contFicha.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            });
            contGrid.appendChild(btn);
        });
    }

    function actualizarFiltrosAtlasUI() {
        document.querySelectorAll('.filtro-atlas').forEach((b) => {
            const activo = b.dataset.cat === categoriaAtlas;
            b.classList.toggle('activo', activo);
            b.setAttribute('aria-selected', activo ? 'true' : 'false');
        });
    }

    document.querySelectorAll('.filtro-atlas').forEach((btn) => {
        btn.addEventListener('click', () => {
            categoriaAtlas = btn.dataset.cat;
            actualizarFiltrosAtlasUI();
            const visibles = categoriaAtlas === 'todas'
                ? ONICOPATIAS
                : ONICOPATIAS.filter((o) => o.categoria === categoriaAtlas);
            if (visibles.length && !visibles.some((v) => v.id === oniActivaId)) {
                oniActivaId = visibles[0].id;
            }
            const actualizarAtlas = () => {
                renderizarGridAtlas();
                renderizarFichaDetalle();
            };
            if (window.MaoliAnimaciones && contGrid) {
                window.MaoliAnimaciones.transicionSeccion(contGrid, actualizarAtlas, {
                    columnas: 3,
                    tarjetas: 3,
                    duracion: 160
                });
            } else {
                actualizarAtlas();
            }
        });
    });

    renderizarFichaDetalle();
    renderizarGridAtlas();

    // 3. Checklist interactivo pre-cita
    const contCheck = document.getElementById('checklist-precita');
    const fillCheck = document.getElementById('progreso-check-fill');
    const txtCheck = document.getElementById('progreso-check-texto');
    const estadoCheck = document.getElementById('estado-precita');

    function actualizarChecklist() {
        if (!contCheck) return;
        const inputs = Array.from(contCheck.querySelectorAll('input[type="checkbox"]'));
        const marcados = inputs.filter((i) => i.checked).length;
        const pct = Math.round((marcados / inputs.length) * 100);
        if (fillCheck) fillCheck.style.width = `${pct}%`;
        if (txtCheck) txtCheck.textContent = `${marcados} de ${inputs.length} verificados`;

        if (!estadoCheck) return;
        if (marcados === inputs.length) {
            estadoCheck.classList.add('listo');
            estadoCheck.innerHTML = 'Sus uñas están en condiciones óptimas para recibir su servicio en Maoli. <a href="reservar.html" style="text-decoration:underline;font-weight:800;">Agendar mi cita →</a>';
        } else if (marcados === 0) {
            estadoCheck.classList.remove('listo');
            estadoCheck.textContent = 'Marque las casillas que se cumplen hoy para recibir nuestra recomendación previa.';
        } else {
            estadoCheck.classList.remove('listo');
            estadoCheck.textContent = 'Si alguna casilla no se cumple (dolor, mancha verde o inflamación), use el evaluador de arriba o consúltenos antes de agendar.';
        }
    }

    if (contCheck) {
        contCheck.addEventListener('change', actualizarChecklist);
    }

    // 4. Guía interactiva de hábitos por momento
    const panelHabito = document.getElementById('panel-habito');
    function renderizarHabito(clave) {
        if (!panelHabito || !HABITOS[clave]) return;
        const h = HABITOS[clave];
        panelHabito.innerHTML = `
            <div class="habito-bloque si">
                <h3>Sí fortalece sus uñas</h3>
                <ul>${h.si.map((i) => `<li>${i}</li>`).join('')}</ul>
            </div>
            <div class="habito-bloque no">
                <h3>Mejor evitar</h3>
                <ul>${h.no.map((i) => `<li>${i}</li>`).join('')}</ul>
            </div>
        `;
    }

    document.querySelectorAll('.tab-habito').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-habito').forEach((b) => {
                b.classList.remove('activo');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('activo');
            btn.setAttribute('aria-selected', 'true');
            if (window.MaoliAnimaciones && panelHabito) {
                window.MaoliAnimaciones.transicionSeccion(panelHabito, () => renderizarHabito(btn.dataset.habito), {
                    columnas: 2,
                    tarjetas: 2,
                    duracion: 150
                });
            } else {
                renderizarHabito(btn.dataset.habito);
            }
        });
    });
    renderizarHabito('lavado');

    // 5. Filtro rápido de preguntas frecuentes
    const inputFaq = document.getElementById('filtro-faq');
    const listaFaq = document.getElementById('lista-faq');
    if (inputFaq && listaFaq) {
        inputFaq.addEventListener('input', () => {
            const q = normalizarTexto(inputFaq.value.trim());
            listaFaq.querySelectorAll('details').forEach((item) => {
                const texto = normalizarTexto(item.textContent + ' ' + (item.dataset.tags || ''));
                item.hidden = Boolean(q && !texto.includes(q));
            });
        });
    }
});

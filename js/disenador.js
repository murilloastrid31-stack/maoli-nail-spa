// Estudio Interactivo de Uñas — Mano realista en Canvas 2D + Asesoría Maoli (exclusivo clientas registradas)
document.addEventListener('DOMContentLoaded', () => {
    const gate = document.getElementById('gate-disenador');
    const estudio = document.getElementById('estudio-activo');
    const gateForm = document.getElementById('gate-form');
    const gateTel = document.getElementById('gate-telefono');
    const gateNombreWrap = document.getElementById('gate-nombre-wrap');
    const gateNombre = document.getElementById('gate-nombre');
    const gateAlerta = document.getElementById('gate-alerta');
    const saludoClienta = document.getElementById('saludo-disenador');

    const canvas = document.getElementById('canvas-mano');
    const ctx = canvas ? canvas.getContext('2d') : null;

    const STORAGE_DISENOS = 'maoli_disenos_guardados';

    // Estado completo de la mano y las 5 uñas
    const PIELES = [
        { id: 'porcelana', nombre: 'Porcelana', base: '#f5d7c6', sombra: '#ddb099', brillo: '#ffece0' },
        { id: 'triguena', nombre: 'Trigueña clara', base: '#e5b899', sombra: '#c68e6b', brillo: '#f7d6be' },
        { id: 'canela', nombre: 'Canela', base: '#c98e68', sombra: '#9e6543', brillo: '#e0ab89' },
        { id: 'morena', nombre: 'Morena cálida', base: '#a16645', sombra: '#744228', brillo: '#be8360' },
        { id: 'oscura', nombre: 'Oscura', base: '#6e4029', sombra: '#4a2615', brillo: '#8b573d' }
    ];

    const TONOS = [
        { nombre: 'Blushing Bride', hex: '#fadde1' },
        { nombre: 'Dusty Rose', hex: '#ba8b8c' },
        { nombre: 'Mocha Mousse', hex: '#a47864' },
        { nombre: 'Chocolate Fondant', hex: '#4a2f27' },
        { nombre: 'Blanco lechoso', hex: '#f4eff1' },
        { nombre: 'Nude rosado', hex: '#e9c3c8' },
        { nombre: 'Palo de rosa', hex: '#d5949e' },
        { nombre: 'Pétalo suave', hex: '#f0a6be' },
        { nombre: 'Fucsia vivo', hex: '#d83a76' },
        { nombre: 'Rojo cereza', hex: '#b3163f' },
        { nombre: 'Borgoña vino', hex: '#6c1630' },
        { nombre: 'Crema mantequilla', hex: '#f6e8c8' },
        { nombre: 'Amarillo pastel', hex: '#f4df8d' },
        { nombre: 'Lila suave', hex: '#cbb6e6' },
        { nombre: 'Azul cielo', hex: '#98c7ea' },
        { nombre: 'Verde salvia', hex: '#9bb59e' },
        { nombre: 'Blanco perla', hex: '#fbf8f9' },
        { nombre: 'Negro brillante', hex: '#231c21' }
    ];

    const NOMBRES_DEDOS = ['Pulgar', 'Índice', 'Medio', 'Anular', 'Meñique'];

    // Geometría anatómica unificada de la mano femenina en coordenadas 760 x 860
    const DEDOS_GEO = [
        { bx: 230, by: 612, tx: 136, ty: 468, wBase: 70, wTip: 52 }, // Pulgar
        { bx: 288, by: 462, tx: 256, ty: 240, wBase: 58, wTip: 45 }, // Índice
        { bx: 374, by: 444, tx: 374, ty: 204, wBase: 60, wTip: 47 }, // Medio
        { bx: 460, by: 458, tx: 486, ty: 234, wBase: 57, wTip: 44 }, // Anular
        { bx: 534, by: 496, tx: 588, ty: 320, wBase: 50, wTip: 39 }  // Meñique
    ].map((d) => {
        const dx = d.tx - d.bx;
        const dy = d.ty - d.by;
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;
        const nx = -uy;
        const ny = ux;
        const ang = Math.atan2(dx, -dy);
        const rBase = d.wBase / 2;
        const rTip = d.wTip / 2;
        return {
            ...d,
            len, ux, uy, nx, ny, ang, rBase, rTip,
            L0: { x: d.bx - nx * rBase, y: d.by - ny * rBase },
            L1: { x: d.tx - nx * rTip,  y: d.ty - ny * rTip  },
            R1: { x: d.tx + nx * rTip,  y: d.ty + ny * rTip  },
            R0: { x: d.bx + nx * rBase, y: d.by + ny * rBase },
            arcStart: Math.atan2(-ny, -nx),
            arcEnd: Math.atan2(ny, nx)
        };
    });

    function crearUnaPorDefecto() {
        return {
            color: '#fadde1',
            efecto: 'brillo',
            patron: 'francesa',
            colorPunta: '#ffffff',
            decoracion: 'ninguna',
            trazos: [] // [{ color, grosor, puntos: [{x, y}] }] en coordenadas locales de la uña (-1..1)
        };
    }

    const estado = {
        piel: PIELES[1],
        forma: 'almendrada', // redonda, cuadrada-suave, cuadrada, ovalada, almendrada, coffin
        largo: 'media',      // corta, media, larga
        aplicarATodas: true,
        dedoActivo: 3,       // Anular por defecto para detalles
        modoPincel: false,
        colorPincel: '#8f4e56',
        grosorPincel: 4,
        unas: Array.from({ length: 5 }, crearUnaPorDefecto)
    };

    // Cargar fondo de estudio (mármol rosado y flores) para dibujarlo en el lienzo
    const fondoImg = new Image();
    let fondoCargado = false;
    fondoImg.onload = () => {
        fondoCargado = true;
        dibujarMano();
    };
    fondoImg.src = 'imagenes/fondo-estudio.jpg';

    function obtenerClientaRegistrada() {
        try {
            const raw = localStorage.getItem('maoli_clienta') || localStorage.getItem('lumina_clienta');
            const parsed = raw ? JSON.parse(raw) : null;
            return (parsed && parsed.nombre) ? parsed : null;
        } catch {
            return null;
        }
    }

    function activarEstudioPara(clienta) {
        if (gate) gate.hidden = true;
        if (estudio) estudio.hidden = false;
        if (saludoClienta) {
            saludoClienta.textContent = clienta.nombre;
        }
        dibujarMano();
        actualizarAsesoria();
        renderizarGuardados();
    }

    function verificarAcceso() {
        const clienta = obtenerClientaRegistrada();
        if (clienta) {
            activarEstudioPara(clienta);
        } else {
            if (gate) gate.hidden = false;
            if (estudio) estudio.hidden = true;
        }
    }

    if (gateForm) {
        gateForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (gateAlerta) gateAlerta.hidden = true;
            const tel = gateTel ? gateTel.value.trim() : '';
            const nom = gateNombre ? gateNombre.value.trim() : '';

            if (!tel) {
                if (gateAlerta) {
                    gateAlerta.textContent = 'Escriba su número de celular o WhatsApp para ingresar.';
                    gateAlerta.hidden = false;
                }
                return;
            }

            const tarjeta = window.MaoliFidelidad
                ? window.MaoliFidelidad.buscarTarjetaPorClienta({ telefono: tel, nombre: nom })
                : null;

            if (tarjeta) {
                const perfil = {
                    nombre: tarjeta.nombre,
                    telefono: tarjeta.telefono,
                    email: tarjeta.email || '',
                    servicio: tarjeta.servicioFavorito || ''
                };
                localStorage.setItem('maoli_clienta', JSON.stringify(perfil));
                if (typeof actualizarBotonNavegacion === 'function') actualizarBotonNavegacion();
                activarEstudioPara(perfil);
            } else if (nom) {
                const nuevo = { nombre: nom, telefono: tel, email: '', servicio: '' };
                localStorage.setItem('maoli_clienta', JSON.stringify(nuevo));
                if (window.MaoliFidelidad) window.MaoliFidelidad.obtenerOCrearTarjeta(nuevo);
                if (typeof actualizarBotonNavegacion === 'function') actualizarBotonNavegacion();
                activarEstudioPara(nuevo);
            } else {
                if (gateNombreWrap) gateNombreWrap.hidden = false;
                if (gateNombre) gateNombre.focus();
                if (gateAlerta) {
                    gateAlerta.textContent = 'Es su primera vez aquí. Escriba su nombre para registrarse y abrir el estudio.';
                    gateAlerta.hidden = false;
                }
            }
        });
    }

    // Medidas dinámicas de la uña anclada en la cutícula del dedo
    function obtenerDimensionesUna(geo) {
        const factorLargo = estado.largo === 'corta' ? 1.24 : (estado.largo === 'larga' ? 2.02 : 1.62);
        const w = geo.wTip * 0.80;
        const h = geo.wTip * factorLargo;
        const baseY = geo.rTip * 0.96; // Cutícula fija dentro de la yema
        const topY = baseY - h;
        const midY = (baseY + topY) * 0.5;
        return { w, h, baseY, topY, midY };
    }

    function trazarContornoUna(c, dim, forma) {
        const { w, h, baseY, topY } = dim;
        const hw = w / 2;
        const sideY = baseY - h * 0.44; // Laterales paralelos que salen del lecho ungueal

        c.beginPath();
        c.moveTo(-hw * 0.88, baseY - 4);

        // Curva orgánica en cutícula (en U suave)
        c.bezierCurveTo(-hw * 0.55, baseY + hw * 0.58, hw * 0.55, baseY + hw * 0.58, hw * 0.88, baseY - 4);

        if (forma === 'redonda') {
            c.bezierCurveTo(hw * 1.02, sideY + 12, hw * 1.02, topY + hw * 0.95, hw * 0.82, topY + hw * 0.45);
            c.quadraticCurveTo(0, topY - hw * 0.24, -hw * 0.82, topY + hw * 0.45);
            c.bezierCurveTo(-hw * 1.02, topY + hw * 0.95, -hw * 1.02, sideY + 12, -hw * 0.88, baseY - 4);
        } else if (forma === 'cuadrada') {
            c.bezierCurveTo(hw * 0.98, sideY, hw * 0.98, topY + 14, hw * 0.94, topY + 5);
            c.quadraticCurveTo(hw * 0.94, topY, hw * 0.78, topY);
            c.lineTo(-hw * 0.78, topY);
            c.quadraticCurveTo(-hw * 0.94, topY, -hw * 0.94, topY + 5);
            c.bezierCurveTo(-hw * 0.98, topY + 14, -hw * 0.98, sideY, -hw * 0.88, baseY - 4);
        } else if (forma === 'cuadrada-suave') {
            c.bezierCurveTo(hw * 0.98, sideY, hw * 0.98, topY + 18, hw * 0.90, topY + 12);
            c.quadraticCurveTo(hw * 0.88, topY, hw * 0.52, topY);
            c.lineTo(-hw * 0.52, topY);
            c.quadraticCurveTo(-hw * 0.88, topY, -hw * 0.90, topY + 12);
            c.bezierCurveTo(-hw * 0.98, topY + 18, -hw * 0.98, sideY, -hw * 0.88, baseY - 4);
        } else if (forma === 'ovalada') {
            c.bezierCurveTo(hw * 1.02, sideY, hw * 0.96, topY + h * 0.28, 0, topY);
            c.bezierCurveTo(-hw * 0.96, topY + h * 0.28, -hw * 1.02, sideY, -hw * 0.88, baseY - 4);
        } else if (forma === 'coffin') {
            c.bezierCurveTo(hw * 0.98, sideY + 6, hw * 0.78, topY + h * 0.28, hw * 0.56, topY + 5);
            c.quadraticCurveTo(hw * 0.54, topY, hw * 0.42, topY);
            c.lineTo(-hw * 0.42, topY);
            c.quadraticCurveTo(-hw * 0.54, topY, -hw * 0.56, topY + 5);
            c.bezierCurveTo(-hw * 0.78, topY + h * 0.28, -hw * 0.98, sideY + 6, -hw * 0.88, baseY - 4);
        } else {
            // Almendrada estilizada (laterales naturales + punta suave, nunca filosa)
            c.bezierCurveTo(hw * 1.02, sideY + 6, hw * 0.82, topY + h * 0.26, hw * 0.28, topY + 5);
            c.quadraticCurveTo(0, topY - 2, -hw * 0.28, topY + 5);
            c.bezierCurveTo(-hw * 0.82, topY + h * 0.26, -hw * 1.02, sideY + 6, -hw * 0.88, baseY - 4);
        }
        c.closePath();
    }

    function dibujarDecoracion(c, tipo, dim) {
        const { w, h, baseY, topY } = dim;
        const yFrac = (t) => baseY + (topY - baseY) * t;
        const yCentro = yFrac(0.48);

        if (tipo === 'flor-blanca' || tipo === 'flor-3d' || tipo === 'flor-fucsia-3d' || tipo === 'flor-cristal') {
            const esCristal = tipo === 'flor-cristal';
            const esFucsia = tipo === 'flor-fucsia-3d';
            const esRosa3D = tipo === 'flor-3d';
            const petaloColor = esCristal
                ? 'rgba(255, 240, 248, 0.72)'
                : (esFucsia ? '#e64980' : (esRosa3D ? '#f7b2ca' : '#ffffff'));
            const bordePetalo = esCristal
                ? 'rgba(232, 186, 206, 0.9)'
                : (esFucsia ? '#a82254' : (esRosa3D ? '#c96588' : '#e4cfd5'));
            const r = w * (esRosa3D || esFucsia ? 0.22 : 0.20);
            c.save();
            c.translate(0, yCentro);
            c.shadowColor = 'rgba(74, 47, 39, 0.24)';
            c.shadowBlur = esRosa3D || esFucsia ? 4 : 2.5;
            c.shadowOffsetY = 1.6;
            for (let i = 0; i < 5; i++) {
                const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
                c.save();
                c.rotate(a);
                c.beginPath();
                c.ellipse(0, -r * 0.92, r * 0.56, r * 0.88, 0, 0, Math.PI * 2);
                if (esCristal) {
                    const gCr = c.createLinearGradient(-r * 0.4, -r * 1.5, r * 0.4, 0);
                    gCr.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
                    gCr.addColorStop(0.5, 'rgba(247, 196, 214, 0.65)');
                    gCr.addColorStop(1, 'rgba(246, 224, 168, 0.75)');
                    c.fillStyle = gCr;
                } else {
                    c.fillStyle = petaloColor;
                }
                c.fill();
                c.strokeStyle = bordePetalo;
                c.lineWidth = 1;
                c.stroke();
                if (esRosa3D || esFucsia) {
                    c.beginPath();
                    c.ellipse(0, -r * 0.72, r * 0.26, r * 0.48, 0, 0, Math.PI * 2);
                    c.fillStyle = 'rgba(255, 255, 255, 0.34)';
                    c.fill();
                }
                c.restore();
            }
            c.shadowColor = 'transparent';
            c.beginPath();
            c.arc(0, 0, r * 0.36, 0, Math.PI * 2);
            c.fillStyle = esFucsia ? '#fff6e0' : '#e6b85c';
            c.fill();
            // Balines dorados delicados alrededor de la flor 3D (inspirado en trabajo-16 / trabajo-27)
            if (esRosa3D || esFucsia) {
                [[-r * 1.3, -r * 1.3], [r * 1.4, -r * 1.1], [r * 1.2, r * 1.3]].forEach(([bx, by]) => {
                    c.beginPath();
                    c.arc(bx, by, 2.2, 0, Math.PI * 2);
                    c.fillStyle = '#e5b856';
                    c.fill();
                });
            }
            c.restore();
        } else if (tipo === 'gatita') {
            // Inspirado en trabajo-13.jpeg: carita de gatita blanca asomándose en la punta con moño rosa
            c.save();
            const yCara = yFrac(0.84);
            const rx = w * 0.38;
            const ry = w * 0.28;
            // Orejas
            c.fillStyle = '#ffffff';
            c.strokeStyle = '#331f19';
            c.lineWidth = 1.2;
            c.beginPath();
            c.moveTo(-rx * 0.85, yCara);
            c.lineTo(-rx * 0.72, yCara - ry * 1.15);
            c.lineTo(-rx * 0.22, yCara - ry * 0.75);
            c.closePath();
            c.fill();
            c.stroke();
            c.beginPath();
            c.moveTo(rx * 0.85, yCara);
            c.lineTo(rx * 0.72, yCara - ry * 1.15);
            c.lineTo(rx * 0.22, yCara - ry * 0.75);
            c.closePath();
            c.fill();
            c.stroke();
            // Cara ovalada
            c.beginPath();
            c.ellipse(0, yCara, rx, ry, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            // Ojos y nariz
            c.fillStyle = '#231614';
            c.beginPath();
            c.arc(-rx * 0.42, yCara + 1, 2.1, 0, Math.PI * 2);
            c.arc(rx * 0.42, yCara + 1, 2.1, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#f2c14e';
            c.beginPath();
            c.ellipse(0, yCara + 3.5, 2.6, 1.8, 0, 0, Math.PI * 2);
            c.fill();
            // Moño rosa 3D en oreja izquierda
            c.save();
            c.translate(-rx * 0.52, yCara - ry * 0.75);
            c.rotate(-0.3);
            c.fillStyle = '#f48fb1';
            c.strokeStyle = '#c2527a';
            c.lineWidth = 0.9;
            c.beginPath();
            c.ellipse(-4.5, 0, 4.2, 3.0, 0, 0, Math.PI * 2);
            c.ellipse(4.5, 0, 4.2, 3.0, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.beginPath();
            c.arc(0, 0, 2.2, 0, Math.PI * 2);
            c.fillStyle = '#f8b8ce';
            c.fill();
            c.restore();
            c.restore();
        } else if (tipo === 'corazon') {
            // Trío delicado de corazones (inspirado en trabajo-03.jpeg)
            const dibujarMiniCorazon = (cx, cy, s, col) => {
                c.save();
                c.translate(cx, cy);
                c.beginPath();
                c.moveTo(0, s * 0.72);
                c.bezierCurveTo(-s * 1.3, -s * 0.18, -s * 0.6, -s * 1.18, 0, -s * 0.34);
                c.bezierCurveTo(s * 0.6, -s * 1.18, s * 1.3, -s * 0.18, 0, s * 0.72);
                c.fillStyle = col;
                c.fill();
                c.restore();
            };
            dibujarMiniCorazon(0, yFrac(0.50), w * 0.20, '#b53f59');
            dibujarMiniCorazon(-w * 0.16, yFrac(0.32), w * 0.11, '#e07a94');
            dibujarMiniCorazon(w * 0.15, yFrac(0.66), w * 0.11, '#e07a94');
        } else if (tipo === 'hojilla-oro') {
            c.save();
            c.fillStyle = '#e2b659';
            const trozos = [
                [-w * 0.20, yFrac(0.70), 6, 4, 0.4],
                [w * 0.14, yFrac(0.60), 7, 4, -0.5],
                [-w * 0.08, yFrac(0.45), 5.5, 5, 0.2],
                [w * 0.16, yFrac(0.32), 6.5, 3.8, 0.8],
                [-w * 0.15, yFrac(0.24), 5, 4.5, -0.3]
            ];
            trozos.forEach(([tx, ty, tw, th, rot]) => {
                c.save();
                c.translate(tx, ty);
                c.rotate(rot);
                c.fillRect(-tw / 2, -th / 2, tw, th);
                c.restore();
            });
            c.restore();
        } else if (tipo === 'pedreria') {
            // Corona de cristales y balines en la cutícula (inspirado en trabajo-22 y trabajo-31)
            c.save();
            const yBase = yFrac(0.14);
            [-11, -5.8, 0, 5.8, 11].forEach((dx, idx) => {
                const rad = idx === 2 ? 3.8 : (idx === 1 || idx === 3 ? 2.6 : 1.9);
                const py = yBase - Math.abs(dx) * 0.22;
                c.beginPath();
                c.arc(dx, py, rad, 0, Math.PI * 2);
                const g = c.createRadialGradient(dx - 0.8, py - 1.2, 0.4, dx, py, rad);
                g.addColorStop(0, '#ffffff');
                g.addColorStop(0.55, '#f6e7ee');
                g.addColorStop(1, '#a4838a');
                c.fillStyle = g;
                c.fill();
                c.strokeStyle = 'rgba(225, 184, 92, 0.7)';
                c.lineWidth = 0.7;
                c.stroke();
            });
            c.restore();
        } else if (tipo === 'destello') {
            // Estrella dorada 4 puntas + destellos finos (inspirado en trabajo-18, trabajo-24 y trabajo-30)
            c.save();
            c.translate(0, yFrac(0.52));
            const gStar = c.createLinearGradient(-w * 0.25, -w * 0.25, w * 0.25, w * 0.25);
            gStar.addColorStop(0, '#fff3c4');
            gStar.addColorStop(0.5, '#e2b554');
            gStar.addColorStop(1, '#b5842e');
            c.fillStyle = gStar;
            c.beginPath();
            const outer = w * 0.28;
            const inner = w * 0.07;
            for (let i = 0; i < 8; i++) {
                const r = i % 2 === 0 ? outer : inner;
                const a = (i * Math.PI) / 4;
                const px = Math.cos(a) * r;
                const py = Math.sin(a) * r;
                if (i === 0) c.moveTo(px, py);
                else c.lineTo(px, py);
            }
            c.closePath();
            c.fill();
            // Puntos dorados satélite
            [[-w * 0.22, -w * 0.26], [w * 0.24, w * 0.22], [w * 0.20, -w * 0.20]].forEach(([sx, sy]) => {
                c.beginPath();
                c.arc(sx, sy, 1.8, 0, Math.PI * 2);
                c.fill();
            });
            c.restore();
        } else if (tipo === 'mariposa') {
            // Mariposa dorada elegante (inspirado en trabajo-22.jpg)
            c.save();
            c.translate(0, yCentro);
            const gWing = c.createLinearGradient(-w * 0.3, -w * 0.2, w * 0.3, w * 0.2);
            gWing.addColorStop(0, '#fae09e');
            gWing.addColorStop(0.55, '#d69d42');
            gWing.addColorStop(1, '#8c5d1d');
            c.fillStyle = gWing;
            c.strokeStyle = '#573712';
            c.lineWidth = 1.0;
            [[-1, -1, 0.17, 0.12], [1, -1, 0.17, 0.12], [-0.85, 0.85, 0.13, 0.09], [0.85, 0.85, 0.13, 0.09]].forEach(([sx, sy, rx, ry]) => {
                c.beginPath();
                c.ellipse(sx * w * 0.16, sy * w * 0.11, w * rx, w * ry, sx * sy * 0.38, 0, Math.PI * 2);
                c.fill();
                c.stroke();
            });
            c.beginPath();
            c.moveTo(0, -w * 0.15);
            c.lineTo(0, w * 0.16);
            c.strokeStyle = '#4a2f27';
            c.lineWidth = 1.6;
            c.stroke();
            c.restore();
        }
    }

    function dibujarUnaEnDedo(c, idx, geo) {
        const una = estado.unas[idx];
        const dim = obtenerDimensionesUna(geo);
        const { w, h, baseY, topY } = dim;
        const yFrac = (t) => baseY + (topY - baseY) * t;

        c.save();
        c.translate(geo.tx, geo.ty);
        c.rotate(geo.ang);

        // Pliegue sutil de cutícula alrededor de la base de la uña (integración natural con el dedo)
        c.save();
        c.beginPath();
        c.ellipse(0, baseY + 1.5, w * 0.50, w * 0.24, 0, 0, Math.PI);
        c.strokeStyle = 'rgba(110, 52, 46, 0.22)';
        c.lineWidth = 2.6;
        c.stroke();
        c.restore();

        // Sombra suave bajo el borde libre de la uña
        c.save();
        c.shadowColor = 'rgba(42, 16, 32, 0.24)';
        c.shadowBlur = 9;
        c.shadowOffsetX = 1;
        c.shadowOffsetY = 3;
        trazarContornoUna(c, dim, estado.forma);
        c.fillStyle = una.color;
        c.fill();
        c.restore();

        // Recorte interior de la uña para capas de efecto, patrón, decoración y trazos libres
        c.save();
        trazarContornoUna(c, dim, estado.forma);
        c.clip();

        // Color base
        c.fillStyle = una.color;
        c.fillRect(-w, topY - 12, w * 2, h + 30);

        // Sombra lateral 3D para curvatura C natural de la uña
        const curvaC = c.createLinearGradient(-w * 0.55, 0, w * 0.55, 0);
        curvaC.addColorStop(0, 'rgba(42, 16, 32, 0.16)');
        curvaC.addColorStop(0.24, 'rgba(255, 255, 255, 0.08)');
        curvaC.addColorStop(0.72, 'rgba(255, 255, 255, 0)');
        curvaC.addColorStop(1, 'rgba(42, 16, 32, 0.18)');
        c.fillStyle = curvaC;
        c.fillRect(-w, topY - 12, w * 2, h + 30);

        // Efectos especiales
        if (una.efecto === 'baby-boomer') {
            const g = c.createLinearGradient(0, topY, 0, baseY);
            g.addColorStop(0, '#ffffff');
            g.addColorStop(0.42, 'rgba(255, 255, 255, 0.85)');
            g.addColorStop(0.68, una.color);
            g.addColorStop(1, una.color);
            c.fillStyle = g;
            c.fillRect(-w, topY - 12, w * 2, h + 30);
        } else if (una.efecto === 'ojo-gato') {
            const g = c.createLinearGradient(-w * 0.55, topY, w * 0.55, baseY);
            g.addColorStop(0, 'rgba(0,0,0,0.24)');
            g.addColorStop(0.46, 'rgba(255,240,248,0.68)');
            g.addColorStop(0.54, 'rgba(255,255,255,0.88)');
            g.addColorStop(0.64, 'rgba(255,240,248,0.22)');
            g.addColorStop(1, 'rgba(0,0,0,0.26)');
            c.fillStyle = g;
            c.fillRect(-w, topY - 12, w * 2, h + 30);
        } else if (una.efecto === 'perla') {
            const g = c.createRadialGradient(-w * 0.14, yFrac(0.55), 3, 0, yFrac(0.45), h * 0.72);
            g.addColorStop(0, 'rgba(255,255,255,0.74)');
            g.addColorStop(0.55, 'rgba(255,235,245,0.28)');
            g.addColorStop(1, 'rgba(212,155,126,0.16)');
            c.fillStyle = g;
            c.fillRect(-w, topY - 12, w * 2, h + 30);
        } else if (una.efecto === 'escarcha') {
            for (let i = 0; i < 34; i++) {
                const px = Math.sin(i * 19.3 + idx) * w * 0.44;
                const py = yFrac(0.12 + ((Math.cos(i * 11.7 + idx) + 1) * 0.42));
                c.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.84)' : 'rgba(248,215,150,0.80)';
                c.beginPath();
                c.arc(px, py, (i % 3) * 0.75 + 0.9, 0, Math.PI * 2);
                c.fill();
            }
        }

        // Patrones inspirados en las 31 fotos reales del salón
        if (una.patron === 'francesa-sonrisa' || una.patron === 'francesa-sonrisa-color') {
            // Francés tipo sonrisa profunda (punta estilizada en el centro y aletas suaves abrazando ambos laterales)
            const hw = w / 2;
            const colorTip = una.patron === 'francesa-sonrisa-color' ? una.colorPunta : '#ffffff';
            c.fillStyle = colorTip;
            c.beginPath();
            c.moveTo(-w, topY - 14);
            c.lineTo(w, topY - 14);
            c.lineTo(w, yFrac(0.46));
            c.lineTo(hw * 1.04, yFrac(0.48));
            c.bezierCurveTo(hw * 0.86, yFrac(0.76), hw * 0.42, yFrac(0.83), 0, yFrac(0.83));
            c.bezierCurveTo(-hw * 0.42, yFrac(0.83), -hw * 0.86, yFrac(0.76), -hw * 1.04, yFrac(0.48));
            c.lineTo(-w, yFrac(0.46));
            c.closePath();
            c.fill();
        } else if (una.patron === 'francesa' || una.patron === 'francesa-color' || una.patron === 'francesa-oro') {
            const hw = w / 2;
            if (una.patron === 'francesa-oro') {
                const gOro = c.createLinearGradient(-hw, topY, hw, yFrac(0.62));
                gOro.addColorStop(0, '#c29038');
                gOro.addColorStop(0.45, '#f9e4a2');
                gOro.addColorStop(0.75, '#d6a247');
                gOro.addColorStop(1, '#9c6e22');
                c.fillStyle = gOro;
            } else {
                c.fillStyle = una.patron === 'francesa' ? '#ffffff' : una.colorPunta;
            }
            c.beginPath();
            c.moveTo(-w, topY - 12);
            c.lineTo(w, topY - 12);
            c.lineTo(w, yFrac(0.64));
            c.lineTo(hw * 1.04, yFrac(0.64));
            c.quadraticCurveTo(0, yFrac(0.78), -hw * 1.04, yFrac(0.64));
            c.lineTo(-w, yFrac(0.64));
            c.closePath();
            c.fill();
        } else if (una.patron === 'microfrancesa') {
            c.strokeStyle = '#e5bd66';
            c.lineWidth = 3.8;
            c.beginPath();
            c.moveTo(-w * 0.56, yFrac(0.84));
            c.quadraticCurveTo(0, yFrac(0.95), w * 0.56, yFrac(0.84));
            c.stroke();
        } else if (una.patron === 'marco-oro') {
            // Marco dorado en relieve siguiendo la forma de la uña (trabajo-05, trabajo-18, trabajo-27)
            c.save();
            c.scale(0.84, 0.88);
            trazarContornoUna(c, dim, estado.forma);
            const gMarco = c.createLinearGradient(-w * 0.4, topY, w * 0.4, baseY);
            gMarco.addColorStop(0, '#f8e09b');
            gMarco.addColorStop(0.5, '#c9963d');
            gMarco.addColorStop(1, '#fae5aa');
            c.strokeStyle = gMarco;
            c.lineWidth = 2.6;
            c.stroke();
            c.restore();
        } else if (una.patron === 'animal-print') {
            // Francesa animal print rosa en la punta (trabajo-13.jpeg)
            c.save();
            c.beginPath();
            c.moveTo(-w, topY - 12);
            c.lineTo(w, topY - 12);
            c.lineTo(w, yFrac(0.56));
            c.quadraticCurveTo(0, yFrac(0.72), -w, yFrac(0.56));
            c.closePath();
            c.fillStyle = '#f8c8d8';
            c.fill();
            c.clip();
            const manchas = [
                [-w * 0.28, yFrac(0.72)], [w * 0.24, yFrac(0.74)], [0, yFrac(0.84)],
                [-w * 0.14, yFrac(0.88)], [w * 0.16, yFrac(0.90)], [-w * 0.30, yFrac(0.88)],
                [w * 0.32, yFrac(0.82)]
            ];
            manchas.forEach(([mx, my]) => {
                c.fillStyle = '#e787a8';
                c.beginPath();
                c.arc(mx, my, 3.6, 0, Math.PI * 2);
                c.fill();
                c.strokeStyle = '#331f19';
                c.lineWidth = 1.8;
                c.beginPath();
                c.arc(mx, my, 4.4, 0.25, 2.45);
                c.stroke();
                c.beginPath();
                c.arc(mx, my, 4.4, 3.55, 5.75);
                c.stroke();
            });
            c.restore();
        } else if (una.patron === 'cebra-rosa') {
            // Francesa pastel con rayas suaves rosa y blanco (trabajo-13.jpeg pulgar/meñique)
            c.save();
            c.beginPath();
            c.moveTo(-w, topY - 12);
            c.lineTo(w, topY - 12);
            c.lineTo(w, yFrac(0.62));
            c.quadraticCurveTo(0, yFrac(0.76), -w, yFrac(0.62));
            c.closePath();
            c.fillStyle = '#fff5f8';
            c.fill();
            c.clip();
            c.strokeStyle = '#f499ba';
            c.lineWidth = 2.6;
            for (let k = -3; k <= 4; k++) {
                const yy = yFrac(0.60 + k * 0.08);
                c.beginPath();
                c.moveTo(-w * 0.6, yy);
                c.quadraticCurveTo(0, yy - 6, w * 0.6, yy + 3);
                c.stroke();
            }
            c.restore();
        } else if (una.patron === 'textura-concha') {
            // Textura concha blanca esculpida en relieve (trabajo-16.jpg)
            c.save();
            c.strokeStyle = 'rgba(255, 255, 255, 0.72)';
            c.lineWidth = 2.4;
            for (let k = -2; k <= 2; k++) {
                c.beginPath();
                c.moveTo(k * w * 0.16, baseY);
                c.quadraticCurveTo(k * w * 0.24, yFrac(0.55), k * w * 0.34, topY);
                c.stroke();
            }
            c.strokeStyle = 'rgba(255, 255, 255, 0.45)';
            c.lineWidth = 1.6;
            c.beginPath();
            c.arc(0, yFrac(0.58), w * 0.26, 0, Math.PI * 2);
            c.stroke();
            c.restore();
        } else if (una.patron === 'lineas-oro') {
            // Ondas fluidas blancas y trazo dorado (trabajo-21.jpg)
            c.strokeStyle = '#dfb357';
            c.lineWidth = 2.2;
            c.beginPath();
            c.moveTo(-w * 0.44, yFrac(0.24));
            c.bezierCurveTo(-w * 0.1, yFrac(0.44), w * 0.14, yFrac(0.58), w * 0.44, yFrac(0.82));
            c.stroke();
            c.strokeStyle = 'rgba(255,255,255,0.88)';
            c.lineWidth = 2.8;
            c.beginPath();
            c.moveTo(-w * 0.44, yFrac(0.14));
            c.bezierCurveTo(-w * 0.08, yFrac(0.32), w * 0.12, yFrac(0.46), w * 0.44, yFrac(0.72));
            c.stroke();
        } else if (una.patron === 'lunares-oro') {
            // Lunares finos + microfrancesa dorada (trabajo-29.jpg)
            c.strokeStyle = '#dfb357';
            c.lineWidth = 3.2;
            c.beginPath();
            c.moveTo(-w * 0.56, yFrac(0.86));
            c.quadraticCurveTo(0, yFrac(0.96), w * 0.56, yFrac(0.86));
            c.stroke();
            c.fillStyle = '#4a2f27';
            [
                [-w * 0.22, yFrac(0.24)], [w * 0.20, yFrac(0.28)], [0, yFrac(0.40)],
                [-w * 0.24, yFrac(0.56)], [w * 0.22, yFrac(0.60)], [-w * 0.06, yFrac(0.74)]
            ].forEach(([dx, dy]) => {
                c.beginPath();
                c.arc(dx, dy, 2.2, 0, Math.PI * 2);
                c.fill();
            });
        } else if (una.patron === 'hojas-botanicas') {
            // Rama botánica minimalista en crema / cacao (trabajo-19.jpg y trabajo-25.jpg)
            c.save();
            const esOscuro = una.color === '#4a2f27' || una.color === '#6c1630' || una.color === '#231c21' || una.color === '#a47864';
            const trazoCol = esOscuro ? '#fcf3ec' : '#5e3c30';
            c.strokeStyle = trazoCol;
            c.fillStyle = trazoCol;
            c.lineWidth = 1.5;
            c.beginPath();
            c.moveTo(-w * 0.14, yFrac(0.16));
            c.quadraticCurveTo(w * 0.08, yFrac(0.48), -w * 0.04, yFrac(0.82));
            c.stroke();
            [
                [-w * 0.14, yFrac(0.32), -0.6], [w * 0.10, yFrac(0.42), 0.6],
                [-w * 0.12, yFrac(0.56), -0.5], [w * 0.10, yFrac(0.66), 0.5]
            ].forEach(([lx, ly, rot]) => {
                c.save();
                c.translate(lx, ly);
                c.rotate(rot);
                c.beginPath();
                c.ellipse(0, 0, 5.2, 2.4, 0, 0, Math.PI * 2);
                c.fill();
                c.restore();
            });
            c.restore();
        } else if (una.patron === 'enredadera-corazones') {
            // Línea fina con pequeños corazones (trabajo-28.jpg)
            c.save();
            c.strokeStyle = '#9c4e5b';
            c.lineWidth = 1.2;
            c.beginPath();
            c.moveTo(-w * 0.16, yFrac(0.16));
            c.bezierCurveTo(w * 0.22, yFrac(0.40), -w * 0.22, yFrac(0.64), w * 0.12, yFrac(0.86));
            c.stroke();
            [[-w * 0.02, yFrac(0.34)], [w * 0.04, yFrac(0.56)], [-w * 0.04, yFrac(0.76)]].forEach(([hx, hy]) => {
                const s = 4.2;
                c.save();
                c.translate(hx, hy);
                c.beginPath();
                c.moveTo(0, s * 0.7);
                c.bezierCurveTo(-s * 1.2, -s * 0.2, -s * 0.6, -s * 1.1, 0, -s * 0.3);
                c.bezierCurveTo(s * 0.6, -s * 1.1, s * 1.2, -s * 0.2, 0, s * 0.7);
                c.fillStyle = '#8f4e56';
                c.fill();
                c.restore();
            });
            c.restore();
        }

        // Stickers / Decoración 3D
        if (una.decoracion !== 'ninguna') {
            dibujarDecoracion(c, una.decoracion, dim);
        }

        // Trazos libres pintados por la clienta
        una.trazos.forEach((trazo) => {
            if (!trazo.puntos || trazo.puntos.length < 1) return;
            c.save();
            c.strokeStyle = trazo.color;
            c.fillStyle = trazo.color;
            c.lineWidth = trazo.grosor;
            c.lineCap = 'round';
            c.lineJoin = 'round';
            if (trazo.puntos.length === 1) {
                const p = trazo.puntos[0];
                c.beginPath();
                c.arc(p.x * w, yFrac(p.y), trazo.grosor / 2, 0, Math.PI * 2);
                c.fill();
            } else {
                c.beginPath();
                trazo.puntos.forEach((p, k) => {
                    const px = p.x * w;
                    const py = yFrac(p.y);
                    if (k === 0) c.moveTo(px, py);
                    else c.lineTo(px, py);
                });
                c.stroke();
            }
            c.restore();
        });

        // Reflejo especular de gel profesional (salvo acabado mate)
        if (una.efecto !== 'mate') {
            const brillo = c.createLinearGradient(-w * 0.45, topY, w * 0.35, baseY);
            brillo.addColorStop(0, 'rgba(255,255,255,0.34)');
            brillo.addColorStop(0.35, 'rgba(255,255,255,0.08)');
            brillo.addColorStop(0.65, 'rgba(255,255,255,0)');
            brillo.addColorStop(1, 'rgba(42,16,32,0.10)');
            c.fillStyle = brillo;
            c.fillRect(-w, topY - 12, w * 2, h + 30);

            // Cinta luminosa curva característica del gel recién aplicado
            c.beginPath();
            c.ellipse(-w * 0.17, yFrac(0.52), w * 0.07, h * 0.24, -0.05, 0, Math.PI * 2);
            c.fillStyle = 'rgba(255, 255, 255, 0.56)';
            c.fill();

            c.beginPath();
            c.ellipse(-w * 0.17, yFrac(0.24), w * 0.045, h * 0.06, -0.05, 0, Math.PI * 2);
            c.fillStyle = 'rgba(255, 255, 255, 0.45)';
            c.fill();
        } else {
            c.fillStyle = 'rgba(255, 255, 255, 0.07)';
            c.fillRect(-w, topY - 12, w * 2, h + 30);
        }

        c.restore();

        // Contorno sutil + halo si este dedo está seleccionado individualmente
        trazarContornoUna(c, dim, estado.forma);
        if (!estado.aplicarATodas && estado.dedoActivo === idx) {
            c.strokeStyle = '#8f4e56';
            c.lineWidth = 3.2;
            c.stroke();
        } else {
            c.strokeStyle = 'rgba(74, 47, 39, 0.22)';
            c.lineWidth = 1.1;
            c.stroke();
        }

        c.restore();
    }

    // Silueta anatómica continua (muñeca + palma + pliegues interdigitales + 5 dedos sin cortes)
    function trazarSiluetaMano(c) {
        const d = DEDOS_GEO;
        c.beginPath();

        // Muñeca izquierda subiendo suavemente a la base del pulgar
        c.moveTo(276, 868);
        c.quadraticCurveTo(278, 792, 254, 734);
        c.bezierCurveTo(234, 684, 212, 656, d[0].L0.x, d[0].L0.y);

        // Pulgar (borde externo -> punta redondeada -> borde interno -> pliegue pulgar-índice)
        c.lineTo(d[0].L1.x, d[0].L1.y);
        c.arc(d[0].tx, d[0].ty, d[0].rTip, d[0].arcStart, d[0].arcEnd, false);
        c.bezierCurveTo(198, 520, 224, 548, 240, 536);
        c.quadraticCurveTo(255, 514, d[1].L0.x, d[1].L0.y);

        // Índice
        c.lineTo(d[1].L1.x, d[1].L1.y);
        c.arc(d[1].tx, d[1].ty, d[1].rTip, d[1].arcStart, d[1].arcEnd, false);
        c.lineTo(d[1].R0.x, d[1].R0.y);

        // Pliegue natural Índice - Medio
        c.quadraticCurveTo(330, 474, d[2].L0.x, d[2].L0.y);

        // Medio
        c.lineTo(d[2].L1.x, d[2].L1.y);
        c.arc(d[2].tx, d[2].ty, d[2].rTip, d[2].arcStart, d[2].arcEnd, false);
        c.lineTo(d[2].R0.x, d[2].R0.y);

        // Pliegue natural Medio - Anular
        c.quadraticCurveTo(418, 474, d[3].L0.x, d[3].L0.y);

        // Anular
        c.lineTo(d[3].L1.x, d[3].L1.y);
        c.arc(d[3].tx, d[3].ty, d[3].rTip, d[3].arcStart, d[3].arcEnd, false);
        c.lineTo(d[3].R0.x, d[3].R0.y);

        // Pliegue natural Anular - Meñique
        c.quadraticCurveTo(498, 502, d[4].L0.x, d[4].L0.y);

        // Meñique
        c.lineTo(d[4].L1.x, d[4].L1.y);
        c.arc(d[4].tx, d[4].ty, d[4].rTip, d[4].arcStart, d[4].arcEnd, false);
        c.lineTo(d[4].R0.x, d[4].R0.y);

        // Borde exterior derecho de la palma bajando a una muñeca estilizada
        c.bezierCurveTo(576, 566, 562, 658, 520, 744);
        c.quadraticCurveTo(498, 796, 504, 868);
        c.closePath();
    }

    function dibujarMano() {
        if (!ctx || !canvas) return;
        const W = canvas.width;
        const H = canvas.height;
        ctx.clearRect(0, 0, W, H);

        // 1. Fondo de estudio suave (mármol rosado y peonías)
        if (fondoCargado) {
            const escala = Math.max(W / fondoImg.naturalWidth, H / fondoImg.naturalHeight);
            const dw = fondoImg.naturalWidth * escala;
            const dh = fondoImg.naturalHeight * escala;
            ctx.drawImage(fondoImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
            ctx.fillStyle = 'rgba(255, 249, 250, 0.24)';
            ctx.fillRect(0, 0, W, H);
        } else {
            const gFondo = ctx.createRadialGradient(W * 0.5, H * 0.4, 40, W * 0.5, H * 0.5, W * 0.7);
            gFondo.addColorStop(0, '#fff9fa');
            gFondo.addColorStop(1, '#f4dde5');
            ctx.fillStyle = gFondo;
            ctx.fillRect(0, 0, W, H);
        }

        const { base, sombra, brillo } = estado.piel;

        // 2. Silueta unificada de la mano con sombra proyectada natural sobre el mármol
        ctx.save();
        ctx.shadowColor = 'rgba(42, 16, 32, 0.22)';
        ctx.shadowBlur = 32;
        ctx.shadowOffsetX = 8;
        ctx.shadowOffsetY = 16;

        const gradBase = ctx.createLinearGradient(160, 260, 580, 840);
        gradBase.addColorStop(0, brillo);
        gradBase.addColorStop(0.48, base);
        gradBase.addColorStop(1, sombra);

        trazarSiluetaMano(ctx);
        ctx.fillStyle = gradBase;
        ctx.fill();
        ctx.restore();

        // 3. Modelado 3D anatómico recortado dentro de la silueta (sin costuras ni cortes)
        ctx.save();
        trazarSiluetaMano(ctx);
        ctx.clip();

        // Luz cálida suave en el dorso central de la mano
        const luzDorso = ctx.createRadialGradient(345, 585, 24, 385, 620, 225);
        luzDorso.addColorStop(0, 'rgba(255, 244, 236, 0.28)');
        luzDorso.addColorStop(0.6, 'rgba(255, 244, 236, 0.05)');
        luzDorso.addColorStop(1, 'rgba(42, 16, 32, 0.14)');
        ctx.fillStyle = luzDorso;
        ctx.fillRect(0, 0, W, H);

        // Volumen cilíndrico suave en cada dedo (sin cortes en la base) + rubor sutil en yemas
        DEDOS_GEO.forEach((geo, idx) => {
            ctx.save();
            ctx.translate(geo.bx, geo.by);
            ctx.rotate(geo.ang);

            // Brillo longitudinal difuminado en el lado izquierdo del dedo
            const hl = ctx.createRadialGradient(-geo.rTip * 0.42, -geo.len * 0.56, 2, -geo.rTip * 0.36, -geo.len * 0.52, geo.len * 0.54);
            hl.addColorStop(0, 'rgba(255, 248, 242, 0.28)');
            hl.addColorStop(0.55, 'rgba(255, 248, 242, 0.08)');
            hl.addColorStop(1, 'rgba(255, 248, 242, 0)');
            ctx.save();
            ctx.scale(0.36, 1);
            ctx.fillStyle = hl;
            ctx.beginPath();
            ctx.arc(-geo.rTip * 0.9, -geo.len * 0.54, geo.len * 0.54, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // Sombra lateral suave en el borde derecho del dedo (se desvanece antes de la palma)
            const sh = ctx.createRadialGradient(geo.rTip * 0.72, -geo.len * 0.52, 2, geo.rTip * 0.65, -geo.len * 0.50, geo.len * 0.50);
            sh.addColorStop(0, 'rgba(72, 32, 22, 0.22)');
            sh.addColorStop(0.6, 'rgba(72, 32, 22, 0.07)');
            sh.addColorStop(1, 'rgba(72, 32, 22, 0)');
            ctx.save();
            ctx.scale(0.34, 1);
            ctx.fillStyle = sh;
            ctx.beginPath();
            ctx.arc(geo.rTip * 1.9, -geo.len * 0.52, geo.len * 0.50, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // Rubor cálido natural cerca de la yema del dedo
            const rubor = ctx.createRadialGradient(0, -geo.len + 6, 4, 0, -geo.len + 12, geo.rTip * 1.7);
            rubor.addColorStop(0, 'rgba(218, 120, 126, 0.16)');
            rubor.addColorStop(1, 'rgba(218, 120, 126, 0)');
            ctx.fillStyle = rubor;
            ctx.beginPath();
            ctx.arc(0, -geo.len + 10, geo.rTip * 1.7, 0, Math.PI * 2);
            ctx.fill();

            // Pliegues delicados de articulación (muy sutiles y orgánicos)
            const articulaciones = idx === 0 ? [0.46] : [0.38, 0.68];
            articulaciones.forEach((frac) => {
                const ky = -geo.len * frac;
                const ancho = (geo.rBase * (1 - frac) + geo.rTip * frac) * 0.56;
                ctx.strokeStyle = 'rgba(95, 48, 38, 0.11)';
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(-ancho, ky);
                ctx.quadraticCurveTo(0, ky + 3.2, ancho, ky);
                ctx.stroke();

                ctx.strokeStyle = 'rgba(255, 246, 240, 0.16)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(-ancho * 0.8, ky + 2.4);
                ctx.quadraticCurveTo(0, ky + 5.0, ancho * 0.8, ky + 2.4);
                ctx.stroke();
            });

            // Anillo fino de oro rosa con piedra brillante en el dedo anular
            if (idx === 3) {
                const ry = -geo.len * 0.17;
                const rw = geo.rBase * 0.96;
                const gRing = ctx.createLinearGradient(-rw, ry, rw, ry);
                gRing.addColorStop(0, '#a67434');
                gRing.addColorStop(0.28, '#f8e2a5');
                gRing.addColorStop(0.55, '#d6a456');
                gRing.addColorStop(0.82, '#fff0c2');
                gRing.addColorStop(1, '#8d5f24');

                ctx.save();
                ctx.shadowColor = 'rgba(42, 16, 32, 0.28)';
                ctx.shadowBlur = 4;
                ctx.shadowOffsetY = 2;
                ctx.fillStyle = gRing;
                ctx.beginPath();
                ctx.roundRect(-rw - 1, ry - 4.5, (rw + 1) * 2, 9, 4.5);
                ctx.fill();
                ctx.restore();

                // Pequeño cristal solitario en el centro del anillo
                ctx.beginPath();
                ctx.arc(0, ry, 4.4, 0, Math.PI * 2);
                const gGem = ctx.createRadialGradient(-1.2, ry - 1.2, 0.5, 0, ry, 4.4);
                gGem.addColorStop(0, '#ffffff');
                gGem.addColorStop(0.6, '#f9eef3');
                gGem.addColorStop(1, '#c9a6b5');
                ctx.fillStyle = gGem;
                ctx.fill();
                ctx.strokeStyle = '#d6a456';
                ctx.lineWidth = 1;
                ctx.stroke();
            }

            ctx.restore();
        });

        // Sombras suaves de profundidad en los 4 pliegues entre dedos
        [
            [240, 534, 24],
            [330, 464, 20],
            [418, 464, 20],
            [498, 492, 18]
        ].forEach(([wx, wy, wr]) => {
            const gWeb = ctx.createRadialGradient(wx, wy, 2, wx, wy, wr);
            gWeb.addColorStop(0, 'rgba(84, 38, 30, 0.16)');
            gWeb.addColorStop(1, 'rgba(84, 38, 30, 0)');
            ctx.fillStyle = gWeb;
            ctx.beginPath();
            ctx.arc(wx, wy, wr, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.restore();

        // Contorno periférico ultradelicado para nitidez sobre el mármol claro
        ctx.save();
        trazarSiluetaMano(ctx);
        ctx.strokeStyle = 'rgba(90, 46, 38, 0.14)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();

        // 4. Dibujar las 5 uñas encima
        DEDOS_GEO.forEach((geo, idx) => dibujarUnaEnDedo(ctx, idx, geo));

        // 5. Etiqueta discreta del dedo seleccionado si está en modo individual
        if (!estado.aplicarATodas) {
            ctx.save();
            ctx.fillStyle = 'rgba(74, 47, 39, 0.90)';
            const label = `Editando: ${NOMBRES_DEDOS[estado.dedoActivo]}`;
            ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
            const tw = ctx.measureText(label).width + 28;
            ctx.beginPath();
            ctx.roundRect(W / 2 - tw / 2, 18, tw, 36, 18);
            ctx.fill();
            ctx.fillStyle = '#fadde1';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, W / 2, 36);
            ctx.restore();
        }
    }

    // Conversión de clic / toque en canvas a dedo y coordenada local de uña
    function obtenerCoordenadaCanvas(e) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    }

    function puntoEnDedoLocal(px, py, geo) {
        const dx = px - geo.tx;
        const dy = py - geo.ty;
        const cos = Math.cos(-geo.ang);
        const sin = Math.sin(-geo.ang);
        const rx = dx * cos - dy * sin;
        const ry = dx * sin + dy * cos;
        const { w, h, baseY, topY } = obtenerDimensionesUna(geo);
        return {
            dentro: Math.abs(rx) <= w * 0.72 && ry >= topY - 12 && ry <= baseY + 14,
            nx: rx / w,
            ny: (baseY - ry) / h
        };
    }

    let pintando = false;
    let trazoActual = null;
    let dedoPintando = -1;

    if (canvas) {
        canvas.addEventListener('pointerdown', (e) => {
            const pt = obtenerCoordenadaCanvas(e);
            for (let i = 0; i < DEDOS_GEO.length; i++) {
                const hit = puntoEnDedoLocal(pt.x, pt.y, DEDOS_GEO[i]);
                if (hit.dentro) {
                    if (estado.modoPincel) {
                        pintando = true;
                        dedoPintando = i;
                        trazoActual = {
                            color: estado.colorPincel,
                            grosor: estado.grosorPincel,
                            puntos: [{ x: hit.nx, y: hit.ny }]
                        };
                        estado.unas[i].trazos.push(trazoActual);
                        dibujarMano();
                        actualizarAsesoria();
                    } else {
                        estado.aplicarATodas = false;
                        estado.dedoActivo = i;
                        sincronizarUI();
                        dibujarMano();
                    }
                    break;
                }
            }
        });

        canvas.addEventListener('pointermove', (e) => {
            if (!pintando || dedoPintando < 0 || !trazoActual) return;
            const pt = obtenerCoordenadaCanvas(e);
            const hit = puntoEnDedoLocal(pt.x, pt.y, DEDOS_GEO[dedoPintando]);
            if (hit.dentro) {
                trazoActual.puntos.push({ x: hit.nx, y: hit.ny });
                dibujarMano();
            }
        });

        window.addEventListener('pointerup', () => {
            pintando = false;
            trazoActual = null;
            dedoPintando = -1;
        });
    }

    // Aplicar cambio a todas las uñas o solo al dedo activo
    function actualizarUnas(fn) {
        if (estado.aplicarATodas) {
            estado.unas.forEach(fn);
        } else {
            fn(estado.unas[estado.dedoActivo]);
        }
        dibujarMano();
        actualizarAsesoria();
    }

    // Panel de Asesoría Maoli en vivo
    function generarResumenYAsesoria() {
        const esLargaOEsculpida = estado.largo === 'larga' || estado.forma === 'coffin';
        const tieneArte = estado.unas.some((u) =>
            u.patron !== 'liso' || u.decoracion !== 'ninguna' || u.trazos.length > 0 || u.efecto === 'ojo-gato' || u.efecto === 'baby-boomer'
        );
        const tiene3D = estado.unas.some((u) =>
            ['flor-3d', 'flor-fucsia-3d', 'flor-cristal', 'pedreria', 'mariposa', 'gatita'].includes(u.decoracion) ||
            u.patron === 'textura-concha' || u.patron === 'marco-oro'
        );

        let servicio = 'Esmaltado Semipermanente';
        let precioBase = 60000;
        let minutos = 60;

        if (esLargaOEsculpida) {
            servicio = 'Extensiones Acrílicas';
            precioBase = 95000;
            minutos = 90;
        } else if (estado.largo === 'corta' && !tieneArte) {
            servicio = 'Manicure Spa';
            precioBase = 45000;
            minutos = 45;
        }

        let extraArte = 0;
        if (tieneArte) {
            extraArte = tiene3D ? 20000 : 15000;
            minutos += tiene3D ? 25 : 15;
        }

        const total = precioBase + extraArte;
        const formaNombre = {
            redonda: 'Redonda',
            'cuadrada-suave': 'Cuadrada suavizada',
            cuadrada: 'Cuadrada',
            ovalada: 'Ovalada',
            almendrada: 'Almendrada',
            coffin: 'Coffin'
        }[estado.forma] || 'Almendrada';

        let consejoForma = 'Esta forma es cómoda y práctica para sus actividades diarias.';
        if (estado.forma === 'almendrada' || estado.forma === 'ovalada') {
            consejoForma = 'Esta silueta alarga visualmente los dedos y luce muy estilizada.';
        } else if (estado.forma === 'coffin' || estado.largo === 'larga') {
            consejoForma = 'Por el largo elegido, recomendamos acrílico o base reforzada para mayor resistencia.';
        }

        const detalles = [];
        const patronesUnicos = [...new Set(estado.unas.map((u) => u.patron).filter((p) => p !== 'liso'))];
        const decosUnicas = [...new Set(estado.unas.map((u) => u.decoracion).filter((d) => d !== 'ninguna'))];
        const efectosUnicos = [...new Set(estado.unas.map((u) => u.efecto))];

        detalles.push(`Forma ${formaNombre.toLowerCase()}, largo ${estado.largo}`);
        if (patronesUnicos.length) detalles.push(`estilo ${patronesUnicos.join(', ')}`);
        if (decosUnicas.length) detalles.push(`detalle ${decosUnicas.join(', ')}`);
        if (efectosUnicos.length) detalles.push(`acabado ${efectosUnicos.join(', ')}`);
        if (estado.unas.some((u) => u.trazos.length > 0)) detalles.push('trazos a mano alzada');

        return {
            servicio,
            total,
            minutos,
            consejoForma,
            resumenTexto: detalles.join(' · ')
        };
    }

    function actualizarAsesoria() {
        const info = generarResumenYAsesoria();
        const elPrecio = document.getElementById('asesoria-precio');
        const elServicio = document.getElementById('asesoria-servicio');
        const elTiempo = document.getElementById('asesoria-tiempo');
        const elConsejo = document.getElementById('asesoria-consejo');

        if (elPrecio) elPrecio.textContent = `Aprox. $${info.total.toLocaleString('es-CO')}`;
        if (elServicio) elServicio.textContent = info.servicio;
        if (elTiempo) elTiempo.textContent = `${info.minutos} minutos estimados`;
        if (elConsejo) elConsejo.textContent = info.consejoForma;
    }

    // Construir paletas dinámicas y enlazar controles
    const contPieles = document.getElementById('paleta-pieles');
    if (contPieles) {
        PIELES.forEach((p) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `swatch-btn${p.id === estado.piel.id ? ' activo' : ''}`;
            btn.style.background = p.base;
            btn.title = p.nombre;
            btn.setAttribute('aria-label', `Tono de piel ${p.nombre}`);
            btn.addEventListener('click', () => {
                estado.piel = p;
                contPieles.querySelectorAll('.swatch-btn').forEach((b) => b.classList.toggle('activo', b === btn));
                dibujarMano();
            });
            contPieles.appendChild(btn);
        });
    }

    const contTonos = document.getElementById('paleta-tonos');
    if (contTonos) {
        TONOS.forEach((t) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'swatch-btn';
            btn.style.background = t.hex;
            btn.title = t.nombre;
            btn.setAttribute('aria-label', `Color ${t.nombre}`);
            btn.dataset.hex = t.hex;
            btn.addEventListener('click', () => {
                actualizarUnas((u) => { u.color = t.hex; });
                sincronizarUI();
            });
            contTonos.appendChild(btn);
        });
    }

    const colorLibre = document.getElementById('color-libre');
    if (colorLibre) {
        colorLibre.addEventListener('input', () => {
            actualizarUnas((u) => { u.color = colorLibre.value; });
        });
    }

    const colorPunta = document.getElementById('color-punta');
    if (colorPunta) {
        colorPunta.addEventListener('input', () => {
            actualizarUnas((u) => {
                u.colorPunta = colorPunta.value;
                u.patron = (u.patron === 'francesa-sonrisa' || u.patron === 'francesa-sonrisa-color')
                    ? 'francesa-sonrisa-color'
                    : 'francesa-color';
            });
            sincronizarUI();
        });
    }

    // Selectores de dedos
    document.querySelectorAll('.btn-dedo').forEach((btn) => {
        btn.addEventListener('click', () => {
            const val = btn.dataset.dedo;
            if (val === 'todas') {
                estado.aplicarATodas = true;
            } else {
                estado.aplicarATodas = false;
                estado.dedoActivo = Number(val);
            }
            sincronizarUI();
            dibujarMano();
        });
    });

    // Formas, largos, efectos, patrones, decoraciones
    document.querySelectorAll('[data-forma]').forEach((btn) => {
        btn.addEventListener('click', () => {
            estado.forma = btn.dataset.forma;
            sincronizarUI();
            dibujarMano();
            actualizarAsesoria();
        });
    });

    document.querySelectorAll('[data-largo]').forEach((btn) => {
        btn.addEventListener('click', () => {
            estado.largo = btn.dataset.largo;
            sincronizarUI();
            dibujarMano();
            actualizarAsesoria();
        });
    });

    document.querySelectorAll('[data-efecto]').forEach((btn) => {
        btn.addEventListener('click', () => {
            actualizarUnas((u) => { u.efecto = btn.dataset.efecto; });
            sincronizarUI();
        });
    });

    document.querySelectorAll('[data-patron]').forEach((btn) => {
        btn.addEventListener('click', () => {
            actualizarUnas((u) => { u.patron = btn.dataset.patron; });
            sincronizarUI();
        });
    });

    document.querySelectorAll('[data-deco]').forEach((btn) => {
        btn.addEventListener('click', () => {
            actualizarUnas((u) => { u.decoracion = btn.dataset.deco; });
            sincronizarUI();
        });
    });

    // Pincel libre
    const btnPincel = document.getElementById('btn-modo-pincel');
    const colorPincel = document.getElementById('color-pincel');
    const grosorPincel = document.getElementById('grosor-pincel');
    const btnDeshacer = document.getElementById('btn-deshacer-trazo');
    const btnLimpiarTrazos = document.getElementById('btn-limpiar-trazos');

    if (btnPincel) {
        btnPincel.addEventListener('click', () => {
            estado.modoPincel = !estado.modoPincel;
            btnPincel.classList.toggle('activo', estado.modoPincel);
            btnPincel.textContent = estado.modoPincel ? 'Pincel libre: ACTIVO (dibuje en la uña)' : 'Activar pincel libre';
            if (canvas) canvas.style.cursor = estado.modoPincel ? 'crosshair' : 'pointer';
        });
    }
    if (colorPincel) {
        colorPincel.addEventListener('input', () => { estado.colorPincel = colorPincel.value; });
    }
    if (grosorPincel) {
        grosorPincel.addEventListener('input', () => { estado.grosorPincel = Number(grosorPincel.value); });
    }
    if (btnDeshacer) {
        btnDeshacer.addEventListener('click', () => {
            if (estado.aplicarATodas) {
                estado.unas.forEach((u) => u.trazos.pop());
            } else {
                estado.unas[estado.dedoActivo].trazos.pop();
            }
            dibujarMano();
            actualizarAsesoria();
        });
    }
    if (btnLimpiarTrazos) {
        btnLimpiarTrazos.addEventListener('click', () => {
            estado.unas.forEach((u) => { u.trazos = []; });
            dibujarMano();
            actualizarAsesoria();
        });
    }

    // 10 Presets inspirados directamente en las 31 fotos reales de Maoli Nail Spa
    const PRESETS = {
        'gatita-print': () => {
            estado.forma = 'cuadrada-suave';
            estado.largo = 'media';
            estado.unas = Array.from({ length: 5 }, (_, i) => ({
                color: '#f2ccd1',
                efecto: 'brillo',
                patron: (i === 0 || i === 4) ? 'cebra-rosa' : (i === 2 ? 'liso' : 'animal-print'),
                colorPunta: '#f499ba',
                decoracion: i === 2 ? 'gatita' : 'ninguna',
                trazos: []
            }));
        },
        'flor-concha': () => {
            estado.forma = 'cuadrada';
            estado.largo = 'larga';
            estado.unas = Array.from({ length: 5 }, (_, i) => ({
                color: '#d5949e',
                efecto: 'brillo',
                patron: (i === 1 || i === 4) ? 'textura-concha' : 'francesa',
                colorPunta: '#ffffff',
                decoracion: i === 2 ? 'flor-3d' : (i === 3 ? 'pedreria' : 'ninguna'),
                trazos: []
            }));
        },
        'lechoso-cristal': () => {
            estado.forma = 'ovalada';
            estado.largo = 'media';
            estado.unas = Array.from({ length: 5 }, (_, i) => ({
                color: '#f4eff1',
                efecto: 'perla',
                patron: 'liso',
                colorPunta: '#ffffff',
                decoracion: (i === 2 || i === 3) ? 'flor-cristal' : 'ninguna',
                trazos: []
            }));
        },
        'mocha-botanico': () => {
            const paletaMocha = ['#a47864', '#4a2f27', '#fadde1', '#e9c3c8', '#a47864'];
            estado.forma = 'cuadrada-suave';
            estado.largo = 'corta';
            estado.unas = Array.from({ length: 5 }, (_, i) => ({
                color: paletaMocha[i],
                efecto: 'brillo',
                patron: (i === 2 || i === 3) ? 'hojas-botanicas' : 'liso',
                colorPunta: '#4a2f27',
                decoracion: i === 1 ? 'hojilla-oro' : 'ninguna',
                trazos: []
            }));
        },
        'oro-marco': () => {
            estado.forma = 'almendrada';
            estado.largo = 'media';
            estado.unas = Array.from({ length: 5 }, (_, i) => ({
                color: '#fadde1',
                efecto: 'brillo',
                patron: i === 3 ? 'marco-oro' : (i === 2 ? 'lineas-oro' : 'francesa-oro'),
                colorPunta: '#d6a247',
                decoracion: i === 3 ? 'flor-blanca' : (i === 1 ? 'destello' : 'ninguna'),
                trazos: []
            }));
        },
        'mariposa-oro': () => {
            estado.forma = 'cuadrada';
            estado.largo = 'larga';
            estado.unas = Array.from({ length: 5 }, (_, i) => ({
                color: '#f0ccd2',
                efecto: 'brillo',
                patron: i === 3 ? 'liso' : 'francesa',
                colorPunta: '#ffffff',
                decoracion: i === 3 ? 'mariposa' : (i === 2 ? 'pedreria' : 'ninguna'),
                trazos: []
            }));
        },
        'lunares-margarita': () => {
            estado.forma = 'almendrada';
            estado.largo = 'media';
            estado.unas = Array.from({ length: 5 }, (_, i) => ({
                color: '#f6e8c8',
                efecto: 'brillo',
                patron: i === 3 ? 'microfrancesa' : 'lunares-oro',
                colorPunta: '#dfb357',
                decoracion: i === 3 ? 'flor-blanca' : 'ninguna',
                trazos: []
            }));
        },
        'borgona-fiesta': () => {
            estado.forma = 'almendrada';
            estado.largo = 'larga';
            estado.unas = Array.from({ length: 5 }, (_, i) => ({
                color: '#6c1630',
                efecto: i === 2 ? 'ojo-gato' : (i === 3 ? 'escarcha' : 'brillo'),
                patron: i === 1 ? 'microfrancesa' : 'liso',
                colorPunta: '#e5bd66',
                decoracion: i === 3 ? 'destello' : 'ninguna',
                trazos: []
            }));
        },
        'pastel-corazones': () => {
            const cols = ['#f0a6be', '#cbb6e6', '#98c7ea', '#f4df8d', '#f0a6be'];
            estado.forma = 'cuadrada-suave';
            estado.largo = 'corta';
            estado.unas = Array.from({ length: 5 }, (_, i) => ({
                color: '#fadde1',
                efecto: 'brillo',
                patron: i === 3 ? 'enredadera-corazones' : 'francesa-color',
                colorPunta: cols[i],
                decoracion: i === 2 ? 'corazon' : 'ninguna',
                trazos: []
            }));
        },
        'fucsia-crema': () => {
            estado.forma = 'cuadrada';
            estado.largo = 'media';
            estado.unas = Array.from({ length: 5 }, (_, i) => ({
                color: '#e9c3c8',
                efecto: 'brillo',
                patron: 'francesa-color',
                colorPunta: i === 3 ? '#d83a76' : '#f4df8d',
                decoracion: i === 2 ? 'flor-fucsia-3d' : 'ninguna',
                trazos: []
            }));
        }
    };

    document.querySelectorAll('[data-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const fn = PRESETS[btn.dataset.preset];
            if (fn) {
                fn();
                document.querySelectorAll('[data-preset]').forEach((b) => b.classList.toggle('activo', b === btn));
                sincronizarUI();
                dibujarMano();
                actualizarAsesoria();
            }
        });
    });

    function sincronizarUI() {
        const unaRef = estado.unas[estado.aplicarATodas ? 3 : estado.dedoActivo];

        document.querySelectorAll('.btn-dedo').forEach((b) => {
            const d = b.dataset.dedo;
            const activo = (d === 'todas' && estado.aplicarATodas) || (!estado.aplicarATodas && Number(d) === estado.dedoActivo);
            b.classList.toggle('activo', activo);
        });
        document.querySelectorAll('[data-forma]').forEach((b) => b.classList.toggle('activo', b.dataset.forma === estado.forma));
        document.querySelectorAll('[data-largo]').forEach((b) => b.classList.toggle('activo', b.dataset.largo === estado.largo));
        document.querySelectorAll('[data-efecto]').forEach((b) => b.classList.toggle('activo', b.dataset.efecto === unaRef.efecto));
        document.querySelectorAll('[data-patron]').forEach((b) => {
            const p = b.dataset.patron;
            const coincide = p === unaRef.patron || (p === 'francesa-sonrisa' && unaRef.patron === 'francesa-sonrisa-color');
            b.classList.toggle('activo', coincide);
        });
        document.querySelectorAll('[data-deco]').forEach((b) => b.classList.toggle('activo', b.dataset.deco === unaRef.decoracion));
        if (contTonos) {
            contTonos.querySelectorAll('.swatch-btn').forEach((b) => b.classList.toggle('activo', b.dataset.hex === unaRef.color));
        }
    }

    // Guardar en el perfil, descargar PNG y agendar cita con este diseño
    const estadoGuardado = document.getElementById('estado-guardado');
    const listaGuardados = document.getElementById('lista-guardados');

    function mostrarAvisoGuardado(msg) {
        if (!estadoGuardado) return;
        estadoGuardado.textContent = msg;
        estadoGuardado.hidden = false;
        setTimeout(() => { estadoGuardado.hidden = true; }, 3500);
    }

    function cargarDisenosGuardados() {
        try {
            const raw = localStorage.getItem(STORAGE_DISENOS);
            const arr = raw ? JSON.parse(raw) : [];
            return Array.isArray(arr) ? arr : [];
        } catch {
            return [];
        }
    }

    function renderizarGuardados() {
        if (!listaGuardados) return;
        const clienta = obtenerClientaRegistrada();
        const tel = clienta ? (clienta.telefono || '') : '';
        const todos = cargarDisenosGuardados().filter((d) => !tel || d.telefono === tel);
        listaGuardados.replaceChildren();

        if (!todos.length) {
            const p = document.createElement('p');
            p.style.color = 'var(--gris)';
            p.style.fontSize = '0.9rem';
            p.textContent = 'Todavía no ha guardado diseños. Cuando cree uno, toque "Guardar en mi perfil".';
            listaGuardados.appendChild(p);
            return;
        }

        todos.forEach((item) => {
            const card = document.createElement('div');
            card.className = 'card-guardado';

            const img = document.createElement('img');
            img.src = item.imagen;
            img.alt = item.nombre;

            const strong = document.createElement('strong');
            strong.textContent = item.nombre;

            const acc = document.createElement('div');
            acc.className = 'acciones-g';

            const btnCargar = document.createElement('button');
            btnCargar.type = 'button';
            btnCargar.textContent = 'Abrir';
            btnCargar.addEventListener('click', () => {
                if (item.snapshot) {
                    estado.forma = item.snapshot.forma;
                    estado.largo = item.snapshot.largo;
                    estado.unas = JSON.parse(JSON.stringify(item.snapshot.unas));
                    sincronizarUI();
                    dibujarMano();
                    actualizarAsesoria();
                    mostrarAvisoGuardado('Diseño cargado en la mano interactiva.');
                }
            });

            const btnBorrar = document.createElement('button');
            btnBorrar.type = 'button';
            btnBorrar.textContent = 'Borrar';
            btnBorrar.addEventListener('click', () => {
                const restantes = cargarDisenosGuardados().filter((x) => x.id !== item.id);
                localStorage.setItem(STORAGE_DISENOS, JSON.stringify(restantes));
                renderizarGuardados();
            });

            acc.append(btnCargar, btnBorrar);
            card.append(img, strong, acc);
            listaGuardados.appendChild(card);
        });
    }

    const btnGuardar = document.getElementById('btn-guardar-diseno');
    if (btnGuardar) {
        btnGuardar.addEventListener('click', () => {
            if (!canvas) return;
            const clienta = obtenerClientaRegistrada();
            const info = generarResumenYAsesoria();
            const imagen = canvas.toDataURL('image/png');
            const lista = cargarDisenosGuardados();
            lista.unshift({
                id: `dis-${Date.now()}`,
                telefono: clienta ? clienta.telefono : '',
                nombre: `${info.servicio} · ${estado.forma}`,
                imagen,
                snapshot: { forma: estado.forma, largo: estado.largo, unas: JSON.parse(JSON.stringify(estado.unas)) }
            });
            try {
                localStorage.setItem(STORAGE_DISENOS, JSON.stringify(lista.slice(0, 6)));
                renderizarGuardados();
                mostrarAvisoGuardado('Diseño guardado en su perfil.');
            } catch {
                mostrarAvisoGuardado('No fue posible guardar en este navegador.');
            }
        });
    }

    const btnDescargar = document.getElementById('btn-descargar-diseno');
    if (btnDescargar) {
        btnDescargar.addEventListener('click', () => {
            if (!canvas) return;
            const a = document.createElement('a');
            a.download = 'mi-diseno-maoli.png';
            a.href = canvas.toDataURL('image/png');
            a.click();
        });
    }

    const btnAgendarDiseno = document.getElementById('btn-agendar-diseno');
    if (btnAgendarDiseno) {
        btnAgendarDiseno.addEventListener('click', () => {
            const info = generarResumenYAsesoria();
            try {
                if (canvas) {
                    localStorage.setItem('maoli_diseno_creado', JSON.stringify({
                        servicio: info.servicio,
                        resumen: info.resumenTexto,
                        imagen: canvas.toDataURL('image/png')
                    }));
                }
            } catch {
                // Silencioso si excede cuota
            }
            const url = `reservar.html?servicio=${encodeURIComponent(info.servicio)}&estilo=${encodeURIComponent('Diseño personalizado con referencia')}&diseno=${encodeURIComponent(info.resumenTexto)}`;
            window.location.href = url;
        });
    }

    const btnReiniciar = document.getElementById('btn-reiniciar-mano');
    if (btnReiniciar) {
        btnReiniciar.addEventListener('click', () => {
            estado.forma = 'almendrada';
            estado.largo = 'media';
            estado.aplicarATodas = true;
            estado.unas = Array.from({ length: 5 }, crearUnaPorDefecto);
            sincronizarUI();
            dibujarMano();
            actualizarAsesoria();
        });
    }

    sincronizarUI();
    verificarAcceso();
});

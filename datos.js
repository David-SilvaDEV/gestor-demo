// Datos inventados: ninguna de estas personas existe.
const DIA = 864e5;
const PROPIO = 'Nilo Sur'; // nombre artístico del dueño, que también graba
const persona0 = (id, n, a, d, x = {}) => ({ id, n, a, d, tel: '', mail: '', ig: '', ciudad: '', e: '', ev: '', h: [], k: [], ant: [], cal: [], ...x });
const iso = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };

// Fases en el orden en que se trabajan. Se propone al crear: encargado y lugar.
const FASES = {
  comp: ['Composición', 1, ''], arr: ['Arreglos', 3, ''], pista: ['Pista', 2, 'Estación del productor'], inst: ['Instrumentos', 3, 'Estudio'],
  voz: ['Voces', 1, 'Estudio'], mez: ['Mezcla', 1, 'Estudio'], mas: ['Máster', 1, 'Estudio'], ent: ['Entrega', 1, ''],
};
const LUGARES = ['Estudio', 'Estación del productor', 'Otro lugar'];
const SERVICIOS = [
  ['comp', 'Composición', ['comp']], ['arr', 'Arreglos', ['arr']], ['pista', 'Pista', ['pista']],
  ['inst', 'Grabación de instrumentos', ['inst']], ['voz', 'Grabación de voces', ['voz']], ['mm', 'Mezcla y mastering', ['mez', 'mas']],
];
const PRECIO_BASE = 1200000;
const ENTREGA = {
  full: ['Canción en WAV', 'Canción en MP3', 'Instrumental en WAV', 'Instrumental en MP3', 'Versión solo con coros', 'Versión con la voz principal bajita', 'Versión para YouTube', 'Versión para Spotify'],
  mezcla: ['Canción en WAV', 'Canción en MP3', 'Versión para YouTube', 'Versión para Spotify'],
  pieza: ['Pieza en WAV', 'Pieza en MP3'],
};
// Qué puede hacer cada rol. "propias" = solo ve las fases que tiene asignadas.
const ROLES = {
  dueno: { n: 'Dueño', dinero: 1, docs: 1, contactos: 1, aprueba: 1, califica: 1, agenda: 1, espacios: 1, crea: 1, asigna: 1, precio: 1 },
  admin: { n: 'Administrativo', califica: 1, agenda: 1, dinero: 1, docs: 1, contactos: 1 },
  productor: { n: 'Productor', propias: 1, trabaja: 1, propone: 1 },
};
const EQUIPO = [
  { id: 1, n: 'Simón Duarte', rol: 'dueno', d: 'Grabación, mezcla y máster' },
  { id: 2, n: 'Elian Vega', rol: 'productor', d: 'Pistas' },
  { id: 3, n: 'Nora Gil', rol: 'productor', d: 'Instrumentos y arreglos' },
  { id: 5, n: 'Paula Mejía', rol: 'admin', d: 'Pagos y documentos' },
];

// con = fase anterior con la que corre a la vez; vacío, espera a que termine todo lo anterior.
function armarFases(claves) {
  return Object.keys(FASES).filter(k => claves.includes(k) || k === 'ent').map(k => ({ k, st: 'pend', enc: [FASES[k][1]], lug: FASES[k][2], con: '', esp: '', nota: '' }));
}
function armarCancion(id, n, claves, lista, hechas = 0, actual, extra = {}) {
  const f = armarFases(claves);
  f.forEach((x, i) => { if (i < hechas) x.st = 'ok'; });
  if (actual && f[hechas]) Object.assign(f[hechas], actual);
  const L = ENTREGA[lista];
  return { id, n, f, ent: L.map(t => [t, hechas >= f.length]), mez: [], due: '', ...extra };
}
const aLaVez = (c, k, con, st) => { Object.assign(c.f.find(f => f.k === k), { con, st }); return c; };
function semilla() {
  const T = ['pista', 'voz', 'mez', 'mas'], C = armarCancion;
  return {
    v: 1, n: 100, rec: 19,
    agenda: [
      { id: 91, tipo: 'sesion', p: 1, c: 11, k: 'voz', t: '', f: iso(), a: 900, z: 1080, lug: 'Estudio', w: [1], conf: 1 },
      { id: 92, tipo: 'sesion', p: 1, c: 11, k: 'pista', t: '', f: iso(), a: 900, z: 1140, lug: 'Estación del productor', w: [2], conf: 1 },
      { id: 93, tipo: 'sesion', p: 4, c: 41, k: 'voz', t: '', f: iso(2), a: 840, z: 960, lug: 'Estudio', w: [1], conf: 0 },
      { id: 94, tipo: 'sesion', p: 6, c: 62, k: 'pista', t: '', f: iso(5), a: 600, z: 840, lug: 'Estudio', w: [2], conf: 1, mov: [{ f: iso(3), a: 600, z: 840, m: 'El estudio estaba cerrado.' }] },
      { id: 95, tipo: 'sesion', reu: 1, gs: [], p: 0, c: 0, k: '', t: 'Revisar las pistas pendientes', f: iso(4), a: 1020, z: 1080, lug: 'Estudio', w: [1, 2], conf: 1 },
      { id: 96, tipo: 'sesion', reu: 1, gs: [8], p: 0, c: 0, k: '', t: 'Conocer su proyecto', f: iso(1), a: 900, z: 930, lug: 'Videollamada', w: [1], conf: 0 },
      { id: 97, tipo: 'sesion', reu: 1, gs: [], prop: 2, p: 0, c: 0, k: '', t: 'Escuchar dos versiones de la pista', f: iso(6), a: 960, z: 1020, lug: 'Videollamada', w: [1, 2], conf: 0 },
      { id: 81, tipo: 'libre', f: iso(2), a: 840, z: 1140, t: '' }, { id: 82, tipo: 'libre', f: iso(5), a: 540, z: 1080, t: '' }, { id: 83, tipo: 'libre', f: iso(9), a: 840, z: 1080, t: '' },
      { id: 84, tipo: 'ocupado', f: iso(1), a: 480, z: 720, t: 'Diligencia' }, { id: 85, tipo: 'bloqueo', f: iso(3), a: 480, z: 1080, t: 'Pintura de la cabina' },
    ],
    // Una sola ficha por persona. cli, pro y col dicen en qué listas aparece.
    gente: [
      persona0(1, 'Mariana Solano Ruiz', 'Marea', 'Cantante', { cli: 1, e: 'activo', ev: 'Excelente', tel: '300 000 0001', mail: 'marea@ejemplo.com', ig: '@marea.ejemplo', ciudad: 'Medellín',
        h: [[iso(-1), 'WhatsApp', 'Pidió subir un poco la voz en el segundo tema.', 'Inició el cliente'], [iso(-8), 'Reunión', 'Escuchamos referencias en el estudio.', 'Inició Deities'], [iso(-9), 'Pago', 'Abonó $360.000 a Luz de enero.', 'Automático'], [iso(-10), 'Cortesía', 'Voces de Luz de enero, por $240.000.', 'Automático'], [iso(-10), 'Proyecto', 'Se creó Luz de enero.', 'Automático']],
        k: [['Laura Peña', 'Mánager', '300 000 0009']], ant: [['Voces para demo', 'Estudio', 'Terminado', iso(-87)]] }),
      persona0(2, 'Andrés Cifuentes', 'Cifu', 'Cantante', { cli: 1, e: 'reactivar', ev: 'Bueno', tel: '300 000 0002', ig: '@cifu.ejemplo',
        h: [[iso(-34), 'Llamada', 'Quedó de enviar la voz guía.', 'Inició Deities'], [iso(-35), 'Proyecto', 'Se creó Nadie contesta.', 'Automático']], ant: [['Grabación de guitarras', 'Estudio', 'Terminado', iso(-60)]] }),
      persona0(3, 'Colectivo Bruma S.A.S.', 'Bruma', 'Empresa', { cli: 1, e: 'activo', ev: 'Regular', mail: 'hola@bruma.ejemplo', ciudad: 'Bogotá',
        h: [[iso(-3), 'Correo', 'Preguntaron por la fecha de entrega.', 'Inició el cliente'], [iso(-16), 'Pago', 'Abonó $240.000 a Cobertizo.', 'Automático']],
        k: [['Laura Peña', 'Representante', '300 000 0009'], ['Iván Rey', 'Contador', '']], ant: [['Jingle', 'Estudio', 'Terminado', iso(-150)]] }),
      persona0(4, 'Samuel Ortega', 'Sao', 'Cantante', { cli: 1, e: 'sello', ev: 'Excelente', tel: '300 000 0004', ig: '@sao.ejemplo', h: [[iso(-6), 'Llamada', 'Definimos el orden de las canciones.', 'Inició Deities']] }),
      persona0(5, 'Valentina Páez', '', 'Compositora', { cli: 1, e: 'activo', tel: '300 000 0005', h: [[iso(-12), 'WhatsApp', 'Aprobó la segunda mezcla.', 'Inició el cliente'], [iso(-18), 'Pago', 'Abonó $420.000 a Función final.', 'Automático']] }),
      persona0(6, 'Julián Mora', 'JM', 'Rapero', { cli: 1, e: 'inactivo', ev: 'Bueno', tel: '300 000 0006', h: [[iso(-160), 'Reunión', 'Recogió los archivos finales.', 'Inició el cliente']], ant: [['Beat y grabación', 'Estudio', 'Terminado', iso(-163)]] }),
      persona0(7, 'Ricardo Nieto', 'Niet0', 'DJ', { cli: 1, e: 'suspendido', ev: 'Muy difícil', h: [[iso(-67), 'Estado', 'Suspendido. Motivo: canceló con el trabajo hecho.', 'Automático'], [iso(-69), 'Llamada', 'Canceló el remix.', 'Inició el cliente']], ant: [['Remix', 'Estudio', 'Cancelado', iso(-69)]] }),
      persona0(8, 'Lucía Herrán', '', 'Cantante', { pro: 1, tel: '300 000 0010' }),
      persona0(9, 'Mateo Quiroga', 'Quiro', 'Artista', { col: 1, tel: '300 000 0011', mail: 'quiro@ejemplo.com', cal: [{ p: 0, v: 'Excelente', t: 'Llega preparado y cumple las fechas.', f: iso(-40) }] }),
      persona0(10, 'Sara Lemos', '', 'Coros', { col: 1, tel: '300 000 0012', cal: [{ p: 0, v: 'Bueno', t: '', f: iso(-70) }] }),
      persona0(11, 'Iván Tello', 'Telúrico', 'Productor', { col: 1, tel: '300 000 0013' }),
    ],
    pro: [
      { id: 1, n: 'Luz de enero', tipo: 'Sencillo', de: 'Estudio', asume: 'Cliente', cli: 1, art: 'Marea', precio: 1200000, regalos: [['voz', 240000]], motivo: '', due: iso(12), col: [[10, 'Coros']],
        can: [aLaVez(C(11, 'Luz de enero', T, 'full', 0, { st: 'proc' }), 'voz', 'pista', 'proc')],
        abonos: [{ id: 1, v: 360000, f: iso(-9), m: 'Nequi', r: 'DEI-2026-0016' }],
        pagos: [{ w: 2, v: 250000, p: 125000 }], gastos: [],
        docs: [['Contrato', 'Contrato de producción', '', iso(-10)]], trab: [['Letra y referencia', '', iso(-9)]] },
      { id: 2, n: 'Norte propio', tipo: 'EP', de: 'Sello', asume: 'Disquera', cli: 4, art: 'Sao', precio: 0, motivo: '', due: iso(38), col: [[9, 'Artista invitado']],
        can: [C(21, 'Mapa', T, 'full', 4, { st: 'proc' }, { mez: [['Primera mezcla', iso(-14), false], ['Voz más adelante', iso(-11), true]] }), C(22, 'Quinto piso', T, 'full', 0, { st: 'aprobar' }), C(23, 'Tarde o nunca', T, 'full', 0, { st: 'proc' }), C(24, 'Norte propio', T, 'full')],
        abonos: [], pagos: [{ w: 2, v: 900000, p: 450000 }], gastos: [['Transporte de equipos', 100000, 'Compañía', iso(-20)]],
        docs: [['Contrato', 'Acuerdo con el artista', '', iso(-30)]], trab: [['Guías de voz', '', iso(-18)]] },
      { id: 3, n: 'Cobertizo', tipo: 'Pieza comercial', de: 'Estudio', asume: 'Cliente', cli: 3, art: 'Bruma', precio: 480000, motivo: '', due: iso(-3), col: [], uso: 'Radio local, 30 segundos',
        can: [C(31, 'Cobertizo', ['comp', 'pista', 'voz', 'mez'], 'pieza', 2, { st: 'proc' })],
        abonos: [{ id: 2, v: 240000, f: iso(-16), m: 'Transferencia', r: 'DEI-2026-0014' }], pagos: [{ w: 2, v: 90000, p: 90000 }], gastos: [],
        docs: [['Factura', 'Factura del anticipo', '', iso(-16)]], trab: [] },
      { id: 4, n: 'Nadie contesta', tipo: 'Sencillo', de: 'Estudio', asume: 'Cliente', cli: 2, art: 'Cifu', precio: 950000, motivo: 'Rebaja', due: iso(20), col: [[11, 'Coproductor']],
        can: [C(41, 'Nadie contesta', ['pista', 'inst', 'voz', 'mez', 'mas'], 'full', 0, { st: 'espera', esp: 'Voz guía' })],
        abonos: [], pagos: [{ w: 2, v: 250000, p: 0 }, { w: 3, v: 120000, p: 0 }], gastos: [], docs: [], trab: [] },
      { id: 5, n: 'Volver temprano', tipo: 'Sencillo', de: 'Estudio', asume: 'Propio', cli: 0, art: PROPIO, precio: 0, motivo: '', due: iso(25), col: [],
        can: [C(51, 'Volver temprano', T, 'full', 2, { st: 'proc' }, { mez: [['Primera mezcla', iso(-2), false]] })],
        abonos: [], pagos: [{ w: 2, v: 150000, p: 150000 }], gastos: [['Fotografía de portada', 50000, 'Compañía', iso(-5)]], docs: [], trab: [] },
      { id: 6, n: 'Ciudad en pausa', tipo: 'Álbum', de: 'Sello', asume: 'Propio', cli: 0, art: PROPIO, precio: 0, motivo: '', due: iso(90), col: [[9, 'Compositor']],
        can: [C(61, 'Semáforo', ['comp', ...T], 'full', 3, { st: 'espera', esp: 'Grabar los coros' }), C(62, 'Balcón', ['comp', ...T], 'full', 1, { st: 'proc' }), C(63, 'Última ruta', ['comp', ...T], 'full', 1), C(64, 'Domingo', ['comp', ...T], 'full', 0, { st: 'proc' }), C(65, 'Luces afuera', ['comp', ...T], 'full')],
        abonos: [], pagos: [{ w: 2, v: 750000, p: 200000 }], gastos: [['Cuerdas y baquetas', 85000, 'Mi bolsillo', iso(-12)]], docs: [], trab: [] },
      { id: 7, n: 'Para el grado', tipo: 'Sencillo', de: 'Estudio', asume: 'Cortesía', cli: 8, art: 'Lucía Herrán', precio: 0, motivo: '', due: iso(30), col: [],
        can: [C(71, 'Para el grado', T, 'full')], abonos: [], pagos: [], gastos: [], docs: [], trab: [] },
      { id: 8, n: 'Función final', tipo: 'Sencillo', de: 'Estudio', asume: 'Cliente', cli: 5, art: 'Valentina Páez', precio: 420000, motivo: '', due: iso(-6), col: [[10, 'Coros']],
        can: [C(81, 'Función final', ['mez', 'mas'], 'mezcla', 3, null, { mez: [['Primera mezcla', iso(-15), false], ['Menos reverberación', iso(-12), true]] })],
        abonos: [{ id: 3, v: 420000, f: iso(-18), m: 'Efectivo', r: 'DEI-2026-0013' }], pagos: [], gastos: [], docs: [['Factura', 'Recibo del pago completo', '', iso(-18)]], trab: [] },
    ],
  };
}

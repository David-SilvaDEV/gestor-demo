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
// Con estos servicios empieza la demostración; después mandan los de S.serv, que se editan en Finanzas.
// k = fases que agrega, v = lo que paga el cliente, c = lo que le cuesta al estudio. Un paquete lleva "de" en vez de k: es un precio especial por varios juntos.
const SERVICIOS = () => [
  { id: 'comp', n: 'Composición', k: ['comp'], v: 250000, c: 0 }, { id: 'arr', n: 'Arreglos', k: ['arr'], v: 200000, c: 120000 }, { id: 'pista', n: 'Pista', k: ['pista'], v: 600000, c: 250000 },
  { id: 'inst', n: 'Grabación de instrumentos', k: ['inst'], v: 180000, c: 120000 }, { id: 'voz', n: 'Grabación de voces', k: ['voz'], v: 240000, c: 0 }, { id: 'mez', n: 'Mezcla', k: ['mez'], v: 300000, c: 0 }, { id: 'mas', n: 'Máster', k: ['mas'], v: 160000, c: 0 },
  { id: 'mm', n: 'Mezcla y máster', de: ['mez', 'mas'], v: 420000 }, { id: 'full', n: 'Producción completa', de: ['pista', 'voz', 'mez', 'mas'], v: 1200000 },
];
const ENTREGA = {
  full: ['Canción en WAV', 'Canción en MP3', 'Instrumental en WAV', 'Instrumental en MP3', 'Versión solo con coros', 'Versión con la voz principal bajita', 'Versión para YouTube', 'Versión para Spotify'],
  mezcla: ['Canción en WAV', 'Canción en MP3', 'Versión para YouTube', 'Versión para Spotify'],
  pista: ['Pista en WAV', 'Pista en MP3'],
  pieza: ['Pieza en WAV', 'Pieza en MP3'],
  otro: ['Archivo final'],
};
// Portadas de ejemplo, dibujadas con dos colores.
const PORTADA = (a, z) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${a}"/><circle cx="50" cy="62" r="24" fill="${z}"/><path d="M0 66h100v34H0z" fill="${a}"/><path d="M22 74h56M30 82h40M38 90h24" stroke="${z}" stroke-width="2.500"/></svg>`);
// Roles. "da" es lo que trae cada uno; el dueño prende o apaga cosas a cada persona (w.perm). Los permisos finales salen de permisos() en trabajadores.js.
const ROLES = {
  dueno: { n: 'Dueño', t: 'Ve y decide todo.', da: {} },
  admin: { n: 'Administrativo', t: 'Clientes, cobros, gastos y documentos.', da: { todo: 1, contactos: 1, dinero: 1, docs: 1, califica: 1, agenda: 1, propone: 1, plantillas: 1, mispagos: 1, recursos: 1 } },
  productor: { n: 'Productor', t: 'Solo las fases que le asignes.', da: { propone: 1, mispagos: 1 } },
  manager: { n: 'Mánager', t: 'Proyectos y contratos de los artistas que le marques.', da: { propone: 1, vecon: 1, contratos: 1, plantillas: 1, mispagos: 1 } },
};
// roles = uno o varios. art = artistas que lleva un mánager: números de ficha, 0 para el dueño como artista, o 'sello'. lado = 'artista' si el mánager es del artista y no lo paga Deities. x = 1 si ya no está.
const persona1 = (id, n, roles, d, x = {}) => ({ id, n, roles, d, tel: '', mail: '', por: '', perm: {}, art: [], lado: '', est: [], h: [], fas: null, x: 0, ...x });
const EQUIPO0 = [
  persona1(1, 'Simón Duarte', ['dueno'], 'Grabación, mezcla y máster', { tel: '300 000 0020' }),
  persona1(2, 'Elian Vega', ['productor'], 'Pistas', { tel: '300 000 0021', est: [{ id: 1, v: 5, p: 2, c: 21, k: 'pista', t: 'La mandó antes de la fecha.', f: iso(-25), q: 1 }, { id: 2, v: 4, p: 3, c: 31, k: 'pista', t: '', f: iso(-8), q: 1 }] }),
  persona1(3, 'Nora Gil', ['productor'], 'Instrumentos y arreglos', { tel: '300 000 0022', est: [{ id: 3, v: 4, p: 0, c: 0, k: '', t: 'Muy buen sonido.', f: iso(-9), q: 1 }] }),
  persona1(5, 'Paula Mejía', ['admin'], 'Pagos y documentos', { tel: '300 000 0023', mail: 'paula@ejemplo.com' }),
  persona1(6, 'Laura Peña', ['manager'], 'Mánager de Marea', { tel: '300 000 0009', lado: 'artista', art: ['1'] }),
  persona1(7, 'Bruno Salas', ['manager'], 'Artistas del sello', { tel: '300 000 0024', art: ['sello'], est: [{ id: 4, v: 4, p: 0, c: 0, k: '', t: 'Responde rápido.', f: iso(-6), q: 5 }] }),
];
const AREAS = () => [{ id: 1, n: 'Producción', jefe: 0, w: [2, 3] }, { id: 2, n: 'Administración y artistas', jefe: 5, w: [5, 7] }];
// El equipo se guarda en S.equipo; EQUIPO apunta siempre a esas mismas fichas.
const EQUIPO = [...EQUIPO0];
function completarEquipo(s) {
  if (!s.equipo) {
    s.equipo = [...JSON.parse(JSON.stringify(EQUIPO0)), ...(s.equipox || []).map(w => persona1(w.id, w.n, [w.rol], w.d))]; s.areas = AREAS();
    // Ejemplos de lo nuevo, solo si los proyectos de ejemplo siguen ahí.
    const de = (id, n) => s.pro.find(p => p.id === id && p.n === n), f = (p, c, k) => p?.can.find(z => z.id === c)?.f.find(z => z.k === k), p1 = de(1, 'Luz de enero');
    if (p1) { p1.docs.push(['Contrato', 'Acuerdo de lanzamiento', '', iso(-1), 'rev', 6]); s.agenda.push({ id: 98, tipo: 'sesion', reu: 1, gs: [1], prop: 6, p: 1, c: 0, k: '', t: 'Planear el lanzamiento', f: iso(7), a: 660, z: 720, lug: 'Videollamada', w: [1, 6], conf: 0 }); }
    [[f(de(2, 'Norte propio'), 21, 'pista'), -25], [f(de(3, 'Cobertizo'), 31, 'pista'), -8, 1], [f(de(5, 'Volver temprano'), 51, 'pista'), -12], [f(de(10, 'Cuatro esquinas'), 101, 'pista'), -5]].forEach(([z, n, dev]) => { if (z?.st === 'ok') { z.env = z.f = z.f || iso(n); if (dev) z.dev = dev; } });
  }
  delete s.equipox;
  s.equipo.forEach(w => { for (const [k, v] of Object.entries(persona1(0, '', ['productor'], ''))) if (w[k] === undefined) w[k] = v; });
  s.plant = s.plant || [{ id: 1, n: 'Contrato de producción', d: 'Para clientes del estudio', u: '', f: iso(-20) }, { id: 2, n: 'Autorización de voz e imagen', d: 'Para artistas y colaboradores', u: '', f: iso(-20) }];
  EQUIPO.splice(0, EQUIPO.length, ...s.equipo);
}
// Si la persona de siempre ya no está, la fase queda a nombre del dueño.
const encDe = k => EQUIPO.some(w => w.id === FASES[k][1] && !w.x) ? FASES[k][1] : 1;

// con = fase anterior con la que corre a la vez; vacío, espera a que termine todo lo anterior.
function armarFases(claves) {
  return ordenFases().filter(k => claves.includes(k) || k === 'ent').map(k => ({ k, st: 'pend', enc: [encDe(k)], lug: FASES[k][2], con: '', esp: '', nota: '' }));
}
function armarCancion(id, n, claves, lista, hechas = 0, actual, extra = {}) {
  const f = armarFases(claves);
  f.forEach((x, i) => { if (i < hechas) x.st = 'ok'; });
  if (actual && f[hechas]) Object.assign(f[hechas], actual);
  const L = ENTREGA[lista];
  return { id, n, f, ent: L.map(t => [t, hechas >= f.length, '', hechas >= f.length ? 1 : 0]), mez: [], aud: [], cons: [], ton: '', bpm: 0, due: '', ...extra };
}
// Las fases que crea el dueño llevan su lugar en la cuarta casilla: antes de la mezcla o al final.
const ordenFases = () => { const l = Object.keys(FASES), nueva = p => l.filter(k => FASES[k][3] === p); return l.filter(k => !FASES[k][3]).flatMap(k => k === 'mez' ? [...nueva('antes'), k] : k === 'ent' ? [...nueva('final'), k] : [k]); };
const aLaVez = (c, k, con, st) => { Object.assign(c.f.find(f => f.k === k), { con, st }); return c; };
// Finanzas. Lo de los proyectos no se copia aquí: se lee de cada proyecto.
// o = de dónde salió: 'Compañía' es la caja del estudio. dev = 1 si el estudio debe devolverlo. x = 1 si se anuló.
function semillaFin() {
  const dia = (n, d) => { const h = new Date(), f = new Date(h.getFullYear(), h.getMonth() + n, d); return [f.getFullYear(), f.getMonth() + 1, d].map(x => String(x).padStart(2, '0')).join('-'); };
  const fijos = [
    { id: 1, n: 'Luz', tipo: 'De la casa', v: 180000, pct: 40, cada: 1, base: dia(-5, 12) }, { id: 2, n: 'Internet', tipo: 'De la casa', v: 95000, pct: 50, cada: 1, base: dia(-5, 5) },
    { id: 3, n: 'Efectos para mezclar', tipo: 'Suscripción', v: 62000, pct: 100, cada: 1, base: dia(-5, 20) }, { id: 4, n: 'Programa de grabación', tipo: 'Suscripción', v: 480000, pct: 100, cada: 12, base: iso(6) },
    { id: 5, n: 'Sueldo de Paula Mejía', tipo: 'Sueldo', w: 5, v: 200000, pct: 100, cada: 1, base: dia(-3, 28) },
  ];
  const gastos = [], luz = [176000, 191000, 168000, 183000, 172000];
  for (let n = -5; n <= 0; n++) for (const x of fijos.slice(0, 3)) {
    const f = dia(n, +x.base.slice(8)); if (f > iso() || (x.id === 1 && n === 0)) continue;
    const tot = x.id === 1 ? luz[n + 5] : x.v, casa = x.id !== 3;
    gastos.push({ id: gastos.length + 1, n: x.n, cat: 'fijo', fijo: x.id, ym: f.slice(0, 7), tot, v: Math.round(tot * x.pct / 100), f, o: casa && n % 2 ? 'Mi bolsillo' : 'Compañía', dev: 0, m: 'Transferencia' });
  }
  for (let n = -3; n <= 0; n++) { const f = dia(n, 28); if (f <= iso()) gastos.push({ id: 30 + n, n: 'Sueldo de Paula Mejía', cat: 'sue', w: 5, fijo: 5, ym: f.slice(0, 7), v: 200000, f, o: 'Compañía', dev: 0, m: 'Transferencia' }); }
  gastos.push(
    { id: 40, n: 'Cables y conectores', cat: 'oca', v: 85000, f: iso(-11), o: 'Compañía', dev: 0, m: 'Efectivo' }, { id: 41, n: 'Paneles para la cabina', cat: 'inv', v: 320000, f: iso(-52), o: 'Mi bolsillo', dev: 1, m: '' },
    { id: 42, n: 'Cena', cat: 'rel', con: 'Mateo Quiroga', para: 'Hablar de una colaboración', v: 74000, f: iso(-7), o: 'Compañía', dev: 0, m: 'Transferencia', cli: 0 },
    { id: 43, n: 'Café', cat: 'rel', con: 'Compositores de la ciudad', para: 'Que conozcan el estudio', v: 38000, f: iso(-45), o: 'Compañía', dev: 0, m: 'Efectivo', cli: 5 },
    { id: 44, n: 'Sesión de fotos', cat: 'art', art: '4', sub: 'Fotos y video', v: 160000, f: iso(-19), o: 'Mi bolsillo', dev: 0, m: '' });
  return {
    v: 1, ini: { c: 1300000, e: 250000 }, tope: 150000, fijos, gastos,
    // tipo: ingreso | aporte | retiro | devol | ajuste
    mov: [
      { id: 1, tipo: 'ingreso', n: 'Beat y grabación', g: 6, v: 650000, f: iso(-163), m: 'Transferencia', r: 'DEI-2026-0009' }, { id: 2, tipo: 'ingreso', n: 'Jingle', g: 3, v: 480000, f: iso(-150), m: 'Transferencia', r: 'DEI-2026-0010' },
      { id: 3, tipo: 'ingreso', n: 'Voces para demo', g: 1, v: 240000, f: iso(-87), m: 'Nequi', r: 'DEI-2026-0011' }, { id: 4, tipo: 'ingreso', n: 'Grabación de guitarras', g: 2, v: 360000, f: iso(-60), m: 'Efectivo', r: 'DEI-2026-0012' },
      { id: 5, tipo: 'retiro', n: '', v: 100000, f: iso(-14), m: 'Efectivo' },
    ],
    // Trabajos por prestación de servicios que no son de un proyecto.
    trab: [{ id: 1, w: 3, n: 'Afinar los instrumentos del estudio', v: 120000, p: 60000, hs: [{ v: 60000, f: iso(-9), m: 'Transferencia', o: 'Compañía' }] }],
    // dir: favor (le deben al estudio) | contra (el estudio debe). caja = 1 si fue plata prestada que pasó por la caja.
    deudas: [
      { id: 1, dir: 'favor', q: 'Mateo Quiroga', g: 9, n: 'Préstamo para transporte', v: 60000, f: iso(-25), ven: iso(8), caja: 1, m: 'Efectivo', pag: [{ v: 20000, f: iso(-4), m: 'Efectivo', r: 'DEI-2026-0019' }] },
      { id: 2, dir: 'contra', q: 'Tienda de audio', g: 0, n: 'Audífonos a cuotas', v: 300000, f: iso(-40), ven: iso(4), caja: 0, m: '', pag: [{ v: 150000, f: iso(-26), m: 'Transferencia', o: 'Compañía', dev: 0 }] },
    ],
  };
}
function semilla() {
  const T = ['pista', 'voz', 'mez', 'mas'], C = armarCancion;
  return {
    v: 1, n: 120, rec: 19,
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
        h: [[iso(-1), 'WhatsApp', 'Pidió subir un poco la voz en el segundo tema.', 'Inició el cliente'], [iso(-8), 'Reunión', 'Escuchamos referencias en el estudio.', 'Inició Deities'], [iso(-9), 'Pago', 'Abonó $360.000 a Luz de enero.', 'Automático'], [iso(-10), 'Cortesía', 'Voces de Luz de enero, por $240.000.', 'Automático'], [iso(-10), 'Proyecto', 'Se creó Luz de enero.', 'Automático'], [iso(-12), 'Pago', 'Abonó $475.000 a Mar adentro.', 'Automático']],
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
      { id: 1, n: 'Luz de enero', tipo: 'Sencillo', de: 'Estudio', asume: 'Cliente', cli: 1, art: 'Marea', precio: 1200000, regalos: [['voz', 240000]], motivo: '', due: iso(12), por: PORTADA('#3a2a5c', '#e8a15a'), col: [[10, 'Coros']],
        can: [aLaVez(C(11, 'Luz de enero', T, 'full', 0, { st: 'proc' }, { ton: 'Re menor', bpm: 92, aud: [{ id: 1, k: 'pista', n: 'Pista, primera idea', u: '', f: iso(-3), w: 2 }, { id: 2, k: 'voz', n: 'Voz guía', u: '', f: iso(-9), w: 1 }] }), 'voz', 'pista', 'proc')],
        abonos: [{ id: 1, v: 360000, f: iso(-9), m: 'Nequi', r: 'DEI-2026-0016' }],
        pagos: [{ w: 2, v: 250000, p: 125000, hs: [{ v: 125000, f: iso(-8), m: 'Transferencia', o: 'Compañía' }] }], gastos: [],
        docs: [['Contrato', 'Contrato de producción', '', iso(-10)]], trab: [['Letra y referencia', '', iso(-9)]] },
      { id: 2, n: 'Norte propio', tipo: 'EP', de: 'Sello', asume: 'Disquera', cli: 4, art: 'Sao', precio: 0, motivo: '', due: iso(38), por: PORTADA('#12403f', '#d9c48f'), col: [[9, 'Artista invitado']],
        can: [C(21, 'Mapa', T, 'full', 4, { st: 'proc' }, { mez: [['Primera mezcla', iso(-14), false], ['Voz más adelante', iso(-11), true]], ton: 'La menor', bpm: 104, ent: ENTREGA.full.map((t, i) => [t, i < 3, '', 0]) }), C(22, 'Quinto piso', T, 'full', 0, { st: 'aprobar' }), C(23, 'Tarde o nunca', T, 'full', 0, { st: 'proc' }), C(24, 'Norte propio', T, 'full')],
        abonos: [], pagos: [{ w: 2, v: 900000, p: 450000, hs: [{ v: 225000, f: iso(-29), m: 'Transferencia', o: 'Compañía', c: 21 }, { v: 225000, f: iso(-21), m: 'Transferencia', o: 'Compañía', c: 22 }] }], gastos: [['Transporte de equipos', 100000, 'Compañía', iso(-20)], ['Coros invitados', 80000, 'Compañía', iso(-13), 0, 'Efectivo', 21]],
        docs: [['Contrato', 'Acuerdo con el artista', '', iso(-30)]], trab: [['Guías de voz', '', iso(-18)]] },
      { id: 3, n: 'Cobertizo', tipo: 'Pieza comercial', de: 'Estudio', asume: 'Cliente', cli: 3, art: 'Bruma', precio: 480000, motivo: '', due: iso(-3), col: [], uso: 'Radio local, 30 segundos',
        can: [C(31, 'Cobertizo', ['comp', 'pista', 'voz', 'mez'], 'pieza', 2, { st: 'proc' })],
        abonos: [{ id: 2, v: 240000, f: iso(-16), m: 'Transferencia', r: 'DEI-2026-0014' }], pagos: [{ w: 2, v: 90000, p: 90000, hs: [{ v: 45000, f: iso(-15), m: 'Transferencia', o: 'Compañía' }, { v: 45000, f: iso(-6), m: 'Efectivo', o: 'Compañía' }] }], gastos: [],
        docs: [['Factura', 'Factura del anticipo', '', iso(-16)]], trab: [] },
      { id: 4, n: 'Nadie contesta', tipo: 'Sencillo', de: 'Estudio', asume: 'Cliente', cli: 2, art: 'Cifu', precio: 950000, motivo: 'Rebaja', due: iso(20), col: [[11, 'Coproductor']],
        can: [C(41, 'Nadie contesta', ['pista', 'inst', 'voz', 'mez', 'mas'], 'full', 0, { st: 'espera', esp: 'Voz guía' })],
        abonos: [], pagos: [{ w: 2, v: 250000, p: 0 }, { w: 3, v: 120000, p: 0 }], gastos: [], docs: [], trab: [] },
      { id: 5, n: 'Volver temprano', tipo: 'Sencillo', de: 'Estudio', asume: 'Propio', cli: 0, art: PROPIO, precio: 0, motivo: '', due: iso(25), col: [],
        can: [C(51, 'Volver temprano', T, 'full', 2, { st: 'proc' }, { mez: [['Primera mezcla', iso(-2), false]] })],
        abonos: [], pagos: [{ w: 2, v: 150000, p: 150000, hs: [{ v: 75000, f: iso(-33), m: 'Transferencia', o: 'Mi bolsillo' }, { v: 75000, f: iso(-10), m: 'Transferencia', o: 'Mi bolsillo' }] }], gastos: [['Fotografía de portada', 50000, 'Compañía', iso(-5)]], docs: [], trab: [] },
      { id: 6, n: 'Ciudad en pausa', tipo: 'Álbum', de: 'Sello', asume: 'Propio', cli: 0, art: PROPIO, precio: 0, motivo: '', due: iso(90), col: [[9, 'Compositor']],
        can: [C(61, 'Semáforo', ['comp', ...T], 'full', 3, { st: 'espera', esp: 'Grabar los coros' }), C(62, 'Balcón', ['comp', ...T], 'full', 1, { st: 'proc' }), C(63, 'Última ruta', ['comp', ...T], 'full', 1), C(64, 'Domingo', ['comp', ...T], 'full', 0, { st: 'proc' }), C(65, 'Luces afuera', ['comp', ...T], 'full')],
        abonos: [], pagos: [{ w: 2, v: 750000, p: 200000, hs: [{ v: 200000, f: iso(-48), m: 'Transferencia', o: 'Mi bolsillo', c: 61 }] }], gastos: [['Cuerdas y baquetas', 85000, 'Mi bolsillo', iso(-12)]], docs: [], trab: [] },
      { id: 7, n: 'Para el grado', tipo: 'Sencillo', de: 'Estudio', asume: 'Cortesía', cli: 8, art: 'Lucía Herrán', precio: 0, motivo: '', due: iso(30), col: [],
        can: [C(71, 'Para el grado', T, 'full')], abonos: [], pagos: [], gastos: [], docs: [], trab: [] },
      { id: 8, n: 'Función final', tipo: 'Sencillo', de: 'Estudio', asume: 'Cliente', cli: 5, art: 'Valentina Páez', precio: 420000, motivo: '', due: iso(-6), col: [[10, 'Coros']],
        can: [C(81, 'Función final', ['mez', 'mas'], 'mezcla', 3, null, { mez: [['Primera mezcla', iso(-15), false], ['Menos reverberación', iso(-12), true]], ton: 'Sol mayor', bpm: 78, cons: [{ f: iso(-9), a: 'Valentina Páez', m: 'WhatsApp', u: '', debe: 0, l: ENTREGA.mezcla.map(t => [t, '']) }] })],
        abonos: [{ id: 3, v: 420000, f: iso(-18), m: 'Efectivo', r: 'DEI-2026-0013' }], pagos: [], gastos: [], docs: [['Factura', 'Recibo del pago completo', '', iso(-18)]], trab: [] },
      { id: 9, n: 'Mar adentro', tipo: 'Sencillo', de: 'Estudio', asume: 'Cliente', cli: 1, art: 'Marea', precio: 950000, regalos: [], motivo: '', due: iso(3), por: PORTADA('#0e2f4f', '#7fc4c9'), col: [],
        can: [C(91, 'Mar adentro', ['voz', 'mez', 'mas'], 'mezcla', 3, null, { mez: [['Primera mezcla', iso(-7), false], ['Más peso abajo', iso(-5), false], ['Coros más atrás', iso(-4), false], ['Voz un poco más clara', iso(-2), true]], ton: 'Fa# menor', bpm: 120, ent: ENTREGA.mezcla.map((t, i) => [t, i < 3, '', 0]) })],
        abonos: [{ id: 4, v: 475000, f: iso(-12), m: 'Transferencia', r: 'DEI-2026-0015' }], pagos: [], gastos: [], docs: [['Contrato', 'Acuerdo de grabación', '', iso(-13)]], trab: [['Letra', '', iso(-13)]] },
      // EP con servicios distintos en cada canción. v = precio de la canción; el c de un abono dice a cuál va.
      { id: 10, n: 'Cuatro esquinas', tipo: 'EP', de: 'Estudio', asume: 'Cliente', cli: 5, art: 'Valentina Páez', precio: 2680000, regalos: [], motivo: '', due: iso(26), por: PORTADA('#4a1f2b', '#e3b7a0'), col: [],
        can: [C(101, 'Esquina azul', ['pista'], 'pista', 1, null, { v: 600000, ton: 'Do mayor', bpm: 100, ent: ENTREGA.pista.map(t => [t, true, '', 0]) }), C(102, 'Paso de cebra', ['mez'], 'mezcla', 0, { st: 'proc' }, { v: 300000 }), C(103, 'Farol', ['mas'], 'mezcla', 1, null, { v: 160000, ent: ENTREGA.mezcla.map((t, i) => [t, i < 2, '', 0]) }), C(104, 'Media cuadra', ['mez', 'mas'], 'mezcla', 0, null, { v: 420000 }), C(105, 'Cuatro esquinas', T, 'full', 0, { st: 'proc' }, { v: 1200000 })],
        abonos: [{ id: 5, v: 600000, f: iso(-7), m: 'Transferencia', r: 'DEI-2026-0017', c: 101 }, { id: 6, v: 300000, f: iso(-4), m: 'Nequi', r: 'DEI-2026-0018' }], pagos: [{ w: 2, v: 500000, p: 250000, hs: [{ v: 250000, f: iso(-6), m: 'Transferencia', o: 'Compañía', c: 101 }] }], gastos: [], docs: [['Contrato', 'Acuerdo del EP', '', iso(-8)]], trab: [] },
    ],
  };
}

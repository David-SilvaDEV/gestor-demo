// iPhone anteriores a iOS 15.4: la ventana <dialog> no existe, se imita.
{ const d = document.getElementById('dlg');
  if (!d.showModal) {
    const t = document.createElement('div'); t.className = 'telon'; d.classList.add('viejo');
    Object.defineProperty(d, 'open', { get: () => d.hasAttribute('open') });
    d.showModal = () => { d.before(t); d.setAttribute('open', ''); d.scrollTop = 0; };
    d.close = () => { t.remove(); d.removeAttribute('open'); };
    t.onclick = () => d.close();
  } }
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const plata = n => '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, '.');
const numero = t => +String(t ?? '').replace(/\D/g, '') || 0;
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fecha = f => { const [, m, d] = f.split('-'); return f === iso() ? 'hoy' : `${+d} ${MES[m - 1]}`; };
const norm = t => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const suma = (l, f) => l.reduce((a, x) => a + f(x), 0);
const O = '<circle cx="12" cy="12" r="9"/>';
const EST = {
  proc: ['En proceso', O + '<path d="M10 8.500v7l5.500-3.500z"/>'],
  espera: ['En espera', O + '<path d="M10 9v6M14 9v6"/>'],
  aprobar: ['Por aprobar', '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>'],
  tarde: ['Atrasado', O + '<path d="M12 7v6M12 16.500v.100"/>'],
  ok: ['Terminado', O + '<path d="m8 12.500 2.700 2.700L16 9.500"/>'],
  pend: ['Por empezar', '<circle cx="12" cy="12" r="9" stroke-dasharray="2.500 3.150"/>'],
};
const PAGO = {
  sin: ['Sin abono', O], parte: ['Abonó una parte', O + '<path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>'],
  todo: ['Saldado', '<circle cx="12" cy="12" r="9" fill="currentColor"/><path d="m8 12.500 2.700 2.700L16 9.500" stroke="var(--panel)"/>'], no: ['No se cobra', '<path d="m12 3.500 8.500 8.500-8.500 8.500L3.500 12z"/>'],
};
const I = {
  mas: '<path d="M12 5v14M5 12h14"/>', der: '<path d="m9 6 6 6-6 6"/>', izq: '<path d="m14 6-6 6 6 6"/>', busca: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4 4"/>',
  ojo: EST.aprobar[1], candado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
};
const MODULOS = [
  ['clientes', 'Clientes', '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.500-3.700 3-5.500 6.500-5.500s6 1.800 6.500 5.500M16 4.800a3.500 3.500 0 0 1 0 6.400M18 15c2 .700 3.200 2.300 3.500 5"/>', 'Artistas, empresas y todo lo que han hecho contigo.'],
  ['proyectos', 'Proyectos', '<path d="M9 18V6l11-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>', 'Canciones, álbumes, etapas, archivos y entregas.'],
  ['tareas', 'Tareas', '<path d="m4 7 1.500 1.500L8 6M4 16l1.500 1.500L8 15M12 7h8M12 16h8"/>', 'Quién hace qué y para cuándo.'],
  ['finanzas', 'Finanzas', '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.500"/>', 'Caja, cobros, pagos, gastos y precios del estudio.'],
  ['recursos', 'Recursos', '<path d="M6 4v6M6 14v6M12 4v2M12 10v10M18 4v9M18 17v3M4 12h4M10 8h4M16 15h4"/>', 'Equipos, préstamos, espacios y programas del estudio.'],
  ['label', 'Label y lanzamientos', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.500"/>', 'Artistas del sello, estrenos y distribución.'],
  ['marketing', 'Marketing', '<path d="M4 10v4h3l8 4.500v-13L7 10zM18.500 9a4 4 0 0 1 0 6"/>', 'Campañas y mensajes para clientes y prospectos.'],
  ['trabajadores', 'Trabajadores', '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="12" cy="10" r="2.500"/><path d="M7.500 17c.700-2 2.300-3 4.500-3s3.800 1 4.500 3"/>', 'Tu equipo y lo que cada quien puede ver.'],
  ['administrativo', 'Administrativo', '<path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6"/>', 'Plantillas, contratos y firmas.'],
];
MODULOS.splice(2, 0, ['calendario', 'Calendario', '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>', 'Sesiones, espacios abiertos y días cerrados.']);
const LISTOS = ['clientes', 'proyectos', 'tareas', 'calendario', 'finanzas', 'recursos', 'trabajadores', 'administrativo'];
const ASUME = ['Cliente', 'Disquera', 'Propio', 'Cortesía'], CLAVE = 'deities-gestor-1';

let S, U = { vista: 'inicio', sel: 0, per: 0, ptab: 'Resumen', cq: '', linea: 'Todo', estado: 'todos', tab: 'Avance', yo: 1, abre: {}, can: 0, q: '', est: '', pago: '', asume: 'Todos', lista: 'Clientes', tra: 0, ttab: 'Resumen', tl: 'Equipo', trol: 'todos', ftab: 'Resumen', fmes: '', fq: '', cv: 'Semana', dia: '', tv: 'Calendario', tcv: 'Mes', tdia: '', tqui: 0, tno: 0, tya: 0, arb: {}, rtab: 'Equipos', adtab: 'Contratos', rq: '', rest: '' };
const U0 = JSON.stringify(U);
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); return true; } catch { return false; } };

// Completa lo que falte, también en datos guardados antes de que existieran la cortesía por partes y las fases a la vez.
// Mezcla y máster eran un solo servicio, y los servicios se guardaban por proyecto. Ahora van por separado y en cada canción.
function aServicios(s) {
  const mm = s.serv.find(z => !z.de && z.k.join() === 'mez,mas');
  if (mm) {
    const igual = mm.v === 420000, uno = (k, n, v, c) => { const y = s.serv.find(z => !z.de && !z.x && z.k.join() === k); if (y) return y.id; s.serv.splice(s.serv.indexOf(mm), 0, { id: k, n, k: [k], v: igual ? v : 0, c }); return k; };
    const de = [uno('mez', 'Mezcla', 300000, mm.c || 0), uno('mas', 'Máster', 160000, 0)];
    s.serv.forEach(z => { if (z.de) z.de = [...new Set(z.de.flatMap(d => d === mm.id ? de : d))]; });
    delete mm.k; delete mm.c; mm.de = de; if (mm.n === 'Mezcla y mastering') mm.n = 'Mezcla y máster'; if (!mm.v) mm.x = 1;
    s.serv.sort((a, z) => !!a.de - !!z.de);
  }
  const de1 = k => s.serv.find(z => !z.de && z.k.join() === k), partir = z => z.k.join() === 'mez,mas' ? [['mez', z.c], ['mas', 0]].map(([k, c]) => ({ id: de1(k)?.id || k, n: de1(k)?.n || FASES[k][0], k: [k], v: 0, c })) : [{ ...z, k: [...z.k], id: z.id || de1(z.k.join())?.id || 'v' + z.k.join('') }];
  for (const p of s.pro) {
    if (p.can.every(c => c.v === undefined)) { const n = p.can.length, v = p.asume === 'Cliente' && ['EP', 'Álbum'].includes(p.tipo) ? p.precio : 0, u = Math.floor(v / n); p.can.forEach((c, i) => { c.v = i ? u : v - u * (n - 1); }); }
    p.can.forEach(c => {
      c.v = c.v || 0; if (c.sv) return;
      if (p.sv) c.sv = p.sv.flatMap(partir);
      else { let q = c.f.map(f => f.k); c.sv = s.serv.filter(z => !z.de && z.k.length && z.k.every(k => q.includes(k)) && (q = q.filter(k => !z.k.includes(k)))).map(z => ({ id: z.id, n: z.n, k: [...z.k], v: 0, c: 0 })); }
    });
    delete p.sv;
  }
}
const completar = s => { s.agenda = s.agenda || []; s.nopro = s.nopro || []; s.gente.forEach(g => { g.cal = g.cal || []; }); s.pro.forEach(p => { p.regalos = p.regalos || []; p.can.forEach(c => { const e = c.f.find(f => f.k === 'ent')?.st === 'ok'; c.aud = c.aud || []; c.cons = c.cons || []; c.ent.forEach(x => { x[2] = x[2] || ''; x[3] = x[3] ?? (e && x[1] ? 1 : 0); }); }); p.can.forEach(c => c.f.forEach(f => { f.lug = f.lug ?? FASES[f.k]?.[2] ?? ''; f.con = f.con || ''; }));
  p.pagos.forEach(x => { x.hs = x.hs || (x.p ? [{ v: x.p, f: x.f || p.abonos[0]?.f || iso(-20), m: 'Transferencia', o: 'Compañía' }] : []); }); });
  s.serv = s.serv || SERVICIOS(); s.fasesx = s.fasesx || {}; s.fin = s.fin || semillaFin(); completarEquipo(s); Object.assign(FASES, s.fasesx); aServicios(s);
  // Al cargar la página, tareas.js todavía no existe: él mismo completa lo suyo al final.
  if (typeof completarTareas === 'function') completarTareas(s);
  if (typeof completarRecursos === 'function') completarRecursos(s);
  if (typeof completarContratos === 'function') completarContratos(s);
  // Todo pago recibido lleva código, también los de deudas sueltas anotados antes de que lo tuvieran.
  s.fin.deudas.filter(d => d.dir === 'favor').forEach(d => d.pag.forEach(a => { a.r = a.r || codigo(s); })); return s; };

/* Reglas */
const yo = () => EQUIPO.find(w => w.id === U.yo && !w.x) || EQUIPO[0], R = () => permisos(yo());
const P = id => S.pro.find(p => p.id === +id), G = id => S.gente.find(g => g.id === +id), W = id => EQUIPO.find(w => w.id === +id) || { id: +id, n: 'Alguien del equipo', roles: ['productor'], d: '', est: [], art: [], h: [], x: 1 };
const nom = g => g ? g.a || g.n : '', artista = p => nom(G(p.cli)) || p.art;
const Cn = (p, id) => p.can.find(c => c.id === +id);
const proDe = c => S.pro.find(p => p.can.some(z => z.id === c.id));
// Las fases que alguien ve de una canción: todas, las que tiene asignadas, o todas si es de un artista que lleva.
const mias = c => { const r = R(); return (!r.propias && !r.artistas) || (r.artistas && llevo(proDe(c))) ? c.f : c.f.filter(f => f.enc.includes(U.yo)); };
// Las que además puede oír y trabajar: un mánager ve la etapa, no los audios.
const mis = c => R().artistas ? c.f.filter(f => f.enc.includes(U.yo)) : mias(c);
// Quien solo ve una parte del estudio.
const lim = () => !!(R().propias || R().artistas);
const cans = p => p.can.filter(c => mias(c).length);
const actual = c => c.f.find(f => f.st !== 'ok');
// Fases que deben estar aprobadas antes de empezar f. Si f va a la vez que otra, espera lo mismo que esa.
const antes = (c, f) => { const o = f.con && c.f.find(z => z.k === f.con); return o ? antes(c, o) : c.f.slice(0, c.f.indexOf(f)); };
const turno = (c, f) => f.st !== 'ok' && antes(c, f).every(z => z.st === 'ok');
const alLado = (c, f) => c.f.filter(z => z !== f && turno(c, z) && turno(c, f));
const juntar = l => l.reduce((a, x, i) => a + (!i ? '' : i < l.length - 1 ? ', ' : /^h?i/i.test(x) ? ' e ' : ' y ') + x, '');
const min = k => FASES[k][0].toLowerCase();
function estCan(c, p) {
  const m = mias(c), a = m.filter(f => f.st !== 'ok');
  if (!a.length) return 'ok';
  if ((c.due || p.due) && (c.due || p.due) < iso()) return 'tarde';
  return ['aprobar', 'espera', 'proc'].find(e => a.some(f => f.st === e)) || (a.length < m.length ? 'proc' : 'pend');
}
const estPro = p => { const e = cans(p).map(c => estCan(c, p)); return ['tarde', 'aprobar', 'espera', 'proc'].find(k => e.includes(k)) || (e.every(x => x === 'ok') ? 'ok' : e.includes('ok') ? 'proc' : 'pend'); };
const pct = l => { const f = l.flatMap(mias); return f.length ? Math.round(100 * f.filter(x => x.st === 'ok').length / f.length) : 0; };
const abonado = p => suma(p.abonos.filter(a => !a.x), a => a.v), regalado = p => suma(p.regalos, x => x[1]), cobro = p => Math.max(0, p.precio - regalado(p)), saldo = p => Math.max(0, cobro(p) - abonado(p));
const cobra = p => p.asume === 'Cliente';
const estPago = p => !cobra(p) || (p.precio && !cobro(p)) ? 'no' : !abonado(p) ? 'sin' : p.precio && !saldo(p) ? 'todo' : 'parte';
const costo = p => suma(p.pagos, x => x.v) + suma(p.gastos, x => x[1]);
const gastado = p => suma(p.pagos, x => x.p) + suma(p.gastos, x => x[1]);
const txtPago = p => ({ no: () => gastado(p) ? `Invertido ${plata(gastado(p))}` : cobra(p) ? 'Todo es cortesía' : 'No se cobra', sin: () => p.precio ? `Sin abono, debe ${plata(cobro(p))}` : 'Sin abono, precio por definir', todo: () => 'Saldado', parte: () => p.precio ? `Abonó ${Math.round(100 * abonado(p) / cobro(p))} %, debe ${plata(saldo(p))}` : `Abonó ${plata(abonado(p))}, precio por definir` })[estPago(p)]();
const visibles = () => S.pro.filter(p => cans(p).length);
const fraseCan = (c, p) => {
  const m = mias(c), l = m.filter(f => f.st !== 'ok'), vivas = l.filter(f => f.st !== 'pend'); if (!l.length) return 'Terminado';
  const a = vivas[0] || l[0], n = FASES[a.k][0], e = estCan(c, p), mayus = x => x[0].toUpperCase() + x.slice(1);
  if (e === 'tarde') return `Atrasado, falta ${juntar((vivas.length ? vivas : [a]).map(f => min(f.k)))}`;
  if (vivas.length > 1) {
    const como = { proc: 'en proceso', espera: 'en espera', aprobar: 'por aprobar' }, g = Object.keys(como).map(s => [vivas.filter(f => f.st === s).map(f => min(f.k)), como[s]]).filter(x => x[0].length);
    return mayus(g.map(([x, s]) => `${juntar(x)} ${s}`).join(', '));
  }
  return { proc: `${n} en proceso`, espera: `${n}: espera ${a.esp.toLowerCase()}`, aprobar: `${n} por aprobar`, pend: e === 'proc' ? `Sigue ${n.toLowerCase()}` : 'Por empezar' }[a.st];
};
const frasePro = p => {
  const l = cans(p), e = estPro(p); if (l.length === 1) return fraseCan(l[0], p);
  if (e === 'ok') return 'Terminado'; if (e === 'pend') return 'Por empezar';
  if (e === 'tarde') return 'Atrasado';
  const n = l.filter(c => estCan(c, p) === e).length;
  return `${n} ${n === 1 ? 'canción' : 'canciones'} ${EST[e][0].toLowerCase()}`;
};

/* Piezas */
const ico = e => svg(EST[e][1]);
const est = (e, t) => `<span class="est c-${e}">${ico(e)}${esc(t || EST[e][0])}</span>`;
const pago = p => `<span class="pago">${svg(PAGO[estPago(p)][1])}<span>${txtPago(p)}</span></span>`;
const barra = (n, e) => `<span class="av c-${e}"><i><i style="width:${n}%"></i></i>${n} %</span>`;
const b = (a, x, t, c = 'btn ch hueco', extra = '') => `<button type="button" class="${c}" data-a="${a}" data-x="${x}" ${extra}>${t}</button>`;
const nada = t => `<p class="nada">${t}</p>`;
const seg = (cls, l, v, a, lab) => `<div class="${cls} seg" role="group" aria-label="${lab}" style="--n:${l.length};--i:${l.indexOf(v)}">${l.map(t => `<button data-a="${a}" data-x="${t}" aria-pressed="${t === v}">${t}</button>`).join('')}</div>`;

/* Volver: cada pantalla es un paso del historial del navegador, así sirven el botón y el gesto del celular. */
const PASO = ['vista', 'sel', 'per', 'can', 'tab', 'ptab', 'lista', 'cv', 'dia', 'ftab', 'fmes', 'tra', 'ttab', 'tl', 'tv', 'tcv', 'tdia', 'tqui', 'rtab', 'adtab'];
const clavePaso = u => u.vista + (u.vista === 'proyectos' ? u.sel : u.vista === 'trabajadores' ? u.tra : u.per), esRapida = u => u.vista === 'clientes' && u.per > 0;
const titulo = u => u.vista === 'inicio' ? 'Inicio' : u.vista === 'ficha' ? nom(G(u.per)) || 'Clientes' : u.vista === 'clientes' ? u.lista : u.vista === 'trabajadores' && u.tra ? W(u.tra).n : u.vista === 'proyectos' ? (u.sel && P(u.sel)?.n) || 'Proyectos' : nomMod(MODULOS.find(m => m[0] === u.vista) || ['', 'Volver']);
// Quien no ve cobros solo ve sus propios pagos, y un jefe de área solo ve su área.
const nomMod = m => m[0] === 'finanzas' && !R().dinero ? 'Mis pagos' : m[0] === 'trabajadores' && !R().crea ? 'Mi área' : m[0] === 'recursos' && !R().recursos ? 'Prestado' : m[0] === 'administrativo' && !R().docs ? 'Contratos' : m[1];
const rotulo = () => history.state?.antes ? titulo(history.state.antes) : 'Inicio';
let volviendo = false;
function anotarPaso(entrada) {
  const u = Object.fromEntries(PASO.map(k => [k, U[k]])), h = history.state, v = h?.u;
  if (entrada || !v) return history.pushState({ n: 0, u, antes: null }, '');
  if (volviendo || clavePaso(v) === clavePaso(u)) return history.replaceState({ ...h, u }, '');
  // La vista rápida de un cliente no queda como paso: al salir de ella se reemplaza.
  if (esRapida(v)) return history.replaceState({ ...h, u, antes: u.vista === 'clientes' ? h.previo : { ...v, per: 0 } }, '');
  history.replaceState({ ...h, y: scrollY }, '');
  history.pushState({ n: h.n + 1, u, antes: v, previo: h.antes }, '');
}
history.scrollRestoration = 'manual';
addEventListener('popstate', ev => {
  const h = ev.state;
  if (!h?.u) { $('#dlg').close(); menu(false); $('#app').hidden = true; $('#acceso').hidden = false; return; }
  if ($('#app').hidden) return;
  const abierto = $('#dlg').open || $('#lado').classList.contains('abierto');
  if (abierto) { $('#dlg').close(); menu(false); history.pushState(paso, ''); return; }
  if (h.n && clavePaso(h.u) === clavePaso(U)) return history.back();
  Object.assign(U, h.u); volviendo = true; pintar(true); volviendo = false; paso = history.state; scrollTo(0, h.y || 0);
});
let paso = null;

/* Pantallas */
function pintar(arriba) {
  const f = document.activeElement?.dataset, foco = f?.a ? `[data-a="${f.a}"][data-x="${CSS.escape(f.x || '')}"]` : document.activeElement?.dataset.q ? `[data-q="${document.activeElement.dataset.q}"]` : '';
  const dy = $('.det')?.scrollTop, r = R();
  if (U.sel && !(P(U.sel) && cans(P(U.sel)).length)) U.sel = 0;
  if (U.vista === 'ficha' && !G(U.per)) U.vista = 'clientes';
  if (U.vista === 'contratos') U.vista = 'administrativo';
  if (U.vista === 'entregas') U.vista = 'proyectos'; // quedó en el historial de quien usó una versión anterior
  if (!entra(U.vista)) U.vista = 'proyectos';
  $('#nav').innerHTML = [['inicio', 'Inicio', '<path d="M4 11 12 4l8 7v9h-5.500v-5.500h-5V20H4z"/>'], ...modulos()].map(m => `<button data-a="ir" data-x="${m[0]}" title="${nomMod(m)}" ${m[0] === (U.vista === 'ficha' ? 'clientes' : U.vista) ? 'aria-current="page"' : ''}>${svg(m[2])}<span>${['finanzas', 'trabajadores', 'recursos', 'administrativo'].includes(m[0]) ? nomMod(m) : m[1].split(' ')[0]}</span>${['inicio', ...LISTOS].includes(m[0]) ? '' : '<small>Pronto</small>'}</button>`).join('');
  const modo = document.documentElement.dataset.modo;
  $('#pie').innerHTML = b('vercomo', '', svg(I.ojo) + '<span>Ver como otra persona</span>', 'btn hueco', 'title="Ver como otra persona"') +
    (yo().id === 1 ? b('reiniciar', '', svg('<path d="M4.500 12a7.500 7.500 0 1 0 2.300-5.400L4.500 9M4.500 4.500V9H9"/>') + '<span>Reiniciar los datos</span>', 'btn hueco', 'title="Reiniciar los datos"') : '') +
    `<div class="modo seg" role="group" aria-label="Apariencia" style="--i:${modo === 'claro' ? 0 : 1}"><button data-a="modo" data-x="claro" aria-pressed="${modo === 'claro'}">${svg('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/>')}<span>Claro</span></button><button data-a="modo" data-x="oscuro" aria-pressed="${modo === 'oscuro'}">${svg('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>')}<span>Oscuro</span></button></div><small>por Deities Labs</small>`;
  anotarPaso();
  $('#arriba').innerHTML = U.vista === 'inicio' ? '<div class="logo"><img src="logo-ds.webp" alt="">DEITIES</div>' : b('atras', '', svg(I.izq) + `<span>${esc(rotulo())}</span>`, 'volver');
  pintarCampana();
  $('#main').innerHTML = ({ inicio, proyectos, clientes, ficha, calendario, finanzas, trabajadores, administrativo, tareas, recursos }[U.vista] || pronto)();
  document.body.classList.toggle('viendo', U.yo !== 1);
  $('#como').innerHTML = U.yo === 1 ? '' : `<div><span>Ves lo que ve <b>${yo().n}</b>, ${esc(r.n.toLowerCase())}</span>${b('como', 1, 'Volver a mi vista', 'btn ch lleno')}</div>`;
  paso = history.state;
  // En el celular, la sección elegida queda a la vista aunque la fila sea más ancha que la pantalla.
  $$('.estados').forEach(z => { const s = $('[aria-pressed=true]', z); if (s) z.scrollLeft = s.offsetLeft - z.offsetLeft - (z.clientWidth - s.offsetWidth) / 2; });
  if (arriba) { scrollTo(0, 0); $('#main').focus({ preventScroll: true }); }
  else { const e = foco && $(foco); if (e) { e.focus({ preventScroll: true }); if (e.dataset.q) e.setSelectionRange(99, 99); } if (dy && $('.det')) $('.det').scrollTop = dy; }
}
const modulos = () => { const r = R(); return MODULOS.filter(([m]) => r.crea || { proyectos: 1, tareas: 1, calendario: 1, finanzas: r.dinero || r.mispagos, clientes: r.contactos, administrativo: r.vecon || r.contratos || r.plantillas || r.docs, trabajadores: miGente().length, recursos: r.recursos || r.trabaja || prestadas().length }[m]); };
const entra = v => v === 'inicio' || modulos().some(m => m[0] === (v === 'ficha' ? 'clientes' : v));
const cabeza = () => (U.vista === 'inicio' ? '' : b('atras', '', svg(I.izq) + esc(rotulo()), 'volver')) + '<div class="aviso">Demostración con datos inventados</div>';
const pronto = () => { const m = MODULOS.find(m => m[0] === U.vista); return cabeza() + `<div class="vacio"><img src="contacto.webp" alt=""><h1>${m[1]}</h1><p class="suave">${m[3]}<br>Este módulo llegará más adelante.</p>${b('ir', 'inicio', 'Volver al inicio')}</div>`; };

/* Avisos: salen del estado de los proyectos, así nunca quedan viejos. Cada quien ve solo los suyos. */
const CAMPANA = '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4"/>';
const reciente = f => f && f >= iso(-14);
function avisos() {
  const r = R(), l = [], pon = (e, haz, t, s, x, tab = 'Avance', i) => l.push({ e, haz, t, s, x, tab, i });
  for (const p of visibles()) {
    const e = estPro(p), debe = r.dinero && cobra(p) ? saldo(p) : 0, una = p.can.length === 1;
    if (e === 'tarde') pon('tarde', 1, `${p.n} está atrasado`, `Se entregaba el ${fecha(p.due)}`, p.id);
    if (debe && (e === 'ok' || (p.due && p.due < iso()))) pon('tarde', 1, `${artista(p)} debe ${plata(debe)}`, e === 'ok' ? `${p.n} ya está terminado` : `La entrega de ${p.n} ya pasó`, p.id, 'Pagos', PAGO.parte[1]);
    for (const c of cans(p)) {
      const de = una ? p.n : `${c.n}, ${p.n}`, x = `${p.id}|${c.id}`;
      for (const f of mias(c)) {
        const n = FASES[f.k][0], mia = f.enc.includes(U.yo);
        if (f.st === 'aprobar') pon('aprobar', r.aprueba, r.aprueba ? `${n} por aprobar` : `${n}: en revisión`, de, x);
        if (f.st === 'espera') pon('espera', r.aprueba || mia || r.artistas, `${n} espera ${f.esp.toLowerCase()}`, de, x);
        if (lim() && mia && f.st === 'proc' && f.nota) pon('espera', 1, `Te devolvieron ${min(f.k)}`, `${de}: ${f.nota}`, x);
        if (lim() && mia && f.st === 'pend' && turno(c, f)) pon('proc', 1, `Te toca empezar ${min(f.k)}`, de, x);
        if (lim() && f.k !== 'ent' && f.st === 'ok' && reciente(f.f)) pon('ok', 0, `${n} aprobada`, de, x);
        if (!r.propias && f.k === 'ent' && turno(c, f)) pon('proc', r.aprueba, `${c.n} está por entregar`, `${c.ent.filter(z => z[1]).length} de ${c.ent.length} archivos listos`, x, 'Entrega');
        if (!r.propias && f.k === 'ent' && f.st === 'ok' && reciente(f.f)) pon('ok', 0, `${c.n} quedó entregada`, `${artista(p)}, ${fecha(f.f)}`, x);
      }
    }
    if (r.aprueba && e === 'ok') p.col.filter(([g]) => !califEn(G(g), p.id)).forEach(([g, papel]) => pon('ok', 1, `Califica a ${nom(G(g))}`, `${papel} en ${p.n}, ya terminado`, p.id, 'Avance', ESTRELLA));
    if (r.dinero) p.abonos.filter(a => !a.x && reciente(a.f)).forEach(a => pon('ok', 0, `${artista(p)} abonó ${plata(a.v)}`, `${p.n}, ${fecha(a.f)}`, p.id, 'Pagos', PAGO.parte[1]));
    if (r.mispagos) p.pagos.filter(z => z.w === U.yo).flatMap(z => z.hs).filter(h => reciente(h.f)).forEach(h => pon('ok', 0, `Recibiste ${plata(h.v)}`, `${p.n}, ${fecha(h.f)}`, '$', 'Resumen', PAGO.parte[1]));
  }
  avisosAgenda(pon);
  avisosFin(pon);
  avisosCon(pon);
  avisosCreados(pon);
  avisosTar(pon);
  avisosRec(pon);
  const peso = a => ['tarde', 'aprobar', 'espera', 'proc', 'ok'].indexOf(a.e);
  return l.sort((a, z) => peso(a) - peso(z));
}
function pintarCampana() {
  const l = avisos().filter(a => a.haz), c = $('#campana');
  c.innerHTML = svg(CAMPANA) + (l.length ? `<b class="c-${l[0].e}">${l.length}</b>` : '');
  c.setAttribute('aria-label', l.length ? `Avisos, ${l.length} por atender` : 'Avisos, nada por atender');
}
function verAvisos() {
  const l = avisos(), g = (t, x) => x.length ? `<h3>${t}</h3><ul class="avisos">${x.map(a => `<li><button type="button" data-a="aviso" data-x="${a.x}/${a.tab}"><span class="bola c-${a.e}">${svg(a.i || EST[a.e][1])}</span><span><b>${esc(a.t)}</b><i>${esc(a.s)}</i></span>${svg(I.der)}</button></li>`).join('')}</ul>` : '';
  $('#dlg').innerHTML = `${equis}<h2 id="dt">Avisos</h2>` + (l.length ? g('Por atender', l.filter(a => a.haz)) + g('Para que sepas', l.filter(a => !a.haz)) : '<p class="suave">Todo al día. No hay nada pendiente.</p>');
  D = null; $('#dlg').showModal();
}

function inicio() {
  const l = visibles(), r = R(), pa = l.flatMap(p => cans(p).flatMap(c => mias(c).filter(f => f.st === 'aprobar').map(f => [p, c, f])));
  const ab = l.filter(p => estPro(p) !== 'ok').length, deben = r.dinero ? teDeben() : 0, cl = S.gente.filter(g => g.cli), re = cl.filter(g => g.e === 'reactivar').length;
  const txt = { clientes: `${cl.length} clientes, ${re} por reactivar`, proyectos: `${ab} abiertos${cancionesPorEntregar(l).length ? `, ${cancionesPorEntregar(l).length} por entregar` : ''}${r.dinero ? `, te deben ${plata(deben)}` : ''}` };
  txt.finanzas = r.caja ? `${conSigno(caja())} en caja` : r.dinero ? `${cuenta(porCobrar().length, 'cobro pendiente', 'cobros pendientes')}` : `Te deben ${plata(deTrabajador(U.yo).falta)}`;
  const sem = proximas().filter(e => e.f <= iso(6)), nr = sem.filter(e => e.reu).length, ns = sem.length - nr; txt.calendario = sem.length ? juntar([ns && cuenta(ns, 'sesión', 'sesiones'), nr && cuenta(nr, 'reunión', 'reuniones')].filter(Boolean)) + ' en 7 días' : 'Nada en 7 días';
  txt.tareas = txtTareas();
  txt.recursos = txtRecursos();
  txt.administrativo = r.docs || r.vecon ? juntar([porRevisar().length && `${porRevisar().length} por revisar`, porFirmar().length && `${porFirmar().length} por firmar`].filter(Boolean)) || cuenta(losCon().length, 'contrato', 'contratos') : cuenta(S.plant.filter(vePl).length, 'plantilla', 'plantillas');
  txt.trabajadores = r.crea ? `${cuenta(activos().length, 'persona activa', 'personas activas')}` : cuenta(miGente().length, 'persona en tu área', 'personas en tu área');
  const tarjetas = (m, cls) => m.length ? `<div class="modulos ${cls}">${m.map(m => `<button data-a="ir" data-x="${m[0]}" class="${txt[m[0]] ? 'listo' : ''}">${svg(m[2])}<b>${nomMod(m)}</b><span>${txt[m[0]] || 'Próximamente'}</span></button>`).join('')}</div>` : '';
  const m = modulos();
  return cabeza() + `<div class="cab"><h1>Inicio</h1></div>${tarjetas(m.filter(x => txt[x[0]]), 'listos')}
  ${tarInicio()}
  ${sesInicio()}
  <section class="atender"><h2>${r.aprueba ? 'Esperan tu aprobación' : 'Esperan aprobación'}</h2>${pa.length ? `<ul class="lista">${pa.map(([p, c, f]) => `<li><span><b>${FASES[f.k][0]} de ${esc(c.n)}</b><br><span class="suave">${esc(p.n)}, de ${f.enc.map(w => W(w).n).join(' y ')}</span></span>${b('abrir', `${p.id}|${c.id}`, r.aprueba ? 'Revisar' : 'Ver')}</li>`).join('')}</ul>` : nada('Nada por aprobar ahora.')}</section>${contratosInicio()}${tarjetas(m.filter(x => !txt[x[0]]), 'luego')}`;
}

function proyectos() {
  const r = R(), todos = visibles(), s = P(U.sel);
  const todo = todos.filter(p => (U.asume === 'Todos' || p.asume === U.asume || !r.dinero) && (!U.q || norm([p.n, artista(p), p.tipo, ...p.can.map(c => c.n)].join(' ')).includes(norm(U.q))));
  // Lo entregado sale de la lista principal y queda en su propia vista.
  const dl = U.est === 'entregados', base = todo.filter(p => !entregadoP(p)), del = todo.filter(entregadoP), hoja = dl ? del : base, ent = U.est === 'entregar' && !r.propias, est0 = EST[U.est] ? U.est : '', pe = cancionesPorEntregar(base), ver = ent ? pe.filter(([p]) => !U.pago || !r.dinero || estPago(p) === U.pago) : dl ? del.filter(p => !U.pago || !r.dinero || estPago(p) === U.pago).sort((a, z) => fechaEnt(z).localeCompare(fechaEnt(a))) : base.filter(p => (!est0 || estPro(p) === est0) && (!U.pago || !r.dinero || estPago(p) === U.pago));
  return `<div class="${s ? 'tiene' : ''}">${cabeza()}
  <div class="cab"><h1>${r.propias ? 'Mis fases' : 'Proyectos'}</h1>${r.crea ? b('nuevo', '', svg(I.mas) + 'Nuevo proyecto', 'btn lleno') : `${r.creap ? b('dlg', 'nuevop', svg(I.mas) + 'Nuevo proyecto', 'btn lleno') : ''}${r.trabaja ? b('dlg', 'historial', 'Descargar mi historial', 'btn hueco') : ''}`}</div>
  ${vistasP(base.length, r.propias ? -1 : pe.length, del.length, ent ? 'entregar' : dl ? 'entregados' : '')}
  <div class="clave"><button class="plegar" data-a="clave" data-x="" aria-expanded="${!U.plegada}"><span>Colores y símbolos</span>${svg(I.der)}</button>${U.plegada ? (est0 || U.pago ? `<div class="activos">${est0 ? b('est', est0, svg(EST[est0][1]) + EST[est0][0], 'chip c-' + est0, 'aria-pressed="true"') : ''}${U.pago && r.dinero ? b('pago', U.pago, svg(PAGO[U.pago][1]) + PAGO[U.pago][0], 'chip', 'aria-pressed="true"') : ''}</div>` : '') : `<span>Cómo va</span><div>${Object.entries(EST).map(([k, v]) => b('est', k, svg(v[1]) + v[0] + `<small>${k === 'ok' && !r.propias ? del.length : base.filter(p => estPro(p) === k).length}</small>`, 'chip c-' + k, `aria-pressed="${U.est === k || (dl && k === 'ok' && !r.propias)}"`)).join('')}</div>
  ${r.dinero ? `<span>Pago</span><div>${Object.entries(PAGO).map(([k, v]) => b('pago', k, svg(v[1]) + v[0] + `<small>${hoja.filter(p => estPago(p) === k).length}</small>`, 'chip', `aria-pressed="${U.pago === k}"`)).join('')}</div>` : ''}`}</div>
  <div class="barra"><div class="busca">${svg(I.busca)}<input class="campo" id="q" data-q="q" type="search" placeholder="Proyecto, artista o canción" aria-label="Buscar proyectos" value="${esc(U.q)}"></div>${r.dinero ? seg('quien', ['Todos', ...ASUME], U.asume, 'asume', 'Quién lo asume') : ''}</div>
  <div class="zona ${s ? 'con' : ''}"><div class="lst">${ver.length ? `<div class="grupo">${ver.map(ent ? filaEnt : dl ? filaDel : fila).join('')}</div>` : `<div class="vacio"><img src="contacto.webp" alt=""><h2>${ent ? 'Nada por entregar' : dl && !del.length && !U.q ? 'Todavía no hay entregados' : 'No hay proyectos así'}</h2><p class="suave">${ent ? 'Aquí salen las canciones que ya tienen todas sus fases aprobadas.' : dl && !del.length && !U.q ? 'Un proyecto pasa aquí cuando se entregan todas sus canciones.' : 'Prueba con otro nombre o quita los filtros.'}</p>${b('limpiar', '', 'Quitar filtros')}</div>`}${U.q && !dl && !ent && del.length ? `<p class="tambien">${b('plista', 'entregados', `${cuenta(del.length, 'resultado', 'resultados')} en Entregados`, 'enl')}</p>` : ''}</div>${s ? `<section class="det" aria-label="Proyecto abierto">${detalle(s)}</section>` : ''}</div></div>`;
}
function fila(p) {
  const e = estPro(p), l = cans(p), var1 = l.length > 1, ab = U.abre[p.id], r = R();
  return `<div class="pr"><button class="fila tinte c-${e} ${U.sel === p.id ? 'sel' : ''}" data-a="${var1 ? 'desplegar' : 'abrir'}" data-x="${p.id}" ${var1 ? `aria-expanded="${!!ab}"` : ''}>${bolaP(p, e)}
  <span class="tit"><b>${esc(p.n)}</b><i>${esc(artista(p))}, ${var1 ? `${p.tipo === 'EP' ? 'EP' : p.tipo.toLowerCase()} de ${p.can.length} canciones` : p.tipo.toLowerCase()}</i></span>
  <span class="sit est c-${e}">${esc(frasePro(p))}</span>${barra(pct(l), e)}${r.dinero ? pago(p) : ''}<span class="fin">${r.dinero ? `<span class="etq">${p.asume}</span>` : ''}${svg(I.der)}</span></button>
  ${var1 && ab ? `<div class="subs">${l.map(c => { const x = estCan(c, p); return `<button class="sub1 tinte c-${x}" data-a="abrir" data-x="${p.id}|${c.id}"><b>${esc(c.n)}</b>${est(x, fraseCan(c, p))}${barra(pct([c]), x)}</button>`; }).join('')}${b('abrir', p.id, `Abrir ${p.tipo === 'EP' ? 'el EP' : p.tipo === 'Álbum' ? 'el álbum' : 'el proyecto'}`)}</div>` : ''}</div>`;
}

function detalle(p) {
  const r = R(), l = cans(p), e = estPro(p), fs = l.flatMap(mias), ok = fs.filter(f => f.st === 'ok').length;
  const tabs = ['Avance', ...(r.dinero ? ['Pagos'] : []), ...(r.docs ? ['Documentos'] : r.vecon && llevo(p) ? ['Contratos'] : []), ...(!r.artistas || l.some(c => mis(c).length) ? ['Audios'] : [])];
  const t = tabs.includes(U.tab) ? U.tab : 'Avance';
  const prod = p.can.flatMap(c => c.f).flatMap(f => f.enc).find(w => W(w).roles.includes('productor') && !W(w).x), mp = p.pagos.find(x => x.w === U.yo);
  return `<div class="titp">${portadaDe(p)}<h1>${esc(p.n)}</h1></div><div class="datos">${est(e)}<span class="suave">${esc(artista(p))}, ${p.tipo === 'EP' ? 'EP' : p.tipo.toLowerCase()}</span>${r.dinero ? `<span class="etq">${p.asume}</span><span class="etq">${p.de}</span>` : ''}${p.due ? `<span class="suave">Entrega ${fecha(p.due)}</span>` : ''}</div>
  <div class="gen"><div><b>${r.propias ? 'Tu avance' : 'Avance'}</b><span class="suave">${ok} de ${fs.length} ${fs.length === 1 ? 'fase aprobada' : 'fases aprobadas'}</span></div><span class="barrap c-${e}"><i style="width:${pct(l)}%"></i></span>
  ${r.dinero && cobra(p) ? `<div><b>Pagos</b>${pago(p)}</div><span class="barrap" style="--c:var(--texto)"><i style="width:${p.precio ? Math.min(100, 100 * abonado(p) / (cobro(p) || 1)) : 0}%"></i></span>` : ''}
  ${r.mispagos && !r.dinero && mp ? `<div style="margin:1rem 0 0"><b>Tu pago: ${plata(mp.v)}</b><span class="suave">Recibiste ${plata(mp.p)}</span></div>` : ''}</div>
  ${r.crea && prod ? `<div class="acciones" style="margin-bottom:1.1rem">${b('como', prod, svg(I.ojo) + `Ver como ${W(prod).n.split(' ')[0]}, productor`)}</div>` : ''}
  ${avisoCreado(p)}${entregadoP(p) && r.aprueba ? `<div class="entp"><span>Entregado ${fechaEnt(p) === iso() ? 'hoy' : `el ${fecha(fechaEnt(p))}`}. Está en Entregados.</span>${b('dlg', `devolverp|${p.id}`, 'Devolver a la lista')}</div>` : ''}
  ${seg('tabs', tabs, t, 'tab', 'Secciones del proyecto')}<div class="hoja">${{ Avance: tAvance, Pagos: tPagos, Documentos: tDocumentos, Contratos: tContratos, Audios: tAudios }[t](p)}</div>`;
}
function tAvance(p) {
  const r = R(), l = cans(p), ab = l.length === 1 ? l[0].id : U.can;
  const canc = l.map(c => { const e = estCan(c, p), a = ab === c.id; return `<div class="cancion"><button data-a="can" data-x="${c.id}" aria-expanded="${a}"><b>${esc(c.n)}</b>${est(e, l.length > 1 ? fraseCan(c, p) : '')}<span class="segs">${mias(c).map(f => `<i class="c-${f.st === 'pend' ? '' : f.st}" title="${FASES[f.k][0]}"></i>`).join('')}</span>${tonal(c) ? `<span class="tonal">${esc(tonal(c))}</span>` : ''}</button>${a ? `${lineaSv(p, c)}${r.aprueba || r.trabaja ? `<div class="tono">${b('dlg', `tono|${p.id}|${c.id}`, tonal(c) ? 'Cambiar tonalidad y BPM' : 'Agregar tonalidad y BPM', 'enl')}</div>` : ''}` + mias(c).map(f => fase(p, c, f)).join('') : ''}</div>`; }).join('');
  const cl = G(p.cli), quien = (g, papel, col) => `<li><button class="enl pers" data-a="ficha" data-x="${g.id}|${p.id}" aria-label="Abrir la ficha de ${esc(nom(g))}">${esc(nom(g))}${svg(I.der)}</button><span class="der">${esc(papel)}</span><span class="suave ancho">${esc(g.tel || g.mail || 'Sin contacto')}</span>${col && r.califica && (r.aprueba || califEn(g, p.id)) ? `<span class="cali ancho">${califEn(g, p.id) ? estrella(califEn(g, p.id).v) : ''}${r.aprueba ? b('dlg', `calificar|${g.id}|${p.id}`, califEn(g, p.id) ? 'Cambiar calificación' : 'Calificar', 'enl', `aria-label="Calificar a ${esc(nom(g))}"`) : ''}</span>` : ''}</li>`;
  return `<section><div class="sub"><h2>${r.propias ? 'Tu trabajo' : l.length > 1 ? 'Canciones' : 'Fases'}</h2>${r.crea && ['EP', 'Álbum'].includes(p.tipo) ? b('dlg', `cancion|${p.id}`, 'Agregar canción') : ''}</div>${canc}</section>
  ${r.contactos ? `<section><div class="sub"><h2>Personas</h2>${r.crea ? b('dlg', `colab|${p.id}`, 'Agregar colaborador') : ''}<p>Los productores no ven estos contactos.</p></div><ul class="lista">${cl ? quien(cl, cobra(p) ? 'Cliente' : 'Artista') : `<li><b>${esc(artista(p))}</b><span class="der">Artista</span></li>`}${p.col.map(([g, papel]) => quien(G(g), papel, 1)).join('')}</ul></section>` : ''}
  ${tareasDe(p)}
  ${reunionesDe(p)}
  ${p.uso && !r.propias ? `<section><div class="sub"><h2>Dónde va a sonar</h2></div>${nada(esc(p.uso))}</section>` : ''}`;
}
function fase(p, c, f) {
  if (f.k === 'ent') return entrega(p, c, f);
  const r = R(), x = `${p.id}|${c.id}|${f.k}`, act = turno(c, f), mia = f.enc.includes(U.yo), puede = r.aprueba || (r.trabaja && mia);
  const regalo = cobra(p) && p.regalos.find(z => z[0] === f.k), choca = f.lug && f.lug !== 'Otro lugar' && alLado(c, f).find(z => z.lug === f.lug);
  const est1 = f.st === 'ok' ? 'Aprobada' : f.st === 'pend' ? (act ? 'Lista para empezar' : 'Más adelante') : EST[f.st][0];
  const bt = [];
  if (act && puede) {
      if (f.st === 'pend') bt.push(b('fst', x + '|proc', 'Empezar', 'btn ch lleno'));
      if (f.st === 'espera') bt.push(b('fst', x + '|proc', 'Ya llegó, seguir', 'btn ch lleno'));
      if (f.st === 'proc') bt.push(r.aprueba ? b('fok', x, 'Terminar y aprobar', mia ? 'btn ch lleno' : 'btn ch hueco') : b('fst', x + '|aprobar', 'Enviar a aprobación', 'btn ch lleno'));
      if (f.st === 'aprobar' && r.aprueba) bt.push(b('fok', x, 'Aprobar', 'btn ch lleno'), b('dlg', 'devolver|' + x, 'Devolver'));
      if (['pend', 'proc'].includes(f.st)) bt.push(b('dlg', 'espera|' + x, 'Espera algo'));
      if (f.k === 'mez' && f.st !== 'pend') bt.push(b('dlg', `mezcla|${p.id}|${c.id}`, 'Agregar mezcla'));
  }
  if (r.aprueba && f.st === 'ok' && !c.f.some(z => z.st === 'ok' && antes(c, z).includes(f))) bt.push(b('freab', x, 'Reabrir', 'enl'));
  return `<div class="fase c-${f.st} ${act ? 'ya' : ''}">${ico(f.st)}<div><header><b>${FASES[f.k][0]}</b><span>${est1}</span></header>
  ${r.propias || r.ext ? '' : `<p class="enc">${f.enc.map(w => W(w).n).join(' y ')}${f.lug ? `<span>${esc(f.lug)}</span>` : ''}${r.asigna && f.st !== 'ok' ? b('dlg', 'encargados|' + x, 'Cambiar', 'enl', `aria-label="Cambiar ${min(f.k)}"`) : ''}</p>${f.con || (r.dinero && regalo) ? `<p class="marcas">${f.con ? `<span class="etq">A la vez que ${min(f.con)}</span>` : ''}${r.dinero && regalo ? `<span class="etq">Cortesía, ${plata(regalo[1])}</span>` : ''}</p>` : ''}${choca ? `<p class="dicho">Ojo: ${min(choca.k)} usa el mismo lugar al mismo tiempo.</p>` : ''}`}
  ${sesFase(p, c, f)}
  ${f.st === 'espera' ? `<p class="dicho">Espera: ${esc(f.esp)}</p>` : ''}${f.nota && f.st !== 'ok' && (!r.artistas || mia) ? `<p class="dicho">El dueño la devolvió: ${esc(f.nota)}</p>` : ''}
  ${!act && f.st === 'pend' && lim() && mia ? '<p>Te avisaremos cuando sea tu turno.</p>' : ''}${f.st === 'aprobar' && !r.aprueba ? '<p>El dueño la está revisando.</p>' : ''}
  ${f.st === 'ok' ? estrellasFase(p, c, f) : ''}${bt.length ? `<div class="acciones">${bt.join('')}</div>` : ''}</div></div>`;
}
function tPagos(p) {
  const r = R(), c = cobra(p), vivos = p.abonos;
  return `${c ? `<section><div class="cifras"><div><span>Precio</span><b>${p.precio ? plata(p.precio) : 'Por definir'}</b><span>${esc(p.motivo ? 'Cambió por: ' + p.motivo.toLowerCase() : '')}</span></div>${regalado(p) ? `<div><span>Cortesía</span><b>-${plata(regalado(p))}</b></div>${p.precio ? `<div><span>El cliente paga</span><b>${plata(cobro(p))}</b></div>` : ''}` : ''}<div><span>Abonado</span><b>${plata(abonado(p))}</b></div><div><span>Debe</span><b>${plata(saldo(p))}</b></div></div>
  <div class="acciones">${!p.precio || saldo(p) ? b('dlg', `abono|${p.id}`, 'Anotar abono', 'btn lleno') : ''}${r.precio ? b('dlg', `precio|${p.id}`, 'Cambiar precio', 'btn hueco') : ''}</div>${r.precio ? '' : '<p class="nota">Solo el dueño puede cambiar el precio o dar rebajas.</p>'}</section>
  ${grupo(p) ? tPorCancion(p) : ''}
  <section><div class="sub"><h2>Cortesía</h2>${r.precio ? b('dlg', `regalo|${p.id}`, p.regalos.length ? 'Cambiar' : 'Regalar una parte') : ''}<p>Lo que asume el estudio. El cliente paga el resto.</p></div>${p.regalos.length ? `<ul class="lista">${p.regalos.map(([k, v]) => `<li><b>${FASES[k][0]}</b><span class="der">${plata(v)}</span></li>`).join('')}</ul>` : nada('El cliente paga todo el proyecto.')}</section>
  <section><div class="sub"><h2>Abonos</h2><p>El anticipo no se devuelve. Un abono se anula, nunca se borra.</p></div>${vivos.length ? `<ul class="lista">${vivos.map(a => `<li class="${a.x ? 'nul' : ''}"><b>${plata(a.v)}</b><span class="der">${fecha(a.f)}</span><span class="suave">${multi(p) ? esc(a.c ? Cn(p, a.c).n : `Al ${nomTipo(p)} en general`) + '. ' : ''}${a.r}. ${esc(a.m)}, ${a.x ? 'anulado' : a.u ? 'con soporte del cliente' : a.m === 'Efectivo' ? 'en mano' : 'sin soporte del cliente'}</span><span class="enls ancho">${a.x ? '' : generar(`p|${p.id}|${a.id}`)}${a.u ? enlace(a.u) : a.x || a.m === 'Efectivo' ? '' : b('dlg', `comprobante|${p.id}|${a.id}`, 'Agregar soporte', 'enl')}${!a.x && r.precio && multi(p) ? b('dlg', `abonode|${p.id}|${a.id}`, 'Cambiar canción', 'enl') : ''}${!a.x && r.precio ? b('anular', `${p.id}|${a.id}`, 'Anular', 'enl') : ''}</span></li>`).join('')}</ul>` : nada('Todavía no hay abonos.')}</section>`
  : `<section><div class="cifras"><div><span>Invertido hasta hoy</span><b>${plata(gastado(p))}</b></div><div><span>Falta pagar al equipo</span><b>${plata(suma(p.pagos, x => x.v - x.p))}</b></div></div>${nada(`No se cobra: lo asume ${{ Disquera: 'la disquera', Propio: 'el dueño, como ' + PROPIO, Cortesía: 'el estudio, como cortesía' }[p.asume]}.`)}</section>`}
  ${grupo(p) ? '' : tServicios(p)}
  <section><div class="sub"><h2>Pago al equipo</h2>${r.precio ? b('dlg', `pagoequipo|${p.id}`, 'Agregar') : ''}</div>${p.pagos.length ? `<ul class="lista">${p.pagos.map((x, i) => `<li><b>${W(x.w).n}</b><span class="der">${plata(x.v)} fijo</span><span class="suave">${x.p >= x.v ? 'Pagado completo' : `Pagado ${plata(x.p)}, falta ${plata(x.v - x.p)}`}</span>${x.p < x.v && r.precio ? b('dlg', `pagar|${p.id}|${i}`, `Pagar ${plata(cuota(x))}`, 'enl') : '<span></span>'}${x.hs.map(h => `<span class="suave">${fecha(h.f)}</span><span class="der suave">${plata(h.v)}</span>`).join('')}</li>`).join('')}</ul>` : nada('Nadie tiene un pago asignado en este proyecto.')}</section>
  <section><div class="sub"><h2>Gastos</h2>${b('dlg', `gasto|${p.id}`, 'Agregar gasto')}</div>${p.gastos.length ? `<ul class="lista">${p.gastos.map(g => `<li><b>${esc(g[0])}</b><span class="der">${plata(g[1])}</span><span class="suave">Salió de: ${esc(g[2].toLowerCase())}</span><span class="der suave">${fecha(g[3])}</span></li>`).join('')}</ul>` : nada('Sin gastos anotados.')}</section>
  ${c && p.precio ? `<section><div class="sub"><h2>Lo que queda</h2></div>${nada(`${plata(cobro(p))} que paga el cliente menos ${plata(costo(p))} de equipo y gastos: <b style="color:var(--texto)">${cobro(p) < costo(p) ? '-' : ''}${plata(Math.abs(cobro(p) - costo(p)))}</b>`)}</section>` : ''}`;
}
const cuota = x => x.p < x.v / 2 ? Math.round(x.v / 2) - x.p : x.v - x.p;
const enlace = u => `<a href="${esc(u)}" target="_blank" rel="noopener">Abrir enlace</a>`;
/* Formularios */
const campo = (n, t, at = '', nota = '') => `<label>${t}<input class="campo" name="${n}" id="f-${n}" autocomplete="off" ${at}></label>${nota ? `<p class="nota">${nota}</p>` : ''}`;
const ops = (n, t, l, v, tipo = 'radio') => `<fieldset id="g-${n}"><legend>${t}</legend><div class="ops">${l.map((o, i) => { const [k, x] = Array.isArray(o) ? o : [o, o]; return `<label><input type="${tipo}" name="${n}" id="f-${n}-${i}" value="${k}" ${[].concat(v).includes(k) ? 'checked' : ''}><span>${x}</span></label>`; }).join('')}</div></fieldset>`;
const gente = f => `<datalist id="dl">${S.gente.filter(f).map(g => `<option value="${esc(nom(g))}">`).join('')}</datalist>`;
const busca = n => { const x = norm(n); return x && S.gente.find(g => norm(g.a) === x || norm(g.n) === x); };
const enLista = (g, k) => { g[k] = 1; if (k === 'cli') { g.pro = 0; g.e = g.e || 'nuevo'; } return g; };
const persona = (n, k, d) => { let g = busca(n); if (!g) S.gente.push(g = persona0(++S.n, n, '', d)); if (k) enLista(g, k); return g; };
const url = t => { t = t.trim(); if (!t) return ''; try { const u = new URL(t); if (u.protocol === 'https:') return u.href; } catch {} throw 'Ese enlace no es válido. Debe empezar por https://'; };
// Canciones y servicios que se están eligiendo en el formulario de un proyecto nuevo.
function porCrear(f) {
  const tipo = f.elements.tipo.value; if (!['EP', 'Álbum'].includes(tipo)) return [{ n: '', ids: leeServ('u') }];
  let l = f.elements.can.value.split('\n').map(x => x.trim()).filter(Boolean); if (!l.length) l = Array.from({ length: tipo === 'EP' ? 4 : 8 }, (_, i) => 'Canción ' + (i + 1));
  const z = $('#z-porcan'), todas = !!$('#f-todas')?.checked, k = JSON.stringify(l);
  if (z.dataset.k !== k) { const ya = $$('.selsv', z).map((_, i) => leeServ(i)); z.innerHTML = l.map((n, i) => selServ(i, ya[i] || deBase(), `Servicios de ${esc(n)}`, { tit: n, todas: 1 })).join(''); z.dataset.k = k; }
  z.hidden = todas; return l.map((n, i) => ({ n, ids: todas ? [...completa().de] : leeServ(i) }));
}
const DLG = {
  nuevo: gid => ({ t: 'Nuevo proyecto', s: 'Con el nombre y el cliente basta. Lo demás puede esperar.', ok: 'Crear proyecto',
    h: campo('n', 'Nombre', 'required') + ops('tipo', 'Tipo', ['Sencillo', 'EP', 'Álbum', 'Pieza comercial'], 'Sencillo') + ops('de', '¿De quién es?', [['Estudio', 'Estudio'], ['Sello', 'Sello']], 'Estudio') + ops('asume', '¿Quién lo asume?', ASUME, 'Cliente') +
      `<div id="z-art">${campo('art', '<span id="l-art">Cliente</span>', `list="dl" value="${esc(nom(G(gid)))}"`, '')}<p class="nota" id="n-art"></p></div>${gente(() => true)}
      <div id="z-precio">${campo('precio', 'Precio en pesos', `inputmode="numeric" data-plata`)}<p class="nota" id="n-precio"></p>${campo('abono', 'Abono inicial (opcional)', 'inputmode="numeric" data-plata')}</div>
      <div id="z-can"><label>Canciones, una por línea<textarea class="campo" name="can" id="f-can" rows="3" placeholder="Puedes dejarlo vacío y ponerles nombre después"></textarea></label></div>
      <div id="z-uso">${campo('uso', '¿Dónde va a sonar y cuánto dura?', 'placeholder="Radio local, 30 segundos"')}</div>
      <div id="z-uno">${selServ('u', deBase(), 'Servicios. Cada uno agrega sus fases.')}</div>
      <div id="z-todas">${completa() ? '<label class="w"><input type="checkbox" id="f-todas" checked><span>Producción completa en todas<i>Quítalo para elegir los servicios de cada canción.</i></span></label>' : ''}<div id="z-porcan"></div></div>
      <details><summary>Colaboradores y fecha</summary><div id="z-sim">${ops('sim', 'Pista y voces', [['', 'Una después de otra'], ['1', 'A la vez']], '')}</div>${campo('col', 'Colaboradores', 'placeholder="Separados por comas"', 'Quedan en la lista de colaboradores externos.')}<p class="nota" id="n-col"></p>${campo('due', 'Fecha de entrega', `type="date" min="${iso()}"`)}</details>`,
    sync(f) {
      const v = n => f.elements[n].value, cli = v('asume') === 'Cliente', lg = ['EP', 'Álbum'].includes(v('tipo')), cs = porCrear(f), s = cs.flatMap(c => c.ids);
      $('#z-precio').hidden = !cli; $('#z-sim').hidden = !cs.some(c => c.ids.includes('pista') && c.ids.includes('voz')); $('#z-can').hidden = $('#z-todas').hidden = !lg; $('#z-uno').hidden = lg; $('#z-uso').hidden = v('tipo') !== 'Pieza comercial'; $('#z-art').hidden = v('asume') === 'Propio'; $('#l-art').textContent = cli ? 'Cliente' : 'Artista';
      $('#n-col').textContent = v('col').split(',').map(x => resena(x, 1)).filter(Boolean).join(' ');
      const q = busca(v('art')); $('#n-art').textContent = !q ? '' : q.e === 'suspendido' ? 'Ojo: este cliente está suspendido.' : cli && !q.cli ? 'Pasará a la lista de clientes.' : '';
      const l = cs.map(c => sugerido(c.ids)), sin = [...new Set(l.flatMap(z => z.sin))], v1 = suma(l, z => z.v), c1 = suma(l, z => z.c), ya = s.length && !sin.length;
      if (!f.elements.precio.dataset.mano) f.elements.precio.value = ya ? plata(v1) : '';
      $('#n-precio').textContent = ya ? `${cs.length > 1 ? `Es la suma de ${cs.length} canciones` : `Sale de${l[0].paq || ' tus precios'} en Finanzas`}. Puedes cambiarlo.${c1 ? ` Te cuesta ${plata(c1)}.` : ''}` : `${sin.length ? `Falta el precio de ${juntar(sin)} en Finanzas. ` : ''}Si lo dejas vacío, queda por definir.`;
    },
    go(d) {
      const tipo = d.get('tipo'), asume = d.get('asume'), cli = asume === 'Cliente', n = d.get('n').trim(), quien = d.get('art').trim(), cs = porCrear($('#dlg form')), precio = cli ? numero(d.get('precio')) : 0, ab = cli ? numero(d.get('abono')) : 0;
      if (!n) throw 'Escribe el nombre del proyecto.'; if (cli && !quien) throw 'Escribe el nombre del cliente.'; const vacia = cs.find(c => !c.ids.length); if (vacia) throw cs.length > 1 ? `Elige al menos un servicio para ${vacia.n}.` : 'Elige al menos un servicio.'; if (precio && ab > precio) throw 'El abono es mayor que el precio.';
      const g0 = G(gid), mismo = g0 && norm(quien) === norm(nom(g0)) ? g0 : busca(quien);
      const g = asume === 'Propio' ? 0 : cli ? mismo ? enLista(mismo, 'cli') : persona(quien, 'cli', 'Artista') : mismo;
      const p = { id: ++S.n, n, tipo, de: d.get('de'), asume, cli: g ? g.id : 0, art: asume === 'Propio' ? PROPIO : g ? nom(g) : quien || 'Artista por definir', precio, regalos: [], motivo: '', due: d.get('due') || '', uso: tipo === 'Pieza comercial' ? d.get('uso').trim() : '',
        col: d.get('col').split(',').map(x => x.trim()).filter(Boolean).map(x => [persona(x, 'col', 'Colaborador').id, 'Colaborador']),
        can: [], abonos: [], pagos: [], gastos: [], docs: [], trab: [] };
      p.can = cs.map(c => { const z = sugerido(c.ids); return hacerCancion(p, grupo(p) ? c.n : n, c.ids, cli && grupo(p) && !z.sin.length ? z.v : 0); });
      if (d.get('sim')) p.can.forEach(c => { const f = c.f.find(f => f.k === 'voz'); if (f && c.f.some(f => f.k === 'pista')) f.con = 'pista'; });
      S.pro.unshift(p); if (g && ['nuevo', 'reactivar', 'inactivo'].includes(g.e)) g.e = 'activo';
      anota(p, 'Proyecto', `Se creó ${n}.`); if (ab) abonar(p, ab, 'Sin especificar');
      Object.assign(U, { vista: 'proyectos', sel: p.id,  tab: 'Avance', can: p.can[0].id, est: '', pago: '', asume: 'Todos', q: '' }); return ['Proyecto creado', 1];
    } }),
  precio: id => { const p = P(id); return { t: 'Cambiar precio', s: 'Solo tú puedes hacerlo.', ok: 'Guardar precio', h: campo('v', 'Precio nuevo', `inputmode="numeric" data-plata required value="${p.precio ? plata(p.precio) : ''}"`) + ops('m', 'Motivo', ['Rebaja', 'Más trabajo', 'Precio acordado'], p.precio ? 'Rebaja' : 'Precio acordado'),
    go(d) { const v = numero(d.get('v')); if (!v) throw 'Escribe el precio.'; if (v < abonado(p) + regalado(p)) throw `Entre abonos y cortesía ya van ${plata(abonado(p) + regalado(p))}. El precio no puede ser menor.`; p.precio = v; p.motivo = d.get('m'); return 'Precio actualizado'; } }; },
  gasto: id => { const p = P(id); return { t: 'Agregar gasto', ok: 'Guardar gasto', h: campo('n', '¿En qué se gastó?', 'required') + campo('v', 'Valor', 'inputmode="numeric" data-plata required') + cCancion(p) + origen(p.art === PROPIO ? 'Mi bolsillo' : 'Compañía'), sync: syncO,
    go(d) { const v = numero(d.get('v')); if (!v) throw 'Escribe el valor.'; const o = leeO(d); p.gastos.push([d.get('n').trim(), v, o.o, iso(), o.dev, o.m, +d.get('c') || 0]); return 'Gasto guardado'; } }; },
  pagoequipo: id => { const p = P(id), l = pagables().filter(w => !p.pagos.some(x => x.w === w.id)); return { t: 'Pago al equipo', s: l.length ? 'Un valor fijo por este proyecto: la mitad al empezar y la mitad al terminar.' : 'Todo el equipo ya tiene un pago en este proyecto.', ok: l.length ? 'Guardar' : '', h: l.length ? ops('w', '¿A quién?', l.map(w => [w.id, w.n]), l[0].id) + campo('v', 'Valor', 'inputmode="numeric" data-plata required') + '<p class="nota" id="n-eq"></p>' : '',
    sync(f) { if (!l.length) return; const c = costoDe(p, +f.elements.w.value); if (!f.elements.v.dataset.mano) f.elements.v.value = c ? plata(c) : ''; $('#n-eq').textContent = c ? `Según tus precios, le tocan ${plata(c)}.` : ''; },
    go(d) { const v = numero(d.get('v')); if (!v) throw 'Escribe el valor.'; p.pagos.push({ w: +d.get('w'), v, p: 0, hs: [] }); return 'Pago fijo guardado'; } }; },
  espera: (id, ci, k) => ({ t: '¿Qué está esperando?', s: 'El proyecto se verá en amarillo hasta que llegue.', ok: 'Poner en espera', h: ops('o', 'Lo más común', ['Voces', 'Instrumentos', 'Letra', 'Referencia', 'Otra cosa'], 'Voces') + campo('t', 'Detalle (opcional)'),
    go(d) { const o = d.get('o'), t = d.get('t').trim(); if (o === 'Otra cosa' && !t) throw 'Escribe qué falta.'; const f = Fa(id, ci, k); f.st = 'espera'; f.esp = o === 'Otra cosa' ? t : t ? `${o}, ${t}` : o; return 'Quedó en espera'; } }),
  // Las fases que se agregaron desde Servicios viven también en FASES, y hay que quitarlas aparte.
  reiniciar: () => ({ t: 'Reiniciar los datos', s: 'Se borra todo lo que hayas anotado o cambiado en este aparato, en todos los módulos, y vuelven los datos de ejemplo del comienzo.', ok: 'Borrar y reiniciar', h: '', go() {
    Object.keys(S.fasesx).forEach(k => delete FASES[k]); EQUIPO.splice(0, EQUIPO.length, ...EQUIPO0); S = completar(semilla());
    Object.assign(U, JSON.parse(U0), { plegada: U.plegada }); return ['Volvieron los datos de ejemplo', true]; } }),
  devolver: (id, ci, k) => ({ t: 'Devolver ' + FASES[k][0].toLowerCase(), s: 'La persona encargada verá tu comentario.', ok: 'Devolver', h: '<label>¿Qué hay que cambiar?<textarea class="campo" name="t" id="f-t" rows="3" required></textarea></label>', go(d) { const f = Fa(id, ci, k); f.st = 'proc'; f.dev = (f.dev || 0) + 1; f.nota = d.get('t').trim(); return 'Fase devuelta con tu comentario'; } }),
  encargados: (id, ci, k) => { const c = Cn(P(id), ci), f = Fa(id, ci, k), prev = k === 'ent' ? [] : c.f.slice(0, c.f.indexOf(f)); return { t: 'Organizar ' + min(k), ok: 'Guardar',
    h: '<fieldset><legend>¿Quién la hace?</legend>' + activos(...f.enc).filter(w => enFases(w) || f.enc.includes(w.id)).map(w => `<label class="w"><input type="checkbox" name="w" id="f-w${w.id}" value="${w.id}" ${f.enc.includes(w.id) ? 'checked' : ''}><span>${w.n}<i>${w.d}</i></span></label>`).join('') + '</fieldset>' + (k === 'ent' ? '' : ops('lug', '¿Dónde?', [...LUGARES, ['', 'Sin definir']], f.lug)) +
      (prev.length ? ops('con', '¿Cuándo empieza?', [['', 'Cuando se apruebe lo anterior'], ...prev.map(z => [z.k, 'A la vez que ' + min(z.k)])], f.con) : '') + (P(id).can.length > 1 ? `<label class="w" style="margin-top:.5rem"><input type="checkbox" name="todas" id="f-todas"><span>Usar en todas las canciones</span></label>` : ''),
    go(d) {
      const e = d.getAll('w').map(Number), con = d.get('con') || ''; if (!e.length) throw 'Elige al menos una persona.';
      // Una fase empezada no puede quedar esperando a otra.
      const cabe = c => { const l = c.f.map(z => z.k === k ? { ...z, con } : z), q = { f: l }; return l.every(z => ['ok', 'pend'].includes(z.st) || turno(q, z)); };
      if (!cabe(c)) throw 'Ya hay una fase empezada que depende de esto. Apruébala o termina la anterior primero.';
      (d.get('todas') ? P(id).can : [c]).forEach(c => { const f = c.f.find(f => f.k === k); if (!f || f.st === 'ok') return; f.enc = [...e]; if (d.has('lug')) f.lug = d.get('lug'); if (cabe(c)) f.con = con; }); return 'Fase organizada';
    } }; },
  colab: id => ({ t: 'Agregar colaborador', s: 'Elige a alguien o escribe un nombre nuevo.', ok: 'Agregar', sync(f) { $('#n-col').textContent = resena(f.elements.n.value); }, h: elegirCol(id) + campo('n', 'Nombre', 'required list="dl"') + gente(g => g.col) + '<p class="nota" id="n-col"></p>' + campo('p', '¿Qué hace en este proyecto?', 'placeholder="Coros, composición, guitarra"') + campo('tel', 'Teléfono (opcional)', 'type="tel"'), go(d) { const n = d.get('n').trim(); if (!n) throw 'Escribe el nombre.'; const pa = d.get('p').trim() || 'Colaborador', g = persona(n, 'col', pa), t = d.get('tel').trim(); if (t) g.tel = t; const p = P(id); if (p.col.some(c => c[0] === g.id)) throw 'Esa persona ya está en el proyecto.'; p.col.push([g.id, pa]); return 'Colaborador agregado'; } }),
  regalo: id => { const p = P(id), ks = Object.keys(FASES).filter(k => k !== 'ent' && p.can.some(c => c.f.some(f => f.k === k))), de = k => p.regalos.find(x => x[0] === k); return { t: 'Cortesía por partes', s: 'Marca lo que asume el estudio y cuánto vale. El cliente le paga el resto a la empresa.', ok: 'Guardar',
    h: ks.map(k => `<div class="regalo"><label class="w"><input type="checkbox" name="k" id="f-k${k}" value="${k}" ${de(k) ? 'checked' : ''}><span>${FASES[k][0]}</span></label><label id="z-v${k}" hidden>¿Cuánto vale?<input class="campo" name="v${k}" id="f-v${k}" autocomplete="off" inputmode="numeric" data-plata value="${de(k) ? plata(de(k)[1]) : ''}"></label></div>`).join('') + `<p class="nota" id="n-reg"></p>${p.can.length > 1 ? '<p class="nota">Vale para todas las canciones que llevan esa fase.</p>' : ''}`,
    sync(f) { let t = 0; ks.forEach(k => { const si = $('#f-k' + k).checked; $('#z-v' + k).hidden = !si; const e = $('#f-v' + k), s = serviciosVivos().find(s => s.k.join() === k); if (si && !e.value && !e.dataset.mano && s?.v) e.value = plata(s.v * conFase(p, k).length); if (si) t += numero($('#f-v' + k).value); }); $('#n-reg').textContent = !p.precio ? `Regalas ${plata(t)}. El precio está por definir.` : t > p.precio ? 'La cortesía es mayor que el precio.' : `Regalas ${plata(t)}. El cliente paga ${plata(p.precio - t)}.`; },
    go(d) {
      const l = d.getAll('k').map(k => [k, numero(d.get('v' + k))]), t = suma(l, x => x[1]), sin = l.find(x => !x[1]);
      if (sin) throw `Escribe cuánto vale ${min(sin[0])}.`; if (p.precio && t > p.precio) throw 'La cortesía es mayor que el precio.'; if (p.precio && p.precio - t < abonado(p)) throw `El cliente ya abonó ${plata(abonado(p))}. La cortesía puede ser máximo ${plata(p.precio - abonado(p))}.`;
      if (JSON.stringify(l) === JSON.stringify(p.regalos)) return ''; p.regalos = l; anota(p, 'Cortesía', l.length ? `${FASES[l[0][0]][0]}${l.length > 1 ? ' y otras partes' : ''} de ${p.n}, por ${plata(t)}.` : `Se quitó la cortesía de ${p.n}.`); return l.length ? `Cortesía de ${plata(t)} guardada` : 'Cortesía quitada';
    } }; },
};
// Lo que pasa en un proyecto queda en el historial de su cliente.
const anota = (p, m, t) => G(p.cli)?.h.unshift([iso(), m, t, 'Automático']);
const Fa = (id, ci, k) => Cn(P(id), ci).f.find(f => f.k === k);
const codigo = (s = S) => `DEI-${new Date().getFullYear()}-${String(++s.rec).padStart(4, '0')}`;
// Un pago repartido entre varios proyectos es un abono en cada uno, todos con el mismo código de recibo.
const partesDe = r => S.pro.flatMap(p => p.abonos.filter(a => a.r === r).map(a => [p, a]));
const abonar = (p, v, m, u = '', r = codigo(), c = 0) => { const a = { id: ++S.n, v, f: iso(), m, u, r, c }; p.abonos.push(a); if (p.precio) Object.assign(a, { tot: cobro(p), falta: saldo(p) }); anota(p, 'Pago', `Abonó ${plata(v)} a ${aQue(p, a)}.`); return a; };

const equis = `<button type="button" class="icono equis" data-a="cerrarDlg" data-x="" aria-label="Cerrar">${svg('<path d="m6 6 12 12M18 6 6 18"/>')}</button>`;
let D = null;
function abrirDlg(x) {
  const [k, ...a] = x.split('|'), d = DLG[k](...a); D = { x, d };
  $('#dlg').innerHTML = `<form method="dialog" novalidate>${equis}<h2 id="dt">${esc(d.t)}</h2>${d.s ? `<p class="suave">${esc(d.s)}</p>` : ''}${d.h}<p class="mal" role="alert"></p><div class="acciones">${b('cerrarDlg', '', d.no || (d.ok ? 'Cancelar' : 'Cerrar'), 'btn hueco')}${d.ok ? `<button class="btn lleno">${d.ok}</button>` : ''}</div></form>`;
  d.sync?.($('#dlg form')); if (!$('#dlg').open) $('#dlg').showModal();
  // Con teclado físico se empieza a escribir de una vez; en el celular no se abre el teclado solo.
  if (matchMedia('(pointer: fine)').matches) $('#dlg .campo')?.focus();
}
let previo = null, reloj;
function avisar(t, deshacer) {
  clearTimeout(reloj); $('#aviso').innerHTML = `<span>${esc(t)}</span>${deshacer ? '<button data-a="deshacer" data-x="">Deshacer</button>' : ''}`;
  reloj = setTimeout(() => $('#aviso').innerHTML = '', 7000);
}
function cambio(fn, arriba) {
  const antes = JSON.stringify(S), t = fn(); ponReunion(S); previo = antes; const bien = guardar();
  const [m, up] = [].concat(t); pintar(up || arriba);
  if (!bien) avisar('Este navegador no pudo guardar el cambio. Se pierde al cerrar la página.', true); else if (m) avisar(m, true);
}
const A = {
  ir: x => { Object.assign(U, { vista: x, sel: 0, per: 0, tra: 0 }); menu(false); pintar(true); },
  modo: x => { document.documentElement.dataset.modo = x; try { localStorage.setItem('modo', x); } catch {} pintar(); },
  est: x => { if (x === 'ok' && !R().propias) x = 'entregados'; U.est = U.est === x ? '' : x; pintar(); }, plista: x => { U.est = x; pintar(); }, pago: x => { U.pago = U.pago === x ? '' : x; pintar(); }, asume: x => { U.asume = x; pintar(); }, lista: x => { U.lista = x; pintar(); },
  clave: () => { U.plegada = !U.plegada; try { localStorage.setItem('clave', U.plegada ? 'no' : ''); } catch {} pintar(); },
  limpiar: () => { Object.assign(U, { q: '', est: EST[U.est] ? '' : U.est, pago: '', asume: 'Todos' }); pintar(); },
  desplegar: x => { U.abre[x] = !U.abre[x]; pintar(); },
  abrir: x => { const [p, c] = x.split('|').map(Number); const nueva = U.sel !== p, otra = U.vista !== 'proyectos'; Object.assign(U, {  vista: 'proyectos', sel: p, tab: 'Avance' }); if (c || nueva) U.can = c || 0; pintar(otra); if (nueva && innerWidth < 960) scrollTo(0, 0); if (nueva && $('.det')) $('.det').scrollTop = 0; },
  atras: () => { if (history.state?.n) history.back(); else A.ir('inicio'); }, menu: () => menu(false), avisos: () => verAvisos(),
  aviso: x => { const [a, t] = x.split('/'); if (a[0] === 's') return verEv(a.slice(1)); if (a === 'tr') { $('#dlg').close(); A.ir('tareas'); return A.tv('Revisar'); } if (a[0] === 't') return verTar(a.slice(1)); if (a[0] === 'r') return verSal(a.slice(1)); if (a[0] === 'n') return verNo(a.slice(1)); if (a[0] === '$') return A.fin(t); if (a[0] === 'k') { $('#dlg').close(); U.adtab = 'Contratos'; return A.ir('administrativo'); } $('#dlg').close(); if (t === 'Entrega') return A.aentrega(a); A.abrir(a); if (t !== 'Avance') A.tab(t); },
  tab: x => { U.tab = x; pintar(); }, can: x => { U.can = U.can === +x ? 0 : +x; pintar(); },
  nuevo: x => abrirDlg('nuevo|' + x), dlg: abrirDlg, cerrarDlg: () => $('#dlg').close(),
  ponercol: x => { const e = $('#f-n'); e.value = nom(G(x)); e.dispatchEvent(new Event('input', { bubbles: true })); },
  vercomo: () => { menu(false); $('#dlg').innerHTML = `${equis}<h2 id="dt">Ver como otra persona</h2><p class="suave">Comprueba qué ve cada quien antes de darle acceso.</p><div class="grupo" style="margin-top:1rem;display:grid;gap:.4rem">${activos().map(w => b('como', w.id, `<span style="flex:1;text-align:left">${w.n}</span><span class="suave">${esc(nomRol(w))}</span>`, 'btn hueco', `aria-pressed="${w.id === U.yo}" style="width:100%"`)).join('')}</div><div class="acciones">${b('cerrarDlg', '', 'Cerrar', 'btn hueco')}</div>`; D = null; $('#dlg').showModal(); },
  como: x => { U.yo = +x; $('#aviso').innerHTML = ''; Object.assign(U, { est: '', pago: '', asume: 'Todos', q: '' }); const p = P(U.sel); if (p && !cans(p).some(c => c.id === U.can)) U.can = cans(p)[0]?.id || 0; U.tra = 0; Object.assign(U, { tqui: 0, tno: 0 }); if (!entra(U.vista)) U.vista = 'proyectos'; $('#dlg').close(); pintar(true); },
  reiniciar: () => { menu(false); abrirDlg('reiniciar'); },
  deshacer: () => { if (!previo) return; S = JSON.parse(previo); previo = null; completar(S); guardar(); pintar(); avisar('Cambio deshecho'); },
  fst: x => { const [p, c, k, st] = x.split('|'); cambio(() => { const f = Fa(p, c, k); f.st = st; if (st === 'proc') f.esp = ''; else { f.nota = ''; f.env = iso(); } return { proc: 'Fase en proceso', aprobar: 'Enviada al dueño para aprobar' }[st]; }); },
  fok: x => { const [p, c, k] = x.split('|'); cambio(() => { const f = Fa(p, c, k), mz = Cn(P(p), c).mez; if (k === 'mez' && mz.length && !mz.some(m => m[2])) mz[mz.length - 1][2] = true; f.st = 'ok'; f.f = iso(); f.nota = f.esp = ''; const s = actual(Cn(P(p), c)); return `${FASES[k][0]} aprobada. ${s.st === 'pend' ? 'Sigue' : 'Falta'} ${min(s.k)}`; }); pedirEstrellas(p, c, k); },
  freab: x => { const [p, c, k] = x.split('|'); cambio(() => { const q = Cn(P(p), c), y = Fa(p, c, k); y.st = k === 'ent' ? 'pend' : 'proc'; q.ent.forEach(z => { z[3] = 0; if (k !== 'ent') z[1] = false; }); q.f.forEach(z => { if (antes(q, z).includes(y)) z.st = 'pend'; }); return k === 'ent' ? 'Lista para volver a entregar' : 'Fase reabierta'; }); },
  anular: x => { const [p, a] = x.split('|').map(Number); cambio(() => { const l = partesDe(P(p).abonos.find(z => z.id === a).r); l.forEach(([q, z]) => { z.x = 1; anota(q, 'Pago', `Se anuló el abono de ${plata(z.v)} a ${q.n}.`); }); return l.length > 1 ? `Se anuló el pago completo: ${juntar(l.map(([q, z]) => aQue(q, z)))}` : 'Abono anulado'; }); },
  mezok: x => { const [p, c, i] = x.split('|').map(Number); cambio(() => { Cn(P(p), c).mez.forEach((m, j) => m[2] = j === i); return `Mezcla ${i + 1} aprobada`; }); },
  ent: x => { const [p, c, i] = x.split('|').map(Number); cambio(() => { const e = Cn(P(p), c).ent[i]; e[1] = !e[1]; return ''; }); },
  pasar: x => { const [g, k] = x.split('|'); cambio(() => { const z = enLista(G(g), k); z.h.unshift([iso(), 'Ficha', `Pasó a ${k === 'cli' ? 'clientes' : 'prospectos'}.`, 'Automático']); return `${nom(z)} ya está en ${k === 'cli' ? 'clientes' : 'prospectos'}`; }); },
};
const menu = a => { $('#lado').classList.toggle('abierto', a); $('#abrir').setAttribute('aria-expanded', a); };

document.addEventListener('click', ev => {
  const t = ev.target.closest('button');
  if (!ev.target.closest('#lado, #abrir')) menu(false);
  if (ev.target.id === 'dlg') { const r = ev.target.getBoundingClientRect(); if (ev.clientY < r.top || ev.clientY > r.bottom || ev.clientX < r.left || ev.clientX > r.right) ev.target.close(); }
  if (!t) return;
  if (t.id === 'abrir') menu(!$('#lado').classList.contains('abierto')); else if (t.dataset.a) A[t.dataset.a](t.dataset.x);
});
document.addEventListener('input', ev => {
  const e = ev.target;
  if (e.dataset.q) { U[e.dataset.q] = e.value; pintar(); }
  if ('plata' in e.dataset) { const n = numero(e.value); e.value = n ? plata(n) : ''; e.dataset.mano = 1; }
  if (e.closest('#dlg')) { $('.mal').textContent = ''; D?.d.sync?.(e.form); }
});
document.addEventListener('submit', ev => {
  ev.preventDefault();
  if (ev.target.closest('#acceso')) { entrar(); pintar(true); return; }
  const f = ev.target, vac = [...f.elements].find(e => e.required && !e.value.trim() && e.offsetParent);
  if (vac) { $('.mal').textContent = 'Falta completar este campo.'; vac.focus(); return; }
  const rec = S.rec;
  try { cambio(() => D.d.go(new FormData(f))); D = null; $('#dlg').close(); if (S.rec > rec) pagoGuardado(); } catch (e) { if (typeof e !== 'string') { console.error(e); e = 'Algo falló. Intenta de nuevo.'; } $('.mal').textContent = e; }
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('#dlg').open) { menu(false); if (U.vista === 'clientes' && U.per) A.verper(U.per); } });
$('#dlg').addEventListener('close', () => { if (!$('#dlg').open) D = null; });
// Un comprobante por pago: el código se da al guardarlo, y el botón abre siempre el mismo.
const generar = (ref, c = 'btn ch hueco') => b('recibo', ref, 'Generar comprobante', c);
function pagoGuardado() {
  const m = movs().find(m => m.r === `DEI-${new Date().getFullYear()}-${String(S.rec).padStart(4, '0')}`); if (!m) return;
  ventana('Pago guardado', `<p class="suave">${esc(m.n)} pagó ${plata(datosRecibo(m.rec).v)}. Código ${m.r}.</p><div class="acciones col">${generar(m.rec, 'btn lleno')}${b('cerrarDlg', '', 'Ahora no', 'btn hueco')}</div>`);
}
const entrar = () => { Object.assign(U, { vista: 'inicio', sel: 0, per: 0 }); anotarPaso(true); $('#acceso').hidden = true; $('#app').hidden = false; };

/* Arranque */
try { U.plegada = localStorage.getItem('clave') === 'no'; } catch {}
try { S = JSON.parse(localStorage.getItem(CLAVE)); } catch {}
S = completar(S?.v === 1 ? S : semilla());

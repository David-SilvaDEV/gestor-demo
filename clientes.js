// Clientes, prospectos y colaboradores. Es una sola ficha por persona: S.gente.
const ESTADOS = {
  activo: ['Activo', O + '<path d="m8 12.500 2.700 2.700L16 9.500"/>'],
  reactivar: ['Por reactivar', '<path d="M4 12a8 8 0 1 0 2.600-5.900L4 8.500"/><path d="M4 4v4.500h4.500M12 8v4.500l3 1.800"/>'],
  inactivo: ['Inactivo', O + '<path d="M8 12h8"/>'],
  suspendido: ['Suspendido', O + '<path d="m5.700 5.700 12.600 12.600"/>'],
  nuevo: ['Nuevo', O + '<path d="M12 8v8M8 12h8"/>'],
  sello: ['Sello', O + '<circle cx="12" cy="12" r="2.500"/>'],
};
const LINEAS = ['Todo', 'Estudio', 'Sello'], TABS = ['Resumen', 'Proyectos', 'Pagos', 'Documentos', 'Historial', 'Contactos'];
const LISTAS = { Clientes: 'cli', Prospectos: 'pro', Colaboradores: 'col', 'Artistas Deities': 'sel' }, UNO = { cli: 'Cliente', pro: 'Prospecto', col: 'Colaborador' };
const EVALUA = ['Excelente', 'Bueno', 'Regular', 'Muy difícil'], MEDIOS = ['WhatsApp', 'Llamada', 'Instagram', 'Correo', 'Reunión', 'Otro'];

/* Reglas: los proyectos no se copian en la ficha, se buscan en S.pro. */
const suyos = g => S.pro.filter(p => p.cli === g.id), ayuda = g => S.pro.filter(p => p.cli !== g.id && p.col.some(c => c[0] === g.id));
const abiertos = l => l.filter(p => estPro(p) !== 'ok').length;
const debe = g => suma(suyos(g).filter(cobra), saldo) + suma(deudasDe(g), saldoD);
const enLinea = g => U.linea === 'Todo' || suyos(g).some(p => p.de === U.linea) || g.ant.some(a => a[1] === U.linea) || (U.linea === 'Estudio' && !suyos(g).length && !g.ant.length);
const hace = f => {
  const [y, m, d] = f.split('-'), n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(y, m - 1, d)) / DIA);
  return n < 1 ? 'Hoy' : n === 1 ? 'Ayer' : n < 60 ? `Hace ${n} días` : `Hace ${Math.round(n / 30)} meses`;
};
// Artistas Deities: los mismos de Finanzas, con '0' para el dueño como artista. No es otra lista guardada: sale del estado Sello y de quién asume cada proyecto.
// Quién asume un proyecto es cosa de plata, así que sin ese permiso solo cuentan los del estado Sello.
const losArtistas = () => [...new Set([...(W(1).ar ? ['0'] : []), ...(R().dinero ? artistas() : S.gente.filter(g => g.cli && g.e === 'sello').map(g => String(g.id)))])].filter(k => k === '0' || (G(k) && !G(k).arch));
const ultimo = g => { const h = g.h.find(h => MEDIOS.includes(h[1])); return h ? hace(h[0]) : 'Sin contacto'; };
const cuenta = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

/* Calificación de colaboradores: la ven el dueño y el administrativo, y solo el dueño la cambia. Una por proyecto; p = 0 es una calificación general. */
const ESTRELLA = '<path d="m12 3.500 2.600 5.400 5.900.800-4.300 4.100 1.100 5.900L12 16.800l-5.300 2.900 1.100-5.900L3.500 9.700l5.900-.800z"/>';
const califEn = (g, p) => g.cal.find(c => c.p === p);
const califica = g => g.cal.length ? EVALUA[Math.round(suma(g.cal, c => EVALUA.indexOf(c.v)) / g.cal.length)] : '';
const TONO = { Excelente: 'ok', Bueno: 'proc', Regular: 'espera', 'Muy difícil': 'tarde' };
const estrella = v => v ? `<span class="est c-${TONO[v]}">${svg(ESTRELLA)}${v}</span>` : '<span class="est c-pend">' + svg(ESTRELLA) + 'Sin calificar</span>';
// Lo que se sabe de alguien al elegirlo para un proyecto.
const resena = (n, conNombre) => {
  const g = R().aprueba && busca(n); if (!g || !(g.col || g.cal.length)) return '';
  const t = g.cal.find(c => c.t), v = califica(g); return `${conNombre ? nom(g) + ': ' : ''}${v || 'Sin calificar'}.${t ? ` Nota: ${t.t}` : ''}`;
};
const elegirCol = id => {
  const l = S.gente.filter(g => g.col && !P(id).col.some(c => c[0] === g.id)), orden = g => g.cal.length ? EVALUA.indexOf(califica(g)) : 9;
  return l.length ? `<div class="elegir">${l.sort((a, z) => orden(a) - orden(z)).map(g => `<button type="button" data-a="ponercol" data-x="${g.id}"><span><b>${esc(nom(g))}</b><i>${esc(g.d)}</i></span>${R().aprueba ? estrella(califica(g)) : ''}</button>`).join('')}</div>` : '';
};

/* Piezas */
// La carita sale en la foto cuando la persona ya tiene calificación. Solo la ve quien puede ver las calificaciones.
const CARAS = { Excelente: '<path d="M7.500 13.500h9a4.500 4.500 0 0 1-9 0z" fill="currentColor"/>', Bueno: '<path d="M8 14.200c1.100 1.500 2.400 2.200 4 2.200s2.900-.700 4-2.200"/>', Regular: '<path d="M8.500 15.300h7"/>', 'Muy difícil': '<path d="M8 16.400c1.100-1.500 2.400-2.200 4-2.200s2.900.700 4 2.200"/>' };
const carita = v => v && R().califica ? `<span class="carita c-${TONO[v]}" role="img" aria-label="Calificación: ${v}" title="${v}">${svg(O + '<path d="M9 9.500v.500M15 9.500v.500" stroke-width="2.200"/>' + CARAS[v])}</span>` : '';
const califDe = g => (g.cli && g.ev) || califica(g);
const foto = (g, v) => `<span class="foto">${g.por ? `<img src="${esc(g.por)}" alt="">` : `<span aria-hidden="true">${esc(nom(g)[0].toUpperCase())}</span>`}${carita(v)}</span>`;
const CAMARA = '<path d="M4 8.500h3.500L9 6h6l1.500 2.500H20V19H4z"/><circle cx="12" cy="13.500" r="3"/>';
const fotoE = (g, k = 'g', v) => R().crea ? `<button class="confoto" data-a="${g.por ? 'verportada' : 'portada'}" data-x="${k}|${g.id}" aria-label="${g.por ? 'Cambiar' : 'Agregar'} foto de ${esc(nom(g))}">${foto(g, v)}<span>${svg(CAMARA)}</span></button>` : foto(g, v);
const estG = g => g.cli ? `<span class="est e-${g.e}">${svg(ESTADOS[g.e][1])}${ESTADOS[g.e][0]}</span>` : `<span class="etq">${UNO[g.pro ? 'pro' : 'col']}</span>`;
const pasos = g => !R().crea ? '' : g.cli ? '' : (g.pro ? '' : b('pasar', `${g.id}|pro`, 'Pasar a prospectos')) + b('pasar', `${g.id}|cli`, 'Pasar a clientes');
const falta = t => `<span class="falta">${t}</span>`;

/* Lista */
function clientes() {
  const k = LISTAS[U.lista], r = R(), s = G(U.per);
  return cabeza() + `<div class="cab"><h1>Clientes</h1>${r.crea ? b('dlg', 'persona', svg(I.mas) + { cli: 'Nuevo cliente', pro: 'Nuevo prospecto', col: 'Nuevo colaborador', sel: 'Nuevo artista' }[k], 'btn lleno') : ''}</div>
  <div class="listas">${seg('tabs', Object.keys(LISTAS), U.lista, 'lista', 'Lista')}</div>
  <div class="barra"><div class="busca">${svg(I.busca)}<input class="campo" data-q="cq" type="search" placeholder="Nombre, teléfono o Instagram" aria-label="Buscar personas" value="${esc(U.cq)}"></div>${k === 'cli' ? seg('lineas', LINEAS, U.linea, 'linea', 'Línea') : ''}</div>
  ${k === 'cli' ? tablaClientes(s) : k === 'sel' ? tablaArtistas() : tablaOtros(k)}`;
}
const coincide = g => !U.cq || norm([g.n, g.a, g.tel, g.mail, g.ig].join(' ')).includes(norm(U.cq));
function tablaClientes(s) {
  const base = S.gente.filter(g => g.cli && enLinea(g) && coincide(g)), ver = base.filter(g => U.estado === 'todos' || g.e === U.estado);
  return `<div class="estados" role="group" aria-label="Estado">${[['todos', ['Todos']], ...Object.entries(ESTADOS)].map(([e, v]) => `<button data-a="estado" data-x="${e}" aria-pressed="${U.estado === e}">${v[0]}<span>${e === 'todos' ? base.length : base.filter(g => g.e === e).length}</span></button>`).join('')}</div>
  <div class="zona ${s ? 'conper' : ''}">${ver.length ? `<div><div class="cfila titulos"><span>Cliente</span><span>Proyectos</span><span>Estado</span><span>${R().califica ? 'Evaluación' : ''}</span><span>Último contacto</span></div><div class="grupo">${ver.map(g => {
    const l = suyos(g), t = l.length + g.ant.length;
    return `<button class="cfila tinte e-${g.e}" data-a="verper" data-x="${g.id}" aria-pressed="${g.id === U.per}"><span class="persona">${foto(g, g.ev)}<span><b>${esc(nom(g))}</b><i>${esc(g.a ? g.n : g.d)}</i></span></span>
    <span class="oc">${t ? `${abiertos(l)} de ${t} activos` : 'Ninguno'}</span>${estG(g)}<span class="oc">${R().califica ? g.ev || 'Sin evaluar' : ''}</span><span class="oc suave">${ultimo(g)}</span></button>`; }).join('')}</div></div>`
    : `<div class="vacio"><img src="contacto.webp" alt=""><h2>Nadie coincide con esa búsqueda</h2><p class="suave">Prueba con otro nombre o quita los filtros.</p>${b('limpiarc', '', 'Quitar filtros')}</div>`}${s ? rapida(s) : ''}</div>`;
}
const rapida = g => { const l = suyos(g), d = debe(g); return `<aside class="rapida" aria-label="Vista rápida"><header>${foto(g, califDe(g))}<button class="icono" data-a="verper" data-x="${g.id}" aria-label="Cerrar vista rápida">${svg('<path d="m6 6 12 12M18 6 6 18"/>')}</button></header>
  <div class="nombre">${esc(nom(g))}</div><p class="suave">${esc(g.a ? g.n : g.d)}</p>
  <dl><div><dt>Estado</dt><dd>${estG(g)}</dd></div><div><dt>Proyectos</dt><dd>${cuenta(abiertos(l), 'activo', 'activos')}, ${l.length + g.ant.length} en total</dd></div>${R().dinero ? `<div><dt>Debe</dt><dd>${d ? plata(d) : 'Nada'}</dd></div>` : ''}${R().califica ? `<div><dt>Evaluación</dt><dd>${g.ev || 'Sin evaluar'}</dd></div>` : ''}<div><dt>Último contacto</dt><dd>${ultimo(g)}</dd></div><div><dt>Teléfono</dt><dd>${esc(g.tel) || falta('Falta')}</dd></div></dl>
  <div class="acciones">${b('ficha', g.id, 'Abrir ficha', 'btn lleno')}${R().dinero && porAbonar(g.id).length ? b('dlg', `abonocli|${g.id}`, 'Anotar pago', 'btn hueco') : ''}</div></aside>`; };
function tablaOtros(k) {
  const todos = S.gente.filter(g => g[k]), l = todos.filter(coincide);
  return `<p class="suave explica">${k === 'col' ? 'Artistas y productores externos que participan en un proyecto. Al pasarlos a otra lista, siguen apareciendo aquí.' : 'Personas interesadas que todavía no son clientes.'}</p>
  ${l.length ? `<ul class="lista">${l.map(g => { const n = suyos(g).length + ayuda(g).length; return `<li><button class="persona ancho" data-a="ficha" data-x="${g.id}">${foto(g, k === 'col' ? califica(g) : '')}<span><b>${esc(nom(g))}</b><i>${esc([g.d, g.tel || g.mail || 'Sin contacto'].join(', '))}</i></span><span class="der suave">${cuenta(n, 'proyecto', 'proyectos')}</span>${svg(I.der)}</button>
  ${k === 'col' && R().califica ? `<div class="cali ancho">${estrella(califica(g))}${R().aprueba ? b('dlg', `calificar|${g.id}`, 'Calificar', 'enl', `aria-label="Calificar a ${esc(nom(g))}"`) : ''}</div>` : ''}
  ${k === 'col' && (g.cli || g.pro) || R().crea ? `<div class="acciones ancho">${k === 'col' && g.cli ? '<span class="etq">Ya es cliente</span>' : k === 'col' && g.pro ? '<span class="etq">Ya es prospecto</span>' : ''}${pasos(g)}</div>` : ''}</li>`; }).join('')}</ul>` : nada(todos.length ? 'Nadie coincide con esa búsqueda.' : 'Esta lista está vacía.')}`;
}

function tablaArtistas() {
  const todos = losArtistas(), yo1 = { n: PROPIO, por: W(1).por }, l = todos.filter(k => k === '0' ? !U.cq || norm(PROPIO).includes(norm(U.cq)) : coincide(G(k)));
  return `<p class="suave explica">Entran los clientes con estado Sello${R().dinero ? ' y los artistas con proyectos que asume Deities' : ''}. Siguen apareciendo en Clientes.</p>
  ${l.length ? `<ul class="lista">${l.map(k => { const g = +k ? G(k) : yo1, n = (+k ? suyos(g) : S.pro.filter(p => p.asume === 'Propio')).length, h = `${foto(g, +k ? califDe(g) : '')}<span><b>${esc(nom(g))}</b><i>${esc(+k ? [g.d, g.tel || g.mail || 'Sin contacto'].join(', ') : 'El dueño, como artista')}</i></span><span class="der suave">${cuenta(n, 'proyecto', 'proyectos')}</span>`;
    return `<li>${+k ? `<button class="persona ancho" data-a="ficha" data-x="${g.id}">${h}${svg(I.der)}</button>` : `<div class="persona ancho">${h}</div>`}${R().caja ? `<div class="acciones ancho">${b('verinv', k, 'Ver inversión', 'enl', `aria-label="Ver la inversión en ${esc(nom(g))}"`)}</div>` : ''}</li>`; }).join('')}</ul>` : nada(todos.length ? 'Nadie coincide con esa búsqueda.' : 'Todavía no hay artistas de Deities.')}`;
}

/* Documentos de un cliente: se leen de sus proyectos y de los contratos sin proyecto que llevan su nombre. */
function docsCliente(g) {
  const l = suyos(g), sin = S.con.map((d, i) => ({ p: null, d, i })).filter(x => veCon(null, x.d) && !x.d[8]?.w && busca(x.d[8]?.n || '') === g);
  const uno = p => { const ds = docsVe(p), cs = consDe(p); return seccion(esc(p.n), `<span class="acciones">${b('irdocs', p.id, 'Ver proyecto', 'btn ch hueco', `aria-label="Ver los documentos en el proyecto ${esc(p.n)}"`)}${b('dlg', `doc|${p.id}`, 'Agregar documento', 'btn ch hueco', `aria-label="Agregar documento a ${esc(p.n)}"`)}</span>`, '', `${faltaCon(p)}${ds.length || cs.length ? `<ul class="lista">${ds.map(([d, i]) => filaDoc(p, d, i)).join('')}${cs.map(([c, k, i]) => filaCons(p, c, k, i, 1)).join('')}</ul>` : ''}`); };
  return `<p class="suave">Contratos y papeles de todos sus proyectos. Solo los ven el dueño y el administrativo.${R().dinero ? ' Los comprobantes de pago están en Pagos.' : ''}</p>${l.map(uno).join('')}${sin.length ? seccion('Sin proyecto', '', '', `<ul class="lista">${sin.map(x => filaCon(x, 0)).join('')}</ul>`) : ''}${l.length || sin.length ? '' : nada('Todavía no tiene proyectos ni contratos.')}`;
}

/* Ficha */
function ficha() {
  const g = G(U.per), r = R(), l = suyos(g), a = ayuda(g), d = debe(g), tabs = TABS.filter(x => x === 'Pagos' ? r.dinero : x === 'Documentos' ? r.docs : true), t = tabs.includes(U.ptab) ? U.ptab : 'Resumen', hist = g.h.filter(h => r.dinero || !(/\$/.test(h[2]) || ['Pago', 'Deuda', 'Cortesía', 'Precio'].includes(h[1]))), man = managersDe(g), reg = suma(l.filter(cobra), regalado);
  const dl = f => `<dl>${f.map(([x, y]) => `<div><dt>${x}</dt><dd>${y ? esc(y) : falta('Por completar')}</dd></div>`).join('')}</dl>`;
  const pro = (p, papel) => { const e = estPro(p); return `<li><button class="deper tinte c-${e}" data-a="abrir" data-x="${p.id}"><b>${esc(p.n)}</b>${svg(I.der)}<span class="est c-${e}">${ico(e)}${esc(frasePro(p))}</span>${barra(pct(p.can), e)}${papel ? `<span class="suave">${esc(papel)}</span>` : r.dinero ? pago(p) : ''}</button></li>`; };
  const T = {
    Resumen: () => `<div class="dos"><div><h2>Datos</h2>${dl([['Nombre', g.n], ['Teléfono', g.tel], ['Correo', g.mail], ['Instagram', g.ig], ['Ciudad', g.ciudad]])}</div>
      <div><h2>Relación con Deities</h2>${dl([['Listas', Object.keys(UNO).filter(k => g[k]).map(k => UNO[k]).concat(losArtistas().includes(String(g.id)) ? 'Artista Deities' : []).join(', ')], ['Proyectos activos', String(abiertos(l))], ...(man.length ? [['Mánager', juntar(man.map(w => w.n))]] : []), ...(r.dinero ? [['Debe', d ? plata(d) : 'Nada']] : []), ...(reg && r.dinero ? [['Cortesías recibidas', plata(reg)]] : []), ...(g.cli && r.califica ? [['Evaluación', g.ev || 'Sin evaluar']] : []), ['Próxima cita', sesDeGente(g) ? `${mayus(cuando(sesDeGente(g).f))}, ${hora(sesDeGente(g).a)}` : 'Ninguna'], ['Último contacto', ultimo(g)], ...(llegoPor(g) ? [['Llegó por', llegoPor(g)]] : [])])}</div></div>${g.col && r.califica ? `<section><div class="sub"><h2>Como colaborador</h2>${r.aprueba ? b('dlg', `calificar|${g.id}`, 'Calificar') : ''}<p>Solo lo ven el dueño y el administrativo.</p></div>${g.cal.length ? `<ul class="lista">${g.cal.map(c => `<li>${estrella(c.v)}<span class="der suave">${hace(c.f)}</span><span class="ancho">${esc(c.p ? P(c.p)?.n || 'Proyecto anterior' : 'General')}</span>${c.t ? `<span class="suave ancho">${esc(c.t)}</span>` : ''}</li>`).join('')}</ul>` : nada('Todavía no tiene calificaciones.')}</section>` : ''}`,
    Proyectos: () => `<section><div class="sub"><h2>${l.length ? cuenta(l.length, 'proyecto', 'proyectos') : 'Proyectos'}</h2>${r.crea ? b('nuevo', g.id, svg(I.mas) + 'Nuevo proyecto', 'btn ch lleno') : ''}</div>${l.length ? `<ul class="lista">${l.map(p => pro(p)).join('')}</ul>` : nada('Todavía no tiene proyectos propios en el gestor.')}</section>
      ${a.length ? `<section><div class="sub"><h2>Colabora en</h2></div><ul class="lista">${a.map(p => pro(p, p.col.find(c => c[0] === g.id)[1])).join('')}</ul></section>` : ''}
      ${g.ant.length ? `<section><div class="sub"><h2>Antes del gestor</h2></div><ul class="lista">${g.ant.map(x => `<li><b>${esc(x[0])}</b><span class="der">${x[2]}</span><span class="suave">${x[1]}</span><span class="der suave">${hace(x[3])}</span></li>`).join('')}</ul></section>` : ''}`,
    Pagos: () => pagosCliente(g),
    Documentos: () => docsCliente(g),
    Historial: () => `<section><div class="sub"><h2>Lo que ha pasado</h2></div>${hist.length ? `<ul class="lista">${hist.map(h => `<li><b>${esc(h[1])}</b><span class="der suave">${hace(h[0])}</span><span>${esc(h[2])}</span><span class="der suave">${h[3]}</span></li>`).join('')}</ul>` : nada('Todavía no hay nada anotado.')}</section>`,
    Contactos: () => `<section><div class="sub"><h2>Personas relacionadas</h2>${b('dlg', `contacto|${g.id}`, 'Agregar contacto')}</div>${g.k.length ? `<ul class="lista">${g.k.map(k => `<li><b>${esc(k[0])}</b><span class="der">${esc(k[1])}</span><span class="suave">${esc(k[2]) || 'Sin teléfono'}</span></li>`).join('')}</ul>` : nada('Agrega aquí a su mánager, abogado o quien lo represente.')}</section>`,
  };
  return cabeza() + `<div class="ficha"><div class="portada">${fotoE(g, 'g', califDe(g))}<div class="txt"><h1>${esc(nom(g))}</h1><div class="datos">${estG(g)}<span class="suave">${esc(g.a ? `${g.n}, ${g.d.toLowerCase()}` : g.d)}</span></div></div>
    <div class="acciones">${b('dlg', `anotar|${g.id}`, 'Anotar comunicación', 'btn lleno')}${r.dinero && porAbonar(g.id).length ? b('dlg', `abonocli|${g.id}`, 'Anotar pago', 'btn hueco') : ''}${b('dlg', `editar|${g.id}`, 'Editar', 'btn hueco')}${r.agenda ? b('dlg', `reunion|${g.id}`, 'Agendar reunión', 'btn hueco') : ''}${pasos(g)}</div></div>
    ${seg('tabs', tabs, t, 'ptab', 'Secciones de la ficha')}<div class="hoja">${T[t]()}</div></div>`;
}

/* Formularios */
Object.assign(DLG, {
  persona: () => ({ t: 'Nueva persona', s: 'Solo el nombre es obligatorio. Lo demás se completa después.', ok: 'Guardar',
    h: campo('n', 'Nombre completo o razón social', 'required') + '<div class="parecido" id="parecido" role="status" hidden></div>' + campo('a', 'Nombre artístico') + campo('tel', 'Teléfono o WhatsApp', 'type="tel"') + campo('d', '¿Qué hace?', 'placeholder="Cantante, productor, empresa"') + ops('k', '¿En qué lista va?', Object.entries(LISTAS).map(([t, k]) => [k, t]), LISTAS[U.lista]),
    sync(f) {
      const g = busca(f.elements.n.value) || busca(f.elements.a.value), p = $('#parecido', f); p.hidden = !g;
      if (g) p.innerHTML = `Ya existe alguien parecido: <b>${esc(g.n)}</b>. Si es otra persona, puedes continuar.<br>${b('ficha', g.id, 'Ver su ficha', '')}`;
    },
    go(d) {
      const n = d.get('n').trim(), k = d.get('k'); if (!n) throw 'Escribe el nombre.';
      const g = enLista(persona0(++S.n, n, d.get('a').trim(), d.get('d').trim() || 'Persona', { tel: d.get('tel').trim(), ...(k === 'sel' ? { e: 'sello' } : {}), h: [[iso(), 'Ficha', `${UNO[k] || 'Artista Deities'} registrado.`, 'Automático']] }), k === 'sel' ? 'cli' : k);
      S.gente.unshift(g); Object.assign(U, { vista: 'ficha', per: g.id, ptab: 'Resumen', sel: 0, lista: Object.keys(LISTAS).find(t => LISTAS[t] === k) }); return ['Persona guardada', 1];
    } }),
  editar: id => { const g = G(id), v = x => `value="${esc(g[x])}"`; return { t: 'Editar ficha', ok: 'Guardar',
    h: campo('n', 'Nombre completo o razón social', 'required ' + v('n')) + campo('a', 'Nombre artístico', v('a')) + campo('d', '¿Qué hace?', v('d')) + campo('tel', 'Teléfono o WhatsApp', 'type="tel" ' + v('tel')) + campo('mail', 'Correo', 'type="email" ' + v('mail')) + campo('ig', 'Instagram', v('ig')) + campo('ciudad', 'Ciudad', v('ciudad')) +
      (g.cli ? ops('e', 'Estado', Object.entries(ESTADOS).map(([k, x]) => [k, x[0]]), g.e) + (R().califica ? ops('ev', 'Evaluación', [['', 'Sin evaluar'], ...EVALUA], g.ev) : '') : ''),
    go(d) {
      if (!d.get('n').trim()) throw 'Escribe el nombre.';
      for (const x of ['n', 'a', 'd', 'tel', 'mail', 'ig', 'ciudad']) G(id)[x] = d.get(x).trim();
      const z = G(id); z.d = z.d || 'Persona';
      if (z.cli) { if (d.get('e') !== z.e) z.h.unshift([iso(), 'Estado', `Pasó de ${ESTADOS[z.e][0]} a ${ESTADOS[d.get('e')][0]}.`, 'Automático']); z.e = d.get('e'); if (d.has('ev')) z.ev = d.get('ev'); }
      return 'Ficha guardada';
    } }; },
  anotar: id => ({ t: 'Anotar comunicación', ok: 'Guardar', h: ops('m', 'Medio', MEDIOS, 'WhatsApp') + ops('i', '¿Quién inició?', [['el cliente', nom(G(id)).replace(/[<>&"]/g, '')], ['Deities', 'Deities']], 'el cliente') + campo('t', '¿De qué se habló?', 'required'),
    go(d) { const g = G(id), i = d.get('i'); g.h.unshift([iso(), d.get('m'), d.get('t').trim(), 'Inició ' + (i === 'el cliente' && !g.cli ? nom(g) : i)]); if (i !== 'Deities' && ['reactivar', 'inactivo'].includes(g.e)) g.e = 'activo'; U.ptab = 'Historial'; return 'Comunicación anotada'; } }),
  calificar: (id, pid) => { const g = G(id), l = ayuda(g).concat(suyos(g).filter(p => p.col.some(c => c[0] === g.id))), c = califEn(g, +pid || 0); return { t: `Calificar a ${nom(g)}`, s: 'Solo lo ven tú y el administrativo.', ok: 'Guardar',
    h: (pid ? `<p class="nota">Por su trabajo en ${esc(P(pid).n)}.</p>` : l.length ? ops('p', '¿Por cuál trabajo?', [[0, 'En general'], ...l.map(p => [p.id, esc(p.n)])], 0) : '') + ops('v', '¿Cómo fue trabajar con esta persona?', EVALUA, c?.v || '') + `<label>Nota (opcional)<textarea class="campo" name="t" id="f-t" rows="2" placeholder="Puntualidad, calidad, trato">${esc(c?.t || '')}</textarea></label>`,
    go(d) { const v = d.get('v'), p = +(pid || d.get('p') || 0); if (!v) throw 'Elige una calificación.'; const z = G(id); z.cal = [{ p, v, t: d.get('t').trim(), f: iso() }, ...z.cal.filter(c => c.p !== p)]; return `Calificaste a ${nom(z)}`; } }; },
  contacto: id => ({ t: 'Agregar contacto', ok: 'Agregar', h: campo('n', 'Nombre', 'required') + campo('p', '¿Qué es?', 'placeholder="Mánager, abogado, contador"') + campo('tel', 'Teléfono (opcional)', 'type="tel"'),
    go(d) { G(id).k.push([d.get('n').trim(), d.get('p').trim() || 'Contacto', d.get('tel').trim()]); return 'Contacto agregado'; } }),
});

Object.assign(A, {
  linea: x => { U.linea = x; pintar(); }, estado: x => { U.estado = x; pintar(); }, ptab: x => { U.ptab = x; pintar(); },
  lista: x => { U.lista = x; U.per = 0; pintar(); },
  verinv: k => { U.fart = k; U.fha = 0; A.fin('Artistas'); },
  irdocs: x => { A.abrir(x); A.tab('Documentos'); },
  limpiarc: () => { Object.assign(U, { linea: 'Todo', estado: 'todos', cq: '' }); pintar(); },
  verper: x => { U.per = U.per === +x ? 0 : +x; pintar(); $(`.cfila[data-x="${x}"]`)?.focus({ preventScroll: true }); },
  // "ficha|proyecto": si se llega desde un proyecto, abre en Proyectos.
  ficha: x => { const [g, p] = x.split('|').map(Number); $('#dlg').close(); Object.assign(U, { vista: 'ficha', per: g, ptab: p ? 'Proyectos' : 'Resumen', sel: 0 }); pintar(true); },
});

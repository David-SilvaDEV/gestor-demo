// Trabajadores: equipo, roles, permisos, áreas y rendimiento. La gente vive en S.equipo y las áreas en S.areas.
// Mientras no haya cuentas ni servidor, los permisos solo se simulan con "Ver como".

/* Permisos: [clave, qué es, nota, permiso que necesita] */
const PERMISOS = [
  ['todo', 'Ve todos los proyectos', 'Si lo apagas, solo ve las fases que le asignes.'],
  ['contactos', 'Ve los clientes y sus contactos', 'También prospectos y colaboradores.', 'todo'],
  ['dinero', 'Ve cobros, precios y gastos', 'Nunca la caja, los sueldos ni lo que tomas para ti.', 'contactos'],
  ['califica', 'Ve las calificaciones y caritas', 'De clientes y colaboradores. Solo tú las cambias.', 'contactos'],
  ['docs', 'Ve los documentos', 'Contratos de los proyectos que ve, y anota si se firmaron. Las facturas y hacer contratos, solo si ve cobros.'],
  ['agenda', 'Agenda sesiones y reuniones', 'Si lo apagas, las propone y tú las aceptas.'],
  ['propone', 'Propone sesiones y reuniones', 'Cuentan cuando tú las aceptas.'],
  ['creap', 'Crea proyectos', 'Solo con las fases que hace. No ve ni pone precios: tú completas el cliente y el precio.'],
  ['vecon', 'Ve los contratos de sus artistas', 'Con los valores que estén escritos ahí.'],
  ['contratos', 'Sube contratos', 'No valen hasta que los apruebes.'],
  ['plantillas', 'Descarga plantillas de contratos', ''],
  ['recursos', 'Maneja equipos y préstamos', 'Todo Recursos. Los costos, solo si ve cobros. Si lo apagas, ve solo lo que tiene prestado.'],
  ['mispagos', 'Ve sus propios pagos', 'Lo que ha recibido y lo que falta. Nunca los de otros.'],
];
const esRol = (w, k) => w.roles.includes(k), soloMan = w => esRol(w, 'manager') && !esRol(w, 'admin');
// Un mánager nunca ve pagos, contactos ni proyectos de otros, así que esos permisos ni se le ofrecen.
const aplica = (w, k) => ['vecon', 'contratos'].includes(k) ? soloMan(w) : ['todo', 'contactos', 'dinero', 'califica', 'docs', 'agenda', 'recursos'].includes(k) ? !soloMan(w) : k === 'creap' ? esRol(w, 'productor') : k !== 'mispagos' || w.lado !== 'artista';
const deRol = w => Object.assign({}, ...w.roles.map(k => ROLES[k].da));
const necesita = k => PERMISOS.find(p => p[0] === k)[3], dependen = k => PERMISOS.filter(p => p[3] === k).flatMap(p => [p[0], ...dependen(p[0])]);
const cadena = k => k ? [k, ...cadena(necesita(k))] : [];
const nomRol = w => mayus(juntar(w.roles.map((k, i) => i ? ROLES[k].n.toLowerCase() : ROLES[k].n)));
function permisos(w) {
  if (esRol(w, 'dueno')) return { n: 'Dueño', dinero: 1, docs: 1, contactos: 1, aprueba: 1, caja: 1, califica: 1, agenda: 1, espacios: 1, crea: 1, asigna: 1, precio: 1, todo: 1, plantillas: 1, recursos: 1 };
  const da = deRol(w), r = { n: nomRol(w) };
  for (const [k, , , nec] of PERMISOS) r[k] = aplica(w, k) && (!nec || r[nec]) && (w.perm[k] ?? da[k]) ? 1 : 0;
  if (r.agenda) r.propone = 0;
  r.trabaja = esRol(w, 'productor') ? 1 : 0; r.artistas = esRol(w, 'manager') && !r.todo ? 1 : 0; r.propias = !r.todo && !r.artistas ? 1 : 0; r.ext = w.lado === 'artista' ? 1 : 0;
  return r;
}
// Solo se guarda lo que cambia frente al rol.
const limpiaPerm = w => { const da = deRol(w); for (const k in w.perm) if (!aplica(w, k) || !!w.perm[k] === !!da[k]) delete w.perm[k]; };

/* Equipo */
const activos = (...ids) => EQUIPO.filter(w => !w.x || ids.includes(w.id));
const enFases = w => esRol(w, 'dueno') || esRol(w, 'productor'), pagables = () => activos().filter(w => w.id !== 1 && w.lado !== 'artista');
const areasDe = w => S.areas.filter(a => a.w.includes(w.id));
const abiertasDe = w => S.pro.flatMap(p => p.can.flatMap(c => c.f.filter(f => f.st !== 'ok' && f.k !== 'ent' && f.enc.includes(w.id)).map(f => [p, c, f])));
const anotaW = (w, t) => w.h.unshift([iso(), t]);

/* Mánagers y sus artistas */
const delSello = p => invierte(p) || p.de === 'Sello' || G(p.cli)?.e === 'sello';
const llevo = (p, w = yo()) => !!p && ((w.art.includes('sello') && delSello(p)) || w.art.includes(p.asume === 'Propio' ? '0' : String(p.cli || -1)));
const llevaA = (w, g) => w.art.includes(String(g.id)) || (w.art.includes('sello') && (g.e === 'sello' || suyos(g).some(delSello)));
const managersDe = g => activos().filter(w => esRol(w, 'manager') && llevaA(w, g));
const misArtistas = () => S.gente.filter(g => g.cli && llevaA(yo(), g));
const nomArtW = w => w.art.map(k => k === 'sello' ? 'toda la disquera' : nomArt(k));
// Primero los artistas del sello y después los demás clientes.
const elegibles = () => { const s = ['0', ...S.gente.filter(g => g.cli && (g.e === 'sello' || suyos(g).some(delSello))).map(g => String(g.id))]; return [s, S.gente.filter(g => g.cli && !s.includes(String(g.id))).map(g => String(g.id))]; };

/* Rendimiento: estrellas del dueño o del jefe de área, y datos que salen de los proyectos. Cada persona no ve las suyas. */
const miGente = () => R().crea ? [] : activos().filter(w => w.id !== 1 && w.id !== U.yo && S.areas.some(a => a.jefe === U.yo && a.w.includes(w.id)));
const puedeCal = w => w.id !== 1 && w.id !== U.yo && (!!R().aprueba || miGente().includes(w));
const promedio = w => w.est.length ? suma(w.est, e => e.v) / w.est.length : 0;
const numE = v => String(Math.round(v * 10) / 10).replace('.', ',');
const estre = (v, n) => `<span class="estre" role="img" aria-label="${numE(v)} de 5 estrellas"><span>${[1, 2, 3, 4, 5].map(i => `<svg viewBox="0 0 24 24" class="${v >= i - .25 ? 'si' : v >= i - .75 ? 'media' : ''}">${ESTRELLA}</svg>`).join('')}</span>${n ? `<b>${numE(v)}</b>` : ''}</span>`;
function rendimiento(w) {
  const fs = S.pro.flatMap(p => p.can.flatMap(c => c.f.filter(f => f.k !== 'ent' && f.enc.includes(w.id)).map(f => ({ f, due: c.due || p.due })))), ok = fs.filter(x => x.f.st === 'ok'), con = ok.filter(x => x.due && (x.f.env || x.f.f));
  return { ok: ok.length, con: con.length, tiempo: con.filter(x => (x.f.env || x.f.f) <= x.due).length, dev: suma(fs, x => x.f.dev || 0) };
}
function hojaRendimiento(w) {
  const m = rendimiento(w), pr = promedio(w), ta = cumplimiento(w);
  const de = e => { const p = P(e.p), c = p && Cn(p, e.c); return e.ta ? `Tarea: ${esc(e.tn)}` : !e.p ? 'En general' : p && c && cans(p).includes(c) ? `${FASES[e.k][0]} de ${esc(c.n)}` : FASES[e.k]?.[0] || 'Un trabajo'; };
  return `<section><div class="gen rend"><div><b>${pr ? `${numE(pr)} de 5` : 'Sin estrellas todavía'}</b>${pr ? estre(pr) : ''}</div><p class="suave">${pr ? `Promedio de ${cuenta(w.est.length, 'calificación', 'calificaciones')}. ` : ''}Solo las ven el dueño y el jefe de su área.</p><div class="acciones">${puedeCal(w) ? b('dlg', `estrellas|${w.id}`, 'Calificar en general', 'btn ch lleno') : ''}</div></div>
    ${enFases(w) || m.ok ? `<div class="cifras gen"><div><span>Fases aprobadas</span><b>${m.ok}</b></div><div><span>A tiempo</span><b>${m.con ? `${m.tiempo} de ${m.con}` : 'Sin datos'}</b></div><div><span>Devueltas</span><b>${m.dev}</b></div></div><p class="nota">A tiempo: enviadas antes de la fecha de entrega del proyecto. Devueltas: veces que hubo que corregir.</p>` : ''}${ta.n ? `<div class="cifras gen"><div><span>Tareas a tiempo</span><b>${ta.tiempo} de ${ta.n}</b></div><div><span>No completadas</span><b>${ta.no}</b></div><div><span>A repetir</span><b>${ta.re}</b></div></div>` : ''}</section>
  ${seccion('Calificaciones', '', '', w.est.length ? `<ul class="lista">${[...w.est].sort((a, z) => z.f.localeCompare(a.f) || z.id - a.id).map(e => `<li>${estre(e.v)}<span class="der suave">${hace(e.f)}</span><b class="ancho">${de(e)}</b>${e.t ? `<span class="ancho">${esc(e.t)}</span>` : ''}<span class="suave ancho">${e.q === U.yo ? 'La pusiste tú' : `De ${W(e.q).n}`}</span>${e.q === U.yo || R().aprueba ? `<span class="enls ancho">${e.q === U.yo ? b('dlg', `estrellas|${w.id}|${e.id}`, 'Cambiar', 'enl') : ''}${b('quitaest', `${w.id}|${e.id}`, 'Quitar', 'enl')}</span>` : ''}</li>`).join('')}</ul>` : nada('Al aprobar una fase puedes ponerle estrellas, si quieres.'))}`;
}
// Debajo de una fase aprobada, para quien puede calificar.
const estrellasFase = (p, c, f) => f.enc.map(W).filter(w => w.n && EQUIPO.includes(w) && puedeCal(w)).map(w => { const e = w.est.find(e => e.c === c.id && e.k === f.k && e.q === U.yo); return `<p class="enc estf">${e ? estre(e.v) : ''}${b('dlg', `estrellas|${w.id}|${e ? e.id : ''}|${p.id}|${c.id}|${f.k}`, e ? 'Cambiar estrellas' : `Calificar a ${w.n.split(' ')[0]}`, 'enl')}</p>`; }).join('');
// Al aprobar se ofrece calificar. Se puede cerrar sin hacerlo.
function pedirEstrellas(p, c, k) { const w = Fa(p, c, k).enc.map(W).find(w => EQUIPO.includes(w) && !w.x && puedeCal(w)); if (w) abrirDlg(`estrellas|${w.id}||${p}|${c}|${k}|1`); }

/* Lista */
const etLado = w => esRol(w, 'manager') ? `<span class="etq">${w.lado === 'artista' ? 'Del artista' : 'De Deities'}</span>` : '';
function trabajadores() {
  if (!R().crea) return miArea();
  const s = U.tra && EQUIPO.find(w => w.id === U.tra); if (s) return fichaW(s); U.tra = 0;
  const ar = U.tl === 'Áreas';
  return cabeza() + `<div class="cab"><h1>Trabajadores</h1>${ar ? b('dlg', 'area', svg(I.mas) + 'Nueva área', 'btn lleno') : b('dlg', 'trabajador', svg(I.mas) + 'Nuevo trabajador', 'btn lleno')}</div>
  <div class="listas">${seg('tabs', ['Equipo', 'Áreas'], ar ? 'Áreas' : 'Equipo', 'tl', 'Ver')}</div>${ar ? vistaAreas() : listaW()}`;
}
function listaW() {
  const F0 = { todos: ['Todos', w => !w.x], productor: ['Productores', w => !w.x && esRol(w, 'productor')], admin: ['Administrativos', w => !w.x && esRol(w, 'admin')], manager: ['Mánagers', w => !w.x && esRol(w, 'manager')], baja: ['Desactivados', w => !!w.x] }, k = F0[U.trol] ? U.trol : 'todos', l = EQUIPO.filter(F0[k][1]);
  return `<div class="estados" role="group" aria-label="Rol">${Object.entries(F0).map(([x, v]) => `<button data-a="trol" data-x="${x}" aria-pressed="${x === k}">${v[0]}<span>${EQUIPO.filter(v[1]).length}</span></button>`).join('')}</div>
  ${l.length ? `<div class="titulos cfila tfila"><span>Trabajador</span><span>Área</span><span>Rendimiento</span><span>Le debes</span><span>Estado</span></div><div class="grupo">${l.map(w => { const pr = promedio(w), t = w.id === 1 ? { falta: 0 } : deTrabajador(w.id), a = areasDe(w); return `<button class="cfila tfila tinte e-${w.x ? 'inactivo' : 'activo'}" data-a="vertra" data-x="${w.id}"><span class="persona">${foto(w)}<span><b>${esc(w.n)}</b><i>${esc(nomRol(w))}${w.lado === 'artista' ? ', del artista' : ''}</i></span></span>
    <span class="oc">${a.length ? esc(juntar(a.map(x => x.n))) : '<span class="suave">Sin área</span>'}</span><span class="tst">${w.id === 1 ? '' : pr ? estre(pr, 1) : '<span class="suave">Sin estrellas</span>'}</span><span class="oc">${t.falta ? plata(t.falta) : '<span class="suave">Nada</span>'}</span><span class="est oc">${svg(ESTADOS[w.x ? 'inactivo' : 'activo'][1])}${w.x ? 'Desactivado' : 'Activo'}</span></button>`; }).join('')}</div>` : nada(k === 'baja' ? 'Nadie está desactivado.' : 'Nadie tiene este rol todavía.')}`;
}
function vistaAreas() {
  const sin = activos().filter(w => w.id !== 1 && !areasDe(w).length);
  return `<p class="suave explica">Cada área tiene un jefe. Ve a su gente, le reparte las tareas, las revisa y las califica con estrellas.</p>
  <div class="areas">${S.areas.map(a => { const j = a.jefe && W(a.jefe), l = a.w.map(W).filter(w => !w.x && w.id !== a.jefe); return `<section class="gen"><div><h2>${esc(a.n)}</h2>${b('dlg', `area|${a.id}`, 'Cambiar', 'btn ch hueco', `aria-label="Cambiar ${esc(a.n)}"`)}</div>
    ${j ? filaPer(j, 'Jefe de área') : `<p class="ojo">Sin jefe. Mientras tanto te encargas tú.</p>`}${l.map(w => filaPer(w, nomRol(w))).join('')}${!j && !l.length ? '<p class="suave">Todavía no tiene a nadie.</p>' : ''}</section>`; }).join('') || nada('Crea la primera área.')}</div>${sin.length ? `<p class="nota">Sin área: ${esc(juntar(sin.map(w => w.n)))}.</p>` : ''}`;
}
const filaPer = (w, t) => `<button class="persona perb" data-a="vertra" data-x="${w.id}">${foto(w)}<span><b>${esc(w.n)}</b><i>${esc(t)}</i></span>${svg(I.der)}</button>`;

/* Lo que ve un jefe de área: su gente y sus estrellas, sin contactos ni pagos */
function miArea() {
  const l = miGente(), s = l.find(w => w.id === U.tra);
  if (s) return cabeza() + `<div class="ficha"><div class="portada">${foto(s)}<div class="txt"><h1>${esc(s.n)}</h1><div class="datos"><span class="suave">${esc(nomRol(s))}, ${esc(bajo(s.d))}</span></div></div></div><div class="hoja fin1">${hojaRendimiento(s)}</div></div>`;
  U.tra = 0;
  return cabeza() + `<div class="cab"><h1>Mi área</h1></div><p class="suave explica">Aquí ves a tu gente y la puedes calificar.</p><p class="acciones" style="margin-bottom:1.1rem">${b('dlg', 'tarea', svg(I.mas) + 'Asignar tarea', 'btn ch lleno')}${b('ir', 'tareas', 'Ver las tareas')}${porRevisarT().length ? b('aviso', 'tr/', 'Revisar tareas') : ''}</p>${S.areas.filter(a => a.jefe === U.yo).map(a => seccion(esc(a.n), '', '', a.w.some(id => l.some(w => w.id === id)) ? `<ul class="lista">${l.filter(w => a.w.includes(w.id)).map(w => `<li><button class="persona ancho" data-a="vertra" data-x="${w.id}">${foto(w)}<span><b>${esc(w.n)}</b><i>${esc(w.d)}</i></span>${promedio(w) ? estre(promedio(w), 1) : '<span class="suave">Sin estrellas</span>'}${svg(I.der)}</button></li>`).join('')}</ul>` : nada('Todavía no hay nadie más en esta área.'))).join('')}`;
}

/* Ficha */
function fichaW(w) {
  const due = w.id === 1, t = due ? { falta: 0, hs: [], l: [] } : deTrabajador(w.id), r = permisos(w), man = esRol(w, 'manager'), pagos = !due && (w.lado !== 'artista' || t.hs.length || t.l.length);
  const tabs = ['Resumen', 'Permisos', 'Proyectos', ...(due ? [] : ['Rendimiento']), ...(pagos ? ['Pagos'] : []), 'Historial'], tb = tabs.includes(U.ttab) ? U.ttab : 'Resumen', ab = abiertasDe(w), je = S.areas.filter(a => a.jefe === w.id);
  const dl = f => `<dl>${f.filter(Boolean).map(([x, y]) => `<div><dt>${x}</dt><dd>${y ? esc(y) : falta('Por completar')}</dd></div>`).join('')}</dl>`;
  const T = {
    Resumen: () => `<div class="dos"><div><h2>Datos</h2>${dl([['Teléfono', w.tel], ['Correo', w.mail], ['Qué hace', w.d], esRol(w, 'productor') && ['Fases que hace', juntar(fasesDe(w).map(min))]])}</div>
      <div><h2>Trabajo</h2>${dl([[w.roles.length > 1 ? 'Roles' : 'Rol', nomRol(w)], ['Área', juntar(areasDe(w).map(a => a.n)) || 'Sin área'], je.length && ['Jefe de', juntar(je.map(a => a.n))], !due && ['Cómo se le paga', w.lado === 'artista' ? 'Le paga el artista' : t.fijo ? `Fijo, ${plata(t.fijo.v)} al mes` : 'Por trabajo'], pagos && ['Le debes', t.falta ? plata(t.falta) : 'Nada'], !due && ['Rendimiento', promedio(w) ? `${numE(promedio(w))} de 5 estrellas` : 'Sin estrellas']])}</div></div>
      ${man ? `<section><div class="sub"><h2>Artistas que lleva</h2>${b('dlg', `artistasw|${w.id}`, w.art.length ? 'Cambiar artistas' : 'Elegir artistas', 'btn ch lleno')}<p>Solo ve los proyectos y contratos de estos artistas.</p></div>${w.art.length ? `<ul class="lista">${w.art.map(k => `<li><b>${esc(mayus(k === 'sello' ? 'Toda la disquera' : nomArt(k)))}</b>${+k ? b('ficha', k, 'Abrir ficha', 'enl') : '<span></span>'}${k === 'sello' ? '<span class="suave ancho">Los artistas del sello, no los clientes que solo contratan el estudio.</span>' : ''}</li>`).join('')}</ul>` : `<p class="ojo">Todavía no lleva a nadie, así que no ve ningún proyecto.</p>`}</section>` : ''}`,
    Permisos: () => due ? nada('El dueño ve y decide todo. Solo el dueño cambia los permisos.') : `<section><div class="sub"><h2>${w.roles.length > 1 ? 'Roles' : 'Rol'}</h2>${b('dlg', `rolesw|${w.id}`, 'Cambiar rol')}</div><ul class="lista">${w.roles.map(k => `<li><b>${ROLES[k].n}</b><span class="suave ancho">${ROLES[k].t}</span></li>`).join('')}</ul></section>
      <section><div class="sub"><h2>Permisos</h2>${b('como', w.id, svg(I.ojo) + 'Ver como', 'btn ch hueco', w.x ? 'disabled' : '')}<p>Cada rol trae los suyos. Aquí prendes o apagas los de esta persona, y solo tú puedes hacerlo.</p></div><div class="grupo perms">${PERMISOS.filter(([k]) => aplica(w, k) && !(k === 'propone' && r.agenda)).map(([k, n, nt]) => `<button class="perm" role="switch" aria-checked="${!!r[k]}" data-a="permw" data-x="${w.id}|${k}"><span><b>${n}</b>${nt || w.perm[k] !== undefined ? `<i>${[nt, w.perm[k] !== undefined && 'Cambiado por ti.'].filter(Boolean).join(' ')}</i>` : ''}</span><em></em></button>`).join('')}</div>
      ${Object.keys(w.perm).length ? `<div class="acciones hs">${b('permrol', w.id, 'Volver a los del rol')}</div>` : ''}
      <p class="nota">${soloMan(w) ? 'Un mánager nunca ve pagos, precios, contactos ni nada de otros artistas. ' : ''}Siempre son solo tuyos: la caja, los sueldos, cambiar precios, aprobar fases y estos permisos.</p></section>`,
    Proyectos: () => { const l = S.pro.filter(p => p.can.some(c => c.f.some(f => f.k !== 'ent' && f.enc.includes(w.id))) || (man && llevo(p, w))), ks = p => [...new Set(p.can.flatMap(c => c.f.filter(f => f.k !== 'ent' && f.enc.includes(w.id)).map(f => f.k)))]; return seccion(l.length ? cuenta(l.length, 'proyecto', 'proyectos') : 'Proyectos', !due && l.some(p => trabajoEn(p, w).length) ? b('dlg', `historial|${w.id}`, 'Descargar historial') : '', ab.length ? `Tiene ${cuenta(ab.length, 'fase abierta', 'fases abiertas')}.` : '', l.length ? `<ul class="lista">${l.map(p => { const e = estPro(p), k = ks(p); return `<li><button class="deper tinte c-${e}" data-a="abrir" data-x="${p.id}"><b>${esc(p.n)}</b>${svg(I.der)}<span class="est c-${e}">${ico(e)}${esc(frasePro(p))}</span><span class="suave">${k.length ? `Hace ${juntar(k.map(min))}` : `Lleva a ${esc(artista(p))}`}</span></button></li>`; }).join('')}</ul>` : nada('Todavía no está en ningún proyecto.')); },
    Rendimiento: () => hojaRendimiento(w),
    Pagos: () => `<div class="acciones">${w.x ? '' : b('dlg', `trabajo|${w.id}`, 'Acordar un trabajo')}${t.fijo ? b('dlg', `sueldo|${t.fijo.id}`, 'Cambiar el pago fijo') : w.x ? '' : b('dlg', `sueldo||${w.id}`, 'Poner un pago fijo')}${b('fin', 'Pagar', 'Pagar en Finanzas')}</div>${historialEquipo(w.id)}`,
    Historial: () => seccion('Lo que ha cambiado', '', '', w.h.length ? `<ul class="lista">${w.h.map(h => `<li><span>${esc(h[1])}</span><span class="der suave">${hace(h[0])}</span></li>`).join('')}</ul>` : nada('Aquí quedan los cambios de rol, permisos y estado.')),
  };
  return cabeza() + `<div class="ficha fichaw"><div class="portada">${fotoE(w, 'w')}<div class="txt"><h1>${esc(w.n)}</h1><div class="datos"><span class="est e-${w.x ? 'inactivo' : 'activo'}">${svg(ESTADOS[w.x ? 'inactivo' : 'activo'][1])}${w.x ? 'Desactivado' : 'Activo'}</span><span class="suave">${esc(nomRol(w))}</span>${etLado(w)}</div></div>
    <div class="acciones">${b('dlg', `editarw|${w.id}`, 'Editar', 'btn hueco')}${due ? '' : w.x ? b('altaw', w.id, 'Activar de nuevo', 'btn lleno') : b('como', w.id, svg(I.ojo) + 'Ver como', 'btn hueco') + b('dlg', `bajaw|${w.id}`, 'Desactivar', 'btn hueco')}</div></div>
    ${w.x ? '<p class="ojo">Ya no puede entrar ni sale al asignar trabajo. Su historial se conserva.</p>' : ''}<div class="estados ftabs" role="group" aria-label="Secciones de la ficha">${tabs.map(x => `<button data-a="ttab" data-x="${x}" aria-pressed="${x === tb}">${x}</button>`).join('')}</div><div class="hoja fin1">${T[tb]()}</div></div>`;
}

/* Formularios */
const casillas = (n, l, v) => l.map(([k, t, s]) => `<label class="w"><input type="checkbox" name="${n}" id="f-${n}-${k}" value="${k}" ${v.includes(k) ? 'checked' : ''}><span>${t}${s ? `<i>${s}</i>` : ''}</span></label>`).join('');
const cRoles = v => `<fieldset><legend>¿Qué rol tiene? Puede tener varios</legend>${casillas('rol', Object.entries(ROLES).filter(([k]) => k !== 'dueno').map(([k, x]) => [k, x.n, x.t]), v)}</fieldset>`;
const cArtistas = v => { const [s, o] = elegibles(), f = l => l.map(k => [k, esc(nomArt(k))]); return `<fieldset><legend>¿Qué artistas va a manejar?</legend><div id="z-sello">${casillas('art', [['sello', 'Toda la disquera', 'Todos los artistas del sello, también los que lleguen después.']], v)}</div><div id="z-delsello">${ops('art', 'Del sello', f(s), v, 'checkbox')}</div>${o.length ? ops('art', 'Clientes del estudio', f(o), v, 'checkbox') : ''}</fieldset>`; };
const cLado = v => ops('lado', '¿Para quién trabaja?', [['', 'Para Deities'], ['artista', 'Para el artista']], v) + '<p class="nota">Si trabaja para el artista, no le pagas tú.</p>';
// Un mánager del artista no puede tener otro rol ni llevar toda la disquera.
function leeRoles(d) {
  const roles = d.getAll('rol'), lado = roles.includes('manager') ? d.get('lado') || '' : '', art = roles.includes('manager') ? [...new Set(d.getAll('art'))] : [];
  if (!roles.length) throw 'Elige al menos un rol.'; if (lado && roles.length > 1) throw 'Un mánager del artista solo puede tener ese rol.';
  return { roles, lado, art: lado ? art.filter(k => k !== 'sello') : art.includes('sello') ? art.filter(k => k === 'sello' || !elegibles()[0].includes(k)) : art };
}
const syncMan = f => { const m = f.querySelector('[name=rol][value=manager]').checked, a = m && f.elements.lado.value === 'artista', s = f.querySelector('[name=art][value=sello]'); $('#z-man').hidden = !m; $('#z-sello').hidden = a; $('#z-delsello').hidden = s.checked && !a; return { m, a }; };
Object.assign(DLG, {
  trabajador: () => ({ t: 'Nuevo trabajador', s: 'Con el nombre y el rol basta. Lo demás se completa después.', ok: 'Crear trabajador',
    h: campo('n', 'Nombre', 'required') + cRoles(['productor']) + `<div id="z-man" hidden>${cLado('')}${cArtistas([])}</div>` + `<div id="z-fas">${cFases([])}</div><details id="z-det"><summary>Permisos</summary><p class="nota">Vienen los del rol. Cambia los que quieras.</p><div id="z-perm"></div></details>` +
      campo('d', '¿Qué hace?', 'placeholder="Pistas, mezcla, diseño"') + campo('tel', 'Teléfono o WhatsApp', 'type="tel"') + campo('mail', 'Correo', 'type="email"') + (S.areas.length ? ops('area', 'Área', S.areas.map(a => [a.id, esc(a.n)]), [], 'checkbox') : '') +
      `<div id="z-con">${ops('con', '¿Cómo se le paga?', [['', 'Por trabajo'], [1, 'Fijo, cada mes']], '')}<div id="z-sue">${campo('v', 'Valor al mes', 'inputmode="numeric" data-plata')}${campo('base', 'Primer pago', `type="date" value="${iso(30)}"`)}</div></div>`,
    sync(f) {
      const { a } = syncMan(f); $('#z-con').hidden = a; $('#z-sue').hidden = !f.elements.con.value;
      const w = persona1(0, '', $$('[name=rol]:checked', f).map(i => i.value), '', { lado: a ? 'artista' : '' }), key = w.roles.join() + w.lado, z = $('#z-perm'), c = $$('input', z);
      $('#z-det').hidden = !w.roles.length; $('#z-fas').hidden = !esRol(w, 'productor');
      if (z.dataset.k !== key) { const r = w.roles.length ? permisos(w) : {}; if (r.agenda) r.propone = 1; z.dataset.k = key; z.innerHTML = casillas('perm', PERMISOS.filter(([k]) => aplica(w, k)), Object.keys(r).filter(k => r[k])); }
      else { // Al prender uno se prende lo que necesita; al apagarlo se apaga lo que depende de él.
        const antes = (z.dataset.v || '').split(','), pon = (k, v) => { const e = c.find(i => i.value === k); if (e) e.checked = v; };
        c.forEach(i => { if (i.checked && !antes.includes(i.value)) cadena(i.value).forEach(k => pon(k, true)); }); c.forEach(i => { if (!i.checked && antes.includes(i.value)) dependen(i.value).forEach(k => pon(k, false)); });
      }
      z.dataset.v = $$('input:checked', z).map(i => i.value).join();
    },
    go(d) {
      const n = limpia(d.get('n')), q = leeRoles(d), fijo = !q.lado && d.get('con'); if (!n) throw 'Escribe el nombre.'; if (EQUIPO.some(w => norm(w.n) === norm(n))) throw 'Ya hay alguien con ese nombre.';
      const v = fijo ? valor(d) : 0; if (fijo && !d.get('base')) throw 'Escribe la fecha del primer pago.';
      const w = persona1(nuevoId(), n, q.roles, limpia(d.get('d')) || 'Equipo', { lado: q.lado, art: q.art, tel: d.get('tel').trim(), mail: d.get('mail').trim(), fas: esRol(q, 'productor') ? d.getAll('fas') : null }), si = d.getAll('perm'); if (si.includes('creap') && !w.fas?.length) throw 'Marca qué fases hace, para que pueda crear proyectos.'; PERMISOS.forEach(([k]) => { w.perm[k] = si.includes(k) ? 1 : 0; }); limpiaPerm(w); anotaW(w, `Entró al equipo como ${nomRol(w).toLowerCase()}.`);
      S.equipo.push(w); EQUIPO.push(w); d.getAll('area').forEach(a => S.areas.find(x => x.id === +a).w.push(w.id));
      if (fijo) F().fijos.push({ id: nuevoId(), n: `Sueldo de ${n}`, tipo: 'Sueldo', w: w.id, v, pct: 100, cada: 1, base: d.get('base') });
      Object.assign(U, { vista: 'trabajadores', tra: w.id, ttab: 'Permisos', sel: 0, per: 0 }); return [`${n} ya está en el equipo`, 1];
    } }),
  editarw: id => { const w = W(id), v = x => `value="${esc(w[x])}"`; return { t: 'Editar trabajador', ok: 'Guardar', h: campo('n', 'Nombre', 'required ' + v('n')) + campo('d', '¿Qué hace?', v('d')) + campo('tel', 'Teléfono o WhatsApp', 'type="tel" ' + v('tel')) + campo('mail', 'Correo', 'type="email" ' + v('mail')) + (esRol(w, 'productor') ? cFases(fasesDe(w)) : '') + (S.areas.length ? ops('area', 'Área', S.areas.map(a => [String(a.id), esc(a.n)]), areasDe(w).map(a => String(a.id)), 'checkbox') : ''),
    go(d) {
      const w = W(id), n = limpia(d.get('n')), l = d.getAll('area').map(Number); if (!n) throw 'Escribe el nombre.'; if (EQUIPO.some(z => z !== w && norm(z.n) === norm(n))) throw 'Ya hay alguien con ese nombre.';
      const jf = S.areas.find(a => a.jefe === w.id && !l.includes(a.id)); if (jf) throw `Es jefe de ${jf.n}. Cambia primero el jefe de esa área.`;
      F().fijos.forEach(x => { if (x.w === w.id) x.n = `Sueldo de ${n}`; }); Object.assign(w, { n, d: limpia(d.get('d')) || 'Equipo', tel: d.get('tel').trim(), mail: d.get('mail').trim() }); if (esRol(w, 'productor')) w.fas = d.getAll('fas'); S.areas.forEach(a => { a.w = a.w.filter(x => x !== w.id); if (l.includes(a.id)) a.w.push(w.id); }); return 'Cambios guardados';
    } }; },
  rolesw: id => { const w = W(id), ab = abiertasDe(w).length; return { t: `Rol de ${w.n}`, s: 'Al cambiar el rol, los permisos vuelven a ser los que trae.', ok: 'Guardar', h: cRoles(w.roles) + `<div id="z-man">${cLado(w.lado)}${cArtistas(w.art)}</div><p class="nota" id="n-rol"></p>`,
    sync(f) { syncMan(f); $('#n-rol').textContent = ab && !f.querySelector('[name=rol][value=productor]').checked ? `Tiene ${cuenta(ab, 'fase abierta', 'fases abiertas')}. Sin el rol de productor no podrá trabajarlas: pásalas a alguien más.` : ''; },
    go(d) { const w = W(id), q = leeRoles(d), antes = nomRol(w), igual = q.roles.join() === w.roles.join() && q.lado === w.lado; if (q.lado && S.areas.some(a => a.jefe === w.id)) throw 'Es jefe de un área. Un mánager del artista no puede serlo.'; Object.assign(w, q); if (igual) return 'Cambios guardados'; w.perm = {}; anotaW(w, antes === nomRol(w) ? `Ahora es mánager ${w.lado ? 'del artista' : 'de Deities'}.` : `Pasó de ${antes.toLowerCase()} a ${nomRol(w).toLowerCase()}.`); return 'Rol guardado, con los permisos que trae'; } }; },
  artistasw: id => { const w = W(id); return { t: `Artistas de ${w.n}`, s: 'Solo verá los proyectos y contratos de los que marques.', ok: 'Guardar', h: `<input type="checkbox" name="rol" value="manager" checked hidden><input type="radio" name="lado" value="${w.lado}" checked hidden><div id="z-man">${cArtistas(w.art)}</div>`, sync: syncMan,
    go(d) { const w = W(id); w.art = leeRoles(d).art; anotaW(w, w.art.length ? `Lleva a ${juntar(nomArtW(w))}.` : 'Ya no lleva a ningún artista.'); return 'Artistas guardados'; } }; },
  bajaw: id => { const w = W(id), ab = abiertasDe(w), se = S.agenda.filter(e => e.tipo === 'sesion' && !pasada(e) && e.w.includes(w.id)).length, t = deTrabajador(w.id), je = S.areas.filter(a => a.jefe === w.id), q = activos().filter(z => z !== w && enFases(z)), tp = abiertasT(w).filter(t => !propiaT(t)); return { t: `Desactivar a ${w.n}`, s: 'Deja de entrar y no sale al asignar trabajo. Su historial, sus pagos y sus archivos se conservan.', ok: 'Desactivar',
    h: (ab.length ? elige('a', `Tiene ${cuenta(ab.length, 'fase abierta', 'fases abiertas')}. ¿Quién sigue?`, [...q.map(z => [z.id, z.n]), ['', 'Lo decido después']], q[0]?.id) : '') + (tp.length ? elige('at', `Tiene ${cuenta(tp.length, 'tarea abierta', 'tareas abiertas')}. ¿Quién sigue?`, [...activos().filter(z => z !== w && z.lado !== 'artista').map(z => [z.id, z.n]), ['', 'Lo decido después']], 1) : '') + [se && `Está en ${cuenta(se, 'sesión o reunión', 'sesiones o reuniones')} por venir. Revísalas en el calendario.`, je.length && `${juntar(je.map(a => a.n))} se queda sin jefe.`, prestadas(w.id).length && `Tiene prestado: ${bajo(juntar(prestadas(w.id).map(s => nomsS(s, faltanS(s)))))}. Sigue en Recursos.`, t.falta && `Le debes ${plata(t.falta)}. Sigue en Finanzas.`, t.fijo && 'Tiene un pago fijo. Quítalo en su ficha cuando le pagues lo último.'].filter(Boolean).map(x => `<p class="nota">${esc(x)}</p>`).join(''),
    go(d) { const w = W(id), a = +d.get('a'); if (a) abiertasDe(w).forEach(([, , f]) => { f.enc = [...new Set(f.enc.map(x => x === w.id ? a : x))]; }); const at = +d.get('at'); if (at) abiertasT(w).filter(t => !propiaT(t)).forEach(t => { t.w = [...new Set(t.w.map(x => x === w.id ? at : x))]; }); S.areas.forEach(x => { if (x.jefe === w.id) x.jefe = 0; }); w.x = 1; anotaW(w, `Se desactivó.${a && ab.length ? ` ${W(a).n} sigue con sus fases.` : ''}${at && tp.length ? ` ${W(at).n} sigue con sus tareas.` : ''}`); return `${w.n} ya no entra al gestor`; } }; },
  area: id => { const a = id && S.areas.find(x => x.id === +id), l = activos(); return { t: a ? `Cambiar ${a.n}` : 'Nueva área', ok: 'Guardar', h: campo('n', 'Nombre', `required placeholder="Producción, diseño" value="${a ? esc(a.n) : ''}"`) + elige('j', '¿Quién es el jefe?', [['', 'Nadie por ahora'], ...l.filter(w => w.lado !== 'artista').map(w => [w.id, w.n])], a?.jefe || '') + `<fieldset><legend>¿Quiénes están?</legend>${casillas('w', l.map(w => [w.id, w.n, esc(nomRol(w))]), a?.w || [])}</fieldset>` + (a ? `<p style="margin-top:.5rem">${b('quitararea', a.id, 'Eliminar esta área', 'enl')}</p>` : ''),
    go(d) { const n = limpia(d.get('n')), j = +d.get('j') || 0, ya = id && S.areas.find(x => x.id === +id); if (!n) throw 'Escribe el nombre.'; if (S.areas.some(x => x !== ya && norm(x.n) === norm(n))) throw 'Ya hay un área con ese nombre.'; const y = { n, jefe: j, w: [...new Set([...(j ? [j] : []), ...d.getAll('w').map(Number), ...(ya ? ya.w.filter(x => W(x).x) : [])])] }; if (j && ya?.jefe !== j) anotaW(W(j), `Es jefe de ${n}.`); if (ya) Object.assign(ya, y); else S.areas.push({ id: nuevoId(), ...y }); return 'Área guardada'; } }; },
  // ref vacío = calificación nueva. p, c y k dicen de qué fase es; sin ellos es general. pre = 1 si se ofrece al aprobar.
  estrellas: (id, eid, p, c, k, pre) => { const w = W(id), e = eid && w.est.find(x => x.id === +eid), q = e || (p ? { p: +p, c: +c, k } : { p: 0, c: 0, k: '' }), pr = P(q.p), cn = pr && Cn(pr, q.c); return { t: pre ? `¿Cómo te fue con ${w.n.split(' ')[0]}?` : `Calificar a ${w.n}`, s: `${cn ? `${FASES[q.k][0]} de ${cn.n}${pre ? ' quedó aprobada' : ''}. ` : ''}${pre ? 'Es opcional. ' : ''}${w.n.split(' ')[0]} no ve tus estrellas.`, ok: 'Guardar', no: pre ? 'Ahora no' : 'Cancelar',
    h: `<fieldset class="ponest"><legend>Estrellas</legend><div>${[1, 2, 3, 4, 5].map(i => `<label><input type="radio" name="v" id="f-v${i}" value="${i}" aria-label="${cuenta(i, 'estrella', 'estrellas')}" ${e?.v === i ? 'checked' : ''}>${svg(ESTRELLA)}</label>`).join('')}</div></fieldset><label>Nota (opcional)<textarea class="campo" name="t" id="f-t" rows="2" placeholder="Calidad, puntualidad, trato">${esc(e?.t || '')}</textarea></label>`,
    sync(f) { const v = +f.elements.v.value; $$('.ponest label', f).forEach((l, i) => l.classList.toggle('si', i < v)); },
    go(d) { const v = +d.get('v'), w = W(id); if (!v) throw 'Toca cuántas estrellas le pones.'; const y = eid && w.est.find(x => x.id === +eid), z = { v, t: d.get('t').trim(), f: iso() }; if (y) Object.assign(y, z); else w.est.push({ id: nuevoId(), ...z, p: q.p, c: q.c, k: q.k, q: U.yo }); return `${cuenta(v, 'estrella', 'estrellas')} para ${w.n.split(' ')[0]}`; } }; },
});
Object.assign(A, {
  vertra: x => { $('#dlg').close(); Object.assign(U, { vista: 'trabajadores', tra: +x, ttab: 'Resumen', sel: 0, per: 0 }); pintar(true); },
  tl: x => { U.tl = x; pintar(); }, trol: x => { U.trol = x; pintar(); }, ttab: x => { U.ttab = x; pintar(); },
  permw: x => { const [id, k] = x.split('|'); cambio(() => { const w = W(id), n = PERMISOS.find(p => p[0] === k)[1], v = !permisos(w)[k]; (v ? cadena(k) : [k, ...dependen(k)]).forEach(z => { w.perm[z] = v ? 1 : 0; }); limpiaPerm(w); anotaW(w, `${v ? 'Se prendió' : 'Se apagó'}: ${bajo(n)}.`); return `${v ? 'Prendido' : 'Apagado'}: ${bajo(n)}`; }); },
  permrol: id => cambio(() => { const w = W(id); w.perm = {}; anotaW(w, 'Volvió a los permisos de su rol.'); return 'Volvió a los permisos del rol'; }),
  altaw: id => cambio(() => { const w = W(id); w.x = 0; anotaW(w, 'Se activó de nuevo.'); return `${w.n} vuelve a estar en el equipo`; }),
  quitararea: id => { $('#dlg').close(); cambio(() => { S.areas = S.areas.filter(a => a.id !== +id); return 'Área eliminada. Su gente sigue en el equipo'; }); },
  quitaest: x => { const [w, e] = x.split('|').map(Number); cambio(() => { const z = W(w); z.est = z.est.filter(y => y.id !== e); return 'Calificación quitada'; }); },
});

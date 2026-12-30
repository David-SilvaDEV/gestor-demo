// Calendario: espacios que abre el dueño, compromisos, bloqueos del estudio y sesiones de cada canción. Todo vive en S.agenda.
// tipo: libre | ocupado | bloqueo | sesion. Una reunión es una sesión con reu = 1: no lleva canción ni fase, y gs son las personas de fuera. prop es quien la propuso mientras el dueño no la acepte: hasta entonces no ocupa sitio ni cuenta. Lo que no se acepta pasa a S.nopro. Las horas son minutos desde la medianoche.
const DSEM = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'], MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const LISTA_T = MODULOS.find(m => m[0] === 'tareas')[2];
const TIPOEV = {
  pago: ['Pago', '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.500"/>', 'pago'],
  tarea: ['Tarea', LISTA_T, 'tarea'],
  libre: ['Disponible', O + '<path d="M12 8v8M8 12h8"/>', 'ok'],
  ocupado: ['Ocupado', O + '<path d="M8 12h8"/>', 'pend'],
  bloqueo: ['Estudio cerrado', I.candado, 'tarde'],
  sesion: ['Sesión', '<rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', 'proc'],
};

const REUNION = ['Reunión', '<circle cx="8.500" cy="9" r="3"/><path d="M2.500 19c.400-3.200 2.500-5 6-5s5.600 1.800 6 5"/><path d="M13.500 4.500h7v5.500h-3.500l-2 2v-2"/>', 'aprobar'];
const tipoEv = e => e.reu ? REUNION : TIPOEV[e.tipo];
const LUGREU = ['Estudio', 'Estación del productor', 'Videollamada', 'Llamada', 'Otro lugar'], SINSITIO = ['Videollamada', 'Llamada', 'Otro lugar'];

/* Fechas y horas */
const deF = f => { const [y, m, d] = f.split('-'); return new Date(y, m - 1, d); };
const aF = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
const masDias = (f, n) => { const d = deF(f); d.setDate(d.getDate() + n); return aF(d); };
const numDia = f => (deF(f).getDay() + 6) % 7, lunes = f => masDias(f, -numDia(f));
const cuando = f => f === iso() ? 'hoy' : f === iso(1) ? 'mañana' : `${DSEM[numDia(f)]} ${deF(f).getDate()} ${MES[deF(f).getMonth()]}`;
const h12 = m => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')}`, ampm = m => m % 1440 < 720 ? 'a.\u00a0m.' : 'p.\u00a0m.';
const hora = m => `${h12(m)} ${ampm(m)}`, rango = (a, z) => ampm(a) === ampm(z) ? `${h12(a)} a ${hora(z)}` : `${hora(a)} a ${hora(z)}`;
const aMin = t => { const [h, m] = String(t || '').split(':'); return h === '' || m === undefined ? NaN : +h * 60 + +m; }, aReloj = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const ahora = () => new Date().getHours() * 60 + new Date().getMinutes();
const mayus = t => t[0].toUpperCase() + t.slice(1);

/* Reglas */
const Ev = id => S.agenda.find(e => e.id === +id);
// Un mánager ve además las sesiones de sus artistas. Quien no ve contactos no ve las reuniones de los demás.
const veEv = e => {
  const r = R(), mio = e.tipo === 'sesion' && e.w.includes(U.yo) && (!e.prop || e.prop === U.yo);
  return mio || (r.artistas ? e.tipo === 'sesion' && !e.reu && !e.prop && !!P(e.p) && llevo(P(e.p)) : !r.propias && (!e.reu || !!r.contactos));
};
const sesiones = () => S.agenda.filter(e => e.tipo === 'sesion' && veEv(e)).sort((x, y) => x.f.localeCompare(y.f) || x.a - y.a);
const pasada = e => e.f < iso() || (e.f === iso() && e.z <= ahora());
const proximas = () => sesiones().filter(e => !e.prop && !pasada(e));
const propuestas = () => sesiones().filter(e => e.prop && !pasada(e));
// Quien no ve contactos no ve de qué cliente es la reunión, solo con quién del equipo. Un mánager sí ve a sus artistas.
const invitados = e => (e.gs || []).map(G).filter(Boolean), invVisibles = e => invitados(e).filter(g => R().contactos || (R().artistas && llevaA(yo(), g)));
const conQuien = e => { const l = [...invVisibles(e).map(nom), ...e.w.filter(w => w !== U.yo).map(w => W(w).n)]; return l.length > 3 ? `${l[0]}, ${l[1]} y ${l.length - 2} más` : juntar(l); };
const tituloSes = e => {
  if (e.eq) return 'Reunión de equipo';
  if (e.reu) return conQuien(e) ? `Reunión con ${conQuien(e)}` : 'Reunión';
  const p = P(e.p), c = p && Cn(p, e.c); return c ? `${FASES[e.k][0]} de ${c.n}` : e.t || 'Sesión';
};
const enMedio = e => e.reu ? 'la ' + tituloSes(e)[0].toLowerCase() + tituloSes(e).slice(1) : tituloSes(e);
const deQuien = e => P(e.p) ? artista(P(e.p)) : '';
const pisa = (e, f, a, z) => e.f === f && e.a < z && a < e.z;
// Las personas de fuera que tienen que estar presentes.
const presentes = e => e.reu ? e.gs : e.k === 'voz' && P(e.p)?.cli ? [P(e.p).cli] : [];
// Con qué se cruza una sesión o reunión: la misma persona, el mismo lugar, un compromiso del dueño o el estudio cerrado. A quien solo ve lo suyo no se le dice qué hay a esa hora.
function cruces(s) {
  return S.agenda.filter(e => e.id !== s.id && !e.prop && e.tipo !== 'libre' && pisa(e, s.f, s.a, s.z)).flatMap(e => {
    if (e.tipo === 'ocupado') return s.w.includes(1) ? [lim() ? `${W(1).n} no puede a esa hora.` : `${W(1).n} está ocupado de ${rango(e.a, e.z)}`] : [];
    if (e.tipo === 'bloqueo') return s.lug === 'Estudio' ? [lim() ? 'El estudio no está disponible a esa hora.' : `El estudio está cerrado de ${rango(e.a, e.z)}`] : [];
    const w = e.w.find(x => s.w.includes(x)), l = e.lug === s.lug && !SINSITIO.includes(e.lug), g = (e.reu || s.reu) && presentes(e).find(x => presentes(s).includes(x));
    if ((w || l) && !veEv(e)) return [w ? `${W(w).n} no puede a esa hora.` : e.lug === 'Estudio' ? 'El estudio no está disponible a esa hora.' : `${e.lug} no está disponible a esa hora.`];
    if (g && !veEv(e)) return [`${nom(G(g))} no puede a esa hora.`];
    return w || l || g ? [`${w ? W(w).n : l ? e.lug : nom(G(g))} ya tiene ${e.reu ? 'una ' + tituloSes(e).toLowerCase().slice(0, 7) + tituloSes(e).slice(7) : tituloSes(e)} de ${rango(e.a, e.z)}`] : [];
  });
}
// Lo que queda libre de los espacios abiertos, después de quitar sesiones, compromisos y bloqueos.
function huecos(min0 = 60, menos) {
  const l = [];
  for (const e of S.agenda) {
    if (e.tipo !== 'libre' || e.f < iso()) continue;
    let t = [[e.f === iso() ? Math.max(e.a, Math.ceil(ahora() / 30) * 30) : e.a, e.z]];
    S.agenda.filter(o => o.id !== menos && !o.prop && o.tipo !== 'libre' && (o.tipo !== 'sesion' || o.w.includes(1) || o.lug === 'Estudio') && pisa(o, e.f, e.a, e.z)).forEach(o => { t = t.flatMap(([a, z]) => [[a, Math.min(z, o.a)], [Math.max(a, o.z), z]].filter(([x, y]) => y > x && x < z && y > a)); });
    t.filter(([a, z]) => z - a >= min0).forEach(([a, z]) => l.push({ id: e.id, tipo: 'libre', f: e.f, a, z }));
  }
  return l.sort((x, y) => x.f.localeCompare(y.f) || x.a - y.a).filter((x, i, l) => !i || l[i - 1].f !== x.f || l[i - 1].a !== x.a || l[i - 1].z !== x.z);
}
// Los pagos por hacer no viven en S.agenda: salen de Finanzas.
const delDia = f => [...pagosDia(f), ...tareasDia(f), ...S.agenda.filter(e => e.f === f && e.tipo !== 'libre' && veEv(e)), ...(lim() ? [] : huecos().filter(h => h.f === f))].sort((x, y) => x.a - y.a);
const sesDe = (p, c, k) => proximas().filter(e => e.p === p && e.c === c && e.k === k);
const sesDeGente = g => proximas().find(e => e.reu ? e.gs.includes(g.id) : P(e.p)?.cli === g.id);
// La duración se recuerda por artista: la de su última sesión, o 4 horas.
const durDe = p => { const l = p ? S.agenda.filter(e => e.tipo === 'sesion' && !e.reu && !e.prop && P(e.p) && artista(P(e.p)) === artista(p)) : []; return l.length ? l.reduce((a, e) => e.id > a.id ? e : a).z - l.reduce((a, e) => e.id > a.id ? e : a).a : 240; };

/* Piezas */
const colorEv = e => e.tipo === 'sesion' ? pasada(e) ? 'pend' : e.reu || e.prop ? 'aprobar' : e.conf ? 'proc' : 'espera' : TIPOEV[e.tipo][2];
const textoEv = e => ['pago', 'tarea'].includes(e.tipo) ? e.t : e.tipo === 'sesion' ? tituloSes(e) : e.tipo === 'bloqueo' && e.t ? `Estudio cerrado: ${e.t.toLowerCase()}` : e.tipo === 'ocupado' && e.t && R().aprueba ? e.t : TIPOEV[e.tipo][0];
const estadoSes = e => e.prop ? pasada(e) ? 'No se respondió a tiempo' : e.prop === U.yo ? 'Falta que la acepten' : `Propuesta de ${W(e.prop).n}` : pasada(e) ? 'Ya pasó' : e.conf ? 'Confirmada' : 'Por confirmar';
const evento = (e, conDia) => e.tipo === 'tarea' ? `<button class="ev tinte c-tarea" data-a="vert" data-x="${e.id}">${svg(TIPOEV.tarea[1])}<span><b>${esc(e.t)}</b><i>Tarea, ${esc(bajo(e.s))}</i></span></button>` : e.tipo === 'pago' ? `<button class="ev tinte c-pago" data-a="fin" data-x="${e.tab}">${svg(TIPOEV.pago[1])}<span><b>${esc(e.t)}</b><i>${esc(e.s)}</i></span></button>` : `<button class="ev tinte c-${colorEv(e)} ${e.prop ? 'propuesta' : e.tipo}" data-a="${e.tipo === 'libre' ? 'verlibre' : 'verev'}" data-x="${e.tipo === 'libre' ? `${e.id}|${e.f}|${e.a}` : e.id}" ${(e.tipo === 'libre' ? !R().agenda : e.tipo !== 'sesion' && !R().espacios) ? 'disabled' : ''}>${svg(tipoEv(e)[1])}<span><b>${esc(textoEv(e))}</b><i>${conDia ? mayus(cuando(e.f)) + ', ' : ''}${rango(e.a, e.z)}</i>${e.tipo === 'sesion' ? `<i>${esc([e.reu ? e.t : deQuien(e), e.lug].filter(Boolean).join(', '))}</i><em>${estadoSes(e)}</em>` : ''}</span></button>`;

/* Pantalla */
function calendario() {
  const r = R(), hoy = iso(), dia = U.dia || hoy, mes = U.cv === 'Mes', l0 = lunes(dia), dom = masDias(l0, 6), d = deF(dia);
  const rot = mes ? `${mayus(MESES[d.getMonth()])} de ${d.getFullYear()}` : `${deF(l0).getDate()}${deF(l0).getMonth() !== deF(dom).getMonth() ? ' ' + MES[deF(l0).getMonth()] : ''} al ${deF(dom).getDate()} ${MES[deF(dom).getMonth()]}`;
  return cabeza() + `<div class="cab"><h1>Calendario</h1>${r.agenda ? `<div class="acciones cals">${b('dlg', 'agendar', svg(I.mas) + 'Sesión', 'btn lleno', 'aria-label="Agendar sesión"')}${b('dlg', 'reunion', svg(I.mas) + 'Reunión', 'btn lleno', 'aria-label="Agendar reunión"')}${r.espacios ? b('dlg', `espacio|${dia < hoy ? hoy : dia}`, 'Cambiar espacios', 'btn hueco') : ''}${r.contactos ? b('dlg', 'ofrecer', 'Ofrecer espacios', 'btn hueco') : ''}${r.crea ? b('dlg', 'equipo', 'Reunión de equipo', 'btn hueco') : ''}</div>` : r.propone ? `<div class="acciones cals">${r.trabaja ? b('dlg', 'agendar', 'Proponer sesión', 'btn lleno') : ''}${b('dlg', 'reunion', r.artistas ? 'Pedir reunión' : 'Proponer reunión', 'btn lleno')}</div>` : ''}</div>
  <div class="calbar"><div class="calnav">${b('mover', -1, svg(I.izq), 'icono', 'aria-label="Anterior"')}<h2 aria-live="polite">${rot}</h2>${b('mover', 1, svg(I.der), 'icono', 'aria-label="Siguiente"')}${b('hoy', '', 'Hoy')}</div>${seg('calv', ['Semana', 'Mes'], U.cv, 'cv', 'Vista')}</div>
  ${mes ? vistaMes(dia) : vistaSemana(l0)}`;
}
const vistaSemana = l0 => `<div class="semana">${DSEM.map((n, i) => { const f = masDias(l0, i), l = delDia(f); return `<section class="dia ${f === iso() ? 'hoy' : ''} ${f < iso() ? 'ido' : ''}"><h3><span>${n}</span><b>${deF(f).getDate()}</b></h3><div>${l.length ? l.map(e => evento(e)).join('') : `<p class="suave">Nada</p>`}</div></section>`; }).join('')}</div>`;
function vistaMes(dia) {
  const d = deF(dia), m = d.getMonth(), ini = lunes(aF(new Date(d.getFullYear(), m, 1))), n = Math.ceil((numDia(aF(new Date(d.getFullYear(), m, 1))) + new Date(d.getFullYear(), m + 1, 0).getDate()) / 7) * 7, l = delDia(dia);
  const tipos = lim() ? ['tarea', 'proc', 'espera', 'aprobar'] : ['tarea', 'proc', 'espera', 'aprobar', 'ok', 'pend', 'tarde', 'pago'], N = { tarea: 'Tarea tuya', pago: 'Pago o cobro', proc: 'Sesión confirmada', espera: 'Sesión por confirmar', aprobar: 'Reunión', ok: 'Disponible', pend: 'Ocupado', tarde: 'Estudio cerrado' };
  return `<div class="mes"><div class="sem">${DSEM.map(x => `<span>${x}</span>`).join('')}</div><div class="cuad">${Array.from({ length: n }, (_, i) => { const f = masDias(ini, i), l = delDia(f); return `<button data-a="dia" data-x="${f}" class="${deF(f).getMonth() !== m ? 'fuera' : ''} ${f === iso() ? 'hoy' : ''}" aria-pressed="${f === dia}" aria-label="${cuando(f)}, ${l.length ? cuenta(l.length, 'cosa', 'cosas') : 'nada'}"><b>${deF(f).getDate()}</b><span class="pts">${l.slice(0, 4).map(e => `<i class="c-${colorEv(e)} ${e.prop ? 'hue' : ''}"></i>`).join('')}</span><span class="txts">${l.slice(0, 3).map(e => `<i class="c-${colorEv(e)} ${e.prop ? 'hue' : ''}">${e.a < 0 ? '' : h12(e.a) + ' '}${esc(textoEv(e))}</i>`).join('')}${l.length > 3 ? `<small>${l.length - 3} más</small>` : ''}</span></button>`; }).join('')}</div>
  <p class="pistas">${tipos.map(t => `<span class="c-${t}"><i></i>${N[t]}</span>`).join('')}<span class="c-aprobar"><i class="hue"></i>Propuesta sin aceptar</span></p></div>
  <section class="deldia"><h2>${mayus(cuando(dia))}</h2>${l.length ? `<div>${l.map(e => evento(e)).join('')}</div>` : nada('No hay nada este día.')}</section>`;
}
// Para Inicio: lo de hoy y, si no hay, lo que sigue.
function sesInicio() {
  const l = proximas(), h = l.filter(e => e.f === iso()), v = h.length ? h : l.slice(0, 3);
  const pr = R().aprueba ? propuestas() : [];
  return (pr.length ? `<section class="atender"><h2>Te proponen</h2><div class="evs">${pr.map(e => evento(e, 1)).join('')}</div></section>` : '') + `<section class="atender"><h2>${h.length ? 'Hoy en el calendario' : 'Lo que sigue en el calendario'}</h2>${v.length ? `<div class="evs">${v.map(e => evento(e, !h.length)).join('')}</div>` : nada('No hay nada agendado.')}</section>`;
}
// Para cada fase de un proyecto.
const sesFase = (p, c, f) => {
  const r = R(), l = sesDe(p.id, c.id, f.k), pr = propuestas().filter(e => e.p === p.id && e.c === c.id && e.k === f.k), ag = (r.agenda || (r.propone && f.enc.includes(U.yo))) && f.k !== 'ent' && f.st !== 'ok';
  return l.length || pr.length || ag ? `<p class="enc sesf">${l.map(e => b('verev', e.id, svg(TIPOEV.sesion[1]) + `${mayus(cuando(e.f))}, ${hora(e.a)}`, 'enl')).join('')}${pr.map(e => b('verev', e.id, svg(TIPOEV.sesion[1]) + `Propuesta: ${cuando(e.f)}, ${hora(e.a)}`, 'enl')).join('')}${ag ? b('dlg', `agendar|${p.id}|${c.id}|${f.k}`, r.propone ? 'Proponer sesión' : l.length ? 'Agendar otra' : 'Agendar sesión', 'enl') : ''}</p>` : '';
};
// Reuniones unidas a un proyecto.
const reunionesDe = p => {
  const l = proximas().filter(e => e.reu && e.p === p.id), ag = R().agenda;
  return l.length || ag ? `<section><div class="sub"><h2>Reuniones</h2>${ag ? b('dlg', `reunion|${p.cli || 0}|${p.id}`, 'Agendar reunión') : ''}</div>${l.length ? `<div class="evs">${l.map(e => evento(e, 1)).join('')}</div>` : nada('No hay reuniones agendadas de este proyecto.')}</section>` : '';
};
function avisosAgenda(pon) {
  const r = R(), cu = e => `${mayus(cuando(e.f))}, ${rango(e.a, e.z)}`;
  for (const e of propuestas()) {
    if (r.aprueba) pon('aprobar', 1, `${W(e.prop).n} propone ${e.reu ? 'una reunión' : tituloSes(e)}`, juntar([cu(e), e.reu && e.t.toLowerCase()].filter(Boolean)), 's' + e.id, '', tipoEv(e)[1]);
    if (e.prop === U.yo) pon('espera', 0, `Falta que acepten ${enMedio(e)}`, cu(e), 's' + e.id, '', tipoEv(e)[1]);
  }
  for (const e of proximas()) if (e.de === U.yo && reciente(e.acep)) pon('ok', !e.visto, `Aceptaron ${enMedio(e)}`, cu(e) + (e.otra ? ', con otro horario' : ''), 's' + e.id, '', tipoEv(e)[1]);
  for (const e of S.nopro) if (e.de === U.yo && reciente(e.acep)) pon('tarde', !e.visto, `No aceptaron ${enMedio(e)}`, e.no || cu(e), 'n' + e.id, '', tipoEv(e)[1]);
  for (const e of proximas()) {
    const s = `${mayus(cuando(e.f))}, ${rango(e.a, e.z)}`, x = 's' + e.id, ic = tipoEv(e)[1];
    if (e.f === iso()) pon(e.reu ? 'aprobar' : 'proc', 1, `Hoy: ${tituloSes(e)}`, `${rango(e.a, e.z)}, ${e.lug.toLowerCase()}`, x, '', ic);
    if (r.agenda && cruces(e).length) pon('tarde', 1, `Se cruza ${enMedio(e)}`, s, x, '', ic);
    if (r.agenda && !e.conf && e.f <= iso(3)) pon('espera', 1, `Falta confirmar ${enMedio(e)}`, s, x, '', ic);
  }
}

/* Ventanas */
const datoS = (t, v) => v ? `<div><dt>${t}</dt><dd>${v}</dd></div>` : '';
function verEv(id) {
  const e = Ev(id), r = R(); if (!e || !veEv(e)) return;
  const p = P(e.p) && cans(P(e.p)).length ? P(e.p) : null, gs = !r.contactos ? [] : e.reu ? invitados(e) : [G(p?.cli)].filter(Boolean), sin = gs.filter(g => !g.tel), que = e.reu ? 'reunión' : 'sesión';
  if (e.tipo !== 'sesion') { if (!r.espacios) return; ventana(TIPOEV[e.tipo][0], `<dl>${datoS('Día', mayus(cuando(e.f)))}${datoS('Hora', rango(e.a, e.z))}${datoS('Motivo', esc(e.t))}</dl>${e.tipo === 'ocupado' ? '<p class="nota">El motivo solo lo ves tú.</p>' : ''}<div class="acciones">${b('quitarev', e.id, 'Quitar', 'btn hueco')}</div>`); return; }
  if (e.de === U.yo && !e.visto) { e.visto = 1; guardar(); pintarCampana(); }
  const cr = r.agenda && !pasada(e) ? cruces(e) : [];
  ventana(tituloSes(e), `<p class="est c-${colorEv(e)}">${svg(tipoEv(e)[1])}${estadoSes(e)}</p>${cr.length ? `<p class="ojo cruce">${esc(cr.join(' '))}</p>` : ''}
    <dl>${datoS('Día', mayus(cuando(e.f)))}${datoS('Hora', rango(e.a, e.z))}${datoS('Lugar', esc(e.lug))}${e.reu ? datoS('Asunto', esc(e.t)) + datoS('Proyecto', p && esc(p.n)) : datoS('Artista', esc(deQuien(e)))}${datoS('Mensaje', esc(e.men))}${e.reu && gs.length ? datoS(gs.length > 1 ? 'Invitados' : 'Invitado', esc(juntar(gs.map(nom)))) : ''}${r.propias || (r.ext && !e.reu) ? '' : datoS(e.reu ? 'Del equipo' : 'Van', juntar(e.w.map(w => W(w).n)))}</dl>
    ${!lim() && e.mov?.length ? `<h3>Cambios de fecha</h3><ul class="movs">${e.mov.map(m => `<li>Era ${cuando(m.f)}, ${hora(m.a)} ${esc(m.m)}</li>`).join('')}</ul>` : ''}
    ${e.eq ? `<p class="nota">Se repite cada semana.${revisor() && porRevisarT().length ? ` Hay ${cuenta(porRevisarT().length, 'tarea', 'tareas')} por revisar.` : ''}</p>` : ''}<div class="acciones col">${e.eq && !pasada(e) ? b('tareq', 'Calendario', 'Ver las tareas de la semana', 'btn lleno') + (revisor() ? b('tareq', 'Revisar', 'Revisar lo terminado', 'btn hueco') : '') + (r.crea ? b('dlg', 'equipo', 'Cambiar la de todas las semanas', 'btn hueco') : '') : ''}${e.prop && r.aprueba && !pasada(e) ? b('aceptar', e.id, 'Aceptar', 'btn lleno') + b('dlg', `mover|${e.id}`, 'Aceptar con cambios', 'btn hueco') + b('dlg', `rechazar|${e.id}`, 'No aceptar', 'btn hueco') : ''}${e.prop === U.yo ? b('retirar', e.id, 'Retirar propuesta', 'btn hueco') : ''}${e.reu ? gs.map(g => b('ficha', g.id, `Abrir la ficha de ${esc(nom(g))}`, 'btn hueco')).join('') : ''}${p ? b('aviso', `${e.p}${e.c ? '|' + e.c : ''}/Avance`, 'Abrir el proyecto', 'btn hueco') : ''}${e.reu && !e.prop && r.dinero && e.f <= iso() ? b('dlg', `gastar|rel|${e.id}`, 'Anotar un gasto de esta reunión', 'btn hueco') : ''}${r.agenda && !e.prop && !pasada(e) ? `${e.conf ? '' : b('confirmar', e.id, 'Marcar confirmada', 'btn lleno')}${b('waconf', e.id, 'Escribir por WhatsApp', 'btn hueco')}${b('dlg', `mover|${e.id}`, 'Mover o cambiar', 'btn hueco')}${b('dlg', `cancelar|${e.id}`, `Cancelar ${que}`, 'btn hueco')}` : ''}</div>${r.agenda && sin.length ? `<p class="nota">Falta el teléfono de ${esc(juntar(sin.map(nom)))} en su ficha.</p>` : ''}`);
}
function verNo(id) {
  const e = S.nopro.find(e => e.id === +id); if (!e) return;
  if (!e.visto) { e.visto = 1; guardar(); pintarCampana(); }
  ventana(tituloSes(e), `<p class="est c-tarde">${svg(tipoEv(e)[1])}No se aceptó</p><dl>${datoS('Día', mayus(cuando(e.f)))}${datoS('Hora', rango(e.a, e.z))}${datoS('Asunto', e.reu && esc(e.t))}${datoS('Motivo', esc(e.no))}</dl><div class="acciones">${b('dlg', e.reu ? 'reunion' : `agendar${e.k ? `|${e.p}|${e.c}|${e.k}` : ''}`, 'Proponer otra', 'btn lleno')}</div>`);
}
function ventana(t, h) { $('#dlg').innerHTML = `${equis}<h2 id="dt">${esc(t)}</h2>${h}`; D = null; if (!$('#dlg').open) $('#dlg').showModal(); }
// En la demostración no se pone el número: WhatsApp pregunta a quién enviarlo, así nadie desconocido recibe un mensaje.
const wa = t => window.open('https://wa.me/?text=' + encodeURIComponent(t.replace(/\u00a0/g, ' ')), '_blank', 'noopener');
const aQuien = e => e.reu ? invitados(e).length ? invitados(e).map(nom) : e.w.filter(w => w !== U.yo).map(w => W(w).n.split(' ')[0]) : [deQuien(e)].filter(Boolean);
const saludo = e => { const l = aQuien(e); return l.length > 1 ? 'Hola a todos. Les confirmo' : `Hola${l.length ? ', ' + l[0] : ''}. Te confirmo`; };

const fasesAbiertas = () => S.pro.map(p => [p, p.can.flatMap(c => mias(c).filter(f => f.st !== 'ok' && f.k !== 'ent').filter(f => !R().artistas || f.enc.includes(U.yo)).map(f => [`${p.id}|${c.id}|${f.k}`, `${FASES[f.k][0]} de ${c.n}`]))]).filter(x => x[1].length);
// Una casilla por invitado. Se agregan las que hagan falta.
const casilla = (v = '', i = 0) => `<input class="campo" name="n" id="f-n${i || ''}" autocomplete="off" list="dl" aria-label="Cliente o contacto ${i + 1}" value="${esc(v)}">`;
function formSesion(s, x0, f0, a0, nueva) {
  const reu = !!(nueva || s?.reu), que = reu ? 'reunión' : 'sesión', r = R(), pro = r.propone, ace = s?.prop, sel0 = s ? invitados(s).map(nom) : reu && nueva.g ? [nom(G(nueva.g))] : [];
  const sel = s ? (s.p ? `${s.p}|${s.c}|${s.k}` : '') : x0, dur = s ? s.z - s.a : reu ? 60 : 240, DUR = [...new Set([...(reu ? [30, 60, 90, 120] : [120, 180, 240, 360, 480]), dur])].sort((a, z) => a - z);
  return { t: ace ? 'Aceptar con cambios' : `${s ? 'Mover o cambiar' : r.artistas && reu ? 'Pedir' : pro ? 'Proponer' : 'Agendar'} ${que}`, s: s ? tituloSes(s) : pro ? `Le llega un aviso a ${W(1).n}. Queda en firme cuando la acepte.` : '', ok: ace ? 'Aceptar' : s ? 'Guardar' : r.artistas && pro ? 'Enviar solicitud' : pro ? 'Proponer' : 'Agendar',
    h: (s ? campo('m', ace ? 'Mensaje (opcional)' : 'Si cambias el día o la hora, ¿por qué?', 'placeholder="El artista no puede, el estudio está cerrado"') : '') + (reu && r.contactos ? `<fieldset><legend>¿Con qué clientes o contactos? (opcional)</legend><div class="cas" id="z-n">${(sel0.length ? sel0 : ['']).map(casilla).join('')}</div>${b('masper', '', 'Agregar otra persona')}</fieldset>` + gente(() => true) + '<p class="nota" id="n-per"></p>' : reu && r.artistas && misArtistas().length ? ops('gx', '¿Va el artista? (opcional)', misArtistas().map(g => [g.id, esc(nom(g))]), [], 'checkbox') : '') + (s ? '' : reu ? campo('t', pro ? 'Asunto' : 'Asunto (opcional)', `${pro ? 'required ' : ''}placeholder="${pro ? 'Escuchar la pista, resolver dudas' : 'Planear el EP, firmar el contrato'}"`, pro && !r.artistas ? 'Si hace falta que vaya el artista, escríbelo aquí.' : '') : `<label>¿Para qué?<select class="campo" name="x" id="f-x">${fasesAbiertas().map(([p, l]) => `<optgroup label="${esc(p.n)}, ${esc(artista(p))}">${l.map(([v, t]) => `<option value="${v}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('')}</optgroup>`).join('')}<option value="">Otra cosa</option></select></label><div id="z-t">${campo('t', '¿Qué es?', 'placeholder="Prueba de voz, escuchar referencias"')}</div>`) +
      ops('dur', '¿Cuánto dura?', DUR.map(m => [m, m < 60 ? `${m} min` : `${m / 60} h`.replace('.', ',')]), dur) + ops('lug', '¿Dónde?', reu ? LUGREU : LUGARES, s ? s.lug : 'Estudio') +
      '<fieldset><legend>' + (pro ? '¿Quién más va?' : reu ? '¿Quién va del equipo?' : '¿Quién va?') + '</legend>' + activos(...(s?.w || [])).filter(w => (reu || enFases(w) || s?.w.includes(w.id)) && !((pro || r.propias) && w.id === U.yo) && !(r.ext && w.id !== 1)).map(w => `<label class="w"><input type="checkbox" name="w" id="f-w${w.id}" value="${w.id}" ${(s ? s.w.includes(w.id) : reu && (w.id === 1 || w.id === U.yo)) ? 'checked' : ''}><span>${w.n}${reu ? `<i>${esc(nomRol(w))}</i>` : ''}</span></label>`).join('') + '</fieldset>' + (reu && !s ? `<label>Proyecto (opcional)<select class="campo" name="p" id="f-p"><option value="">Ninguno</option>${visibles().map(p => `<option value="${p.id}" ${p.id === +nueva.p ? 'selected' : ''}>${esc(p.n)}, ${esc(artista(p))}</option>`).join('')}</select></label>` : '') +
      `<fieldset><legend>Espacios abiertos${r.espacios ? '' : ` de ${W(1).n}`}</legend><div class="ops" id="z-hue"></div></fieldset><div class="par">${campo('f', 'Día', `type="date" min="${iso()}" value="${s ? s.f : f0 || ''}"`)}${campo('a', 'Empieza', `type="time" step="900" value="${s ? aReloj(s.a) : a0 ? aReloj(+a0) : ''}"`)}</div>
      <div class="ojo cruce" id="z-cru" hidden><p></p><label class="w"><input type="checkbox" name="forzar" id="f-forzar"><span>${pro ? 'Proponer' : ace ? 'Aceptar' : 'Agendar'} de todos modos</span></label></div><p class="nota" id="n-hue"></p>`,
    sync(f) {
      const E = f.elements;
      if (reu && r.contactos) { const l = nombres(new FormData(f)).filter(n => !busca(n)); $('#n-per').textContent = l.length ? `${juntar(l)}: no está${l.length > 1 ? 'n' : ''} en las listas. Al guardar quedará${l.length > 1 ? 'n' : ''} en prospectos.` : ''; }
      if (!s && !reu && f.dataset.x !== E.x.value) {
        f.dataset.x = E.x.value; const [p, c, k] = E.x.value.split('|'), fa = k && Fa(p, c, k), du = String(durDe(P(p)));
        $('#z-t').hidden = !!fa; $$('[name=w]', f).forEach(i => i.checked = pro ? false : fa ? fa.enc.includes(+i.value) : i.value === '1');
        const lug = $$('[name=lug]', f).find(i => i.value === (fa?.lug || 'Estudio')); if (lug) lug.checked = true;
        const d = $$('[name=dur]', f).find(i => i.value === du); if (d) d.checked = true;
      }
      const d = +E.dur.value, l = huecos(d, s?.id).slice(0, 8);
      $('#z-hue').innerHTML = l.length ? l.map(h => b('hueco', `${h.f}|${h.a}`, `${mayus(cuando(h.f))}, ${rango(h.a, h.z)}`, 'btn ch hueco', `aria-pressed="${E.f.value === h.f && aMin(E.a.value) >= h.a && aMin(E.a.value) + d <= h.z}"`)).join('') : '<p class="suave">No hay un espacio abierto de esa duración. Puedes escribir el día y la hora.</p>';
      const e = leerSes(new FormData(f), s, reu), c = e.f && e.a >= 0 ? cruces(e) : []; $('#z-cru').hidden = !c.length; $('#z-cru p').textContent = c.join(' '); if (!c.length) E.forzar.checked = false;
      $('#n-hue').textContent = e.f && e.a >= 0 ? `Queda ${cuando(e.f)}, ${rango(e.a, e.z)}${e.w.includes(1) && !l.some(h => h.f === e.f && h.a <= e.a && h.z >= e.z) && !c.length ? ' Está fuera de los espacios abiertos.' : ''}` : '';
    },
    go(d) {
      const e = leerSes(d, s, reu); if (!e.f || !(e.a >= 0)) throw 'Elige un espacio o escribe el día y la hora.'; if (e.f < iso()) throw 'Ese día ya pasó.'; if (e.z > 1440) throw 'Pasa de la medianoche. Acórtala o empieza antes.'; if (!e.w.length) throw 'Elige al menos una persona.'; if (reu ? !nombres(d).length && !e.gs.length && e.w.length < 2 : !s && !e.p && !e.t) throw reu ? pro ? 'Marca con quién es la reunión.' : 'Falta con quién: escribe un cliente o marca a alguien más del equipo.' : 'Escribe qué es.';
      if (cruces(e).length && !d.get('forzar')) throw `Hay un cruce. Cambia la hora o marca "${pro ? 'Proponer' : ace ? 'Aceptar' : 'Agendar'} de todos modos".`;
      const z = s && Ev(s.id), txt = `${cuando(e.f) === 'hoy' || cuando(e.f) === 'mañana' ? fechaLarga(e.f) : cuando(e.f)}, ${hora(e.a)}`;
      const cambia = z && (z.f !== e.f || z.a !== e.a || z.z !== e.z), m = (d.get('m') || '').trim(); if (cambia && !ace && !m) throw 'Falta decir por qué se mueve.';
      if (reu) e.gs = [...new Set([...nombres(d).map(n => (busca(n) || persona(n, 'pro', 'Persona')).id), ...d.getAll('gx').map(Number)])];
      if (ace) { Object.assign(z, e); acepta(z, cambia); if (m) z.men = m; return `Aceptada. ${W(z.de).n} verá el aviso.`; }
      if (z) { const antes = z.gs || []; if (cambia) (z.mov = z.mov || []).unshift({ f: z.f, a: z.a, z: z.z, m }); Object.assign(z, e, { conf: cambia ? 0 : z.conf }); if (cambia) anotaEv(z, `${tituloSes(z)} se movió a ${txt} ${m}`, reu ? antes : undefined); if (reu) anotaEv(z, `${tituloSes(z)}, ${txt}`, z.gs.filter(x => !antes.includes(x))); if (!cambia) return 'Cambios guardados'; }
      else { S.agenda.push({ ...e, id: ++S.n, ...(pro ? { prop: U.yo } : {}) }); if (!pro) anotaEv(e, `${tituloSes(e)}, ${txt}`); }
      if (U.vista === 'calendario') U.dia = e.f; if (pro) return `Propuesta enviada. Falta que ${W(1).n} la acepte.`; return `${mayus(que)} ${z ? 'movida' : 'agendada'}. Falta confirmarla.`;
    } };
}
const fechaLarga = f => `${DSEM[numDia(f)]} ${deF(f).getDate()} ${MES[deF(f).getMonth()]}`;
// En las reuniones se anota como "Agenda", porque "Reunión" cuenta como último contacto y esta todavía no ha pasado.
const anotaEv = (e, t, a = e.reu ? e.gs : [P(e.p)?.cli]) => a.forEach(x => G(x)?.h.unshift([iso(), e.reu ? 'Agenda' : 'Sesión', t, 'Automático']));
const nombres = d => { const l = d.getAll('n').map(n => n.trim()).filter(Boolean); return l.filter((n, i) => l.findIndex(o => norm(o) === norm(n)) === i); };
// Al aceptar una propuesta empieza a contar. Si no va nadie de fuera, queda confirmada de una vez.
function acepta(e, otra) { e.de = e.prop; e.prop = 0; e.acep = iso(); e.otra = otra ? 1 : 0; e.visto = 0; e.conf = presentes(e).length ? 0 : 1; anotaEv(e, `${tituloSes(e)}, ${fechaLarga(e.f)}, ${hora(e.a)}`); }
function leerSes(d, s, reu) {
  const a = aMin(d.get('a')), x = s || reu ? null : (d.get('x') || '').split('|');
  return { id: s?.id || 0, tipo: 'sesion', reu: reu ? 1 : 0, gs: reu ? [...nombres(d).map(n => busca(n)?.id).filter(Boolean), ...d.getAll('gx').map(Number)] : [], p: s ? s.p : reu ? +d.get('p') || 0 : +x[0] || 0, c: s ? s.c : reu ? 0 : +x[1] || 0, k: s ? s.k : reu ? '' : x[2] || '', t: s ? s.t : (d.get('t') || '').trim(), f: d.get('f'), a, z: a + +d.get('dur'), lug: d.get('lug'), w: [...d.getAll('w').map(Number), ...(R().propone || R().propias ? [U.yo] : [])], conf: 0 };
}

Object.assign(DLG, {
  agendar: (p, c, k) => formSesion(null, k ? `${p}|${c}|${k}` : fasesAbiertas()[0]?.[1][0][0] || ''),
  agendaren: (f, a) => formSesion(null, fasesAbiertas()[0]?.[1][0][0] || '', f, a),
  reunion: (g, p, f, a) => formSesion(null, '', f, a, { g: +g || 0, p: +p || 0 }),
  mover: id => formSesion(Ev(id)),
  rechazar: id => ({ t: 'No aceptar', s: tituloSes(Ev(id)), ok: 'No aceptar', no: 'Volver', h: campo('m', 'Motivo (opcional)', 'placeholder="Ese día no puedo"', `${W(Ev(id).prop).n} lo va a leer.`), go(d) { const e = Ev(id); S.agenda = S.agenda.filter(x => x !== e); S.nopro.push({ ...e, de: e.prop, prop: 0, acep: iso(), no: d.get('m').trim() }); return `No se aceptó. ${W(e.prop).n} verá el aviso.`; } }),
  cancelar: id => ({ t: Ev(id).reu ? 'Cancelar reunión' : 'Cancelar sesión', s: tituloSes(Ev(id)), ok: Ev(id).reu ? 'Cancelar reunión' : 'Cancelar sesión', no: 'Volver', h: campo('m', '¿Por qué?', 'required'), go(d) { const e = Ev(id); anotaEv(e, `Se canceló ${enMedio(e)} del ${fechaLarga(e.f)}. ${d.get('m').trim()}`); S.agenda = S.agenda.filter(x => x !== e); return e.reu ? 'Reunión cancelada' : 'Sesión cancelada'; } }),
  espacio: f => ({ t: 'Abrir o cerrar espacio', s: 'Abre solo los ratos en que puedes grabar. Lo demás no se ofrece.', ok: 'Guardar',
    h: ops('k', '¿Qué es?', [['libre', 'Estoy disponible'], ['ocupado', 'Estoy ocupado'], ['bloqueo', 'Estudio cerrado']], 'libre') + campo('f', 'Día', `type="date" min="${iso()}" value="${f || iso()}"`) + `<div class="par">${campo('a', 'Desde', 'type="time" step="900" value="14:00"')}${campo('z', 'Hasta', 'type="time" step="900" value="18:00"')}</div><div id="z-mot">${campo('t', 'Motivo (opcional)')}<p class="nota" id="n-mot"></p></div>` + ops('rep', '¿Se repite?', [[1, 'Solo ese día'], [4, 'Cada semana, 4 semanas'], [12, 'Cada semana, 12 semanas']], 1),
    sync(f) { const k = f.elements.k.value; $('#z-mot').hidden = k === 'libre'; $('#n-mot').textContent = k === 'ocupado' ? 'Solo tú ves el motivo. El equipo ve "Ocupado".' : 'Lo ve también el administrativo.'; },
    go(d) {
      const k = d.get('k'), f = d.get('f'), a = aMin(d.get('a')), z = aMin(d.get('z')), n = +d.get('rep'); if (!f || isNaN(a) || isNaN(z)) throw 'Completa el día y las horas.'; if (f < iso()) throw 'Ese día ya pasó.'; if (z <= a) throw 'La hora final debe ser después de la inicial.';
      const nuevos = Array.from({ length: n }, (_, i) => ({ id: ++S.n, tipo: k, f: masDias(f, 7 * i), a, z, t: k === 'libre' ? '' : d.get('t').trim() })); S.agenda.push(...nuevos); if (U.vista === 'calendario') U.dia = f;
      const choca = k === 'libre' ? 0 : S.agenda.filter(e => e.tipo === 'sesion' && !e.prop && nuevos.some(o => pisa(o, e.f, e.a, e.z)) && (k === 'bloqueo' ? e.lug === 'Estudio' : e.w.includes(1))).length;
      return choca ? `Guardado. Ojo: se cruza con ${cuenta(choca, 'sesión', 'sesiones')}.` : n > 1 ? `Guardado en ${n} semanas` : { libre: 'Espacio abierto', ocupado: 'Quedaste ocupado', bloqueo: 'Estudio cerrado' }[k];
    } }),
  ofrecer: () => { const l = huecos().slice(0, 8); return { t: 'Ofrecer espacios', s: l.length ? 'Elige los que quieras ofrecer. El mensaje se arma solo y lo puedes cambiar.' : `No hay espacios abiertos.${R().espacios ? ' Abre uno primero.' : ''}`, ok: l.length ? 'Abrir WhatsApp' : '',
    h: l.length ? campo('n', '¿A quién?', 'list="dl"') + gente(() => true) + '<div style="margin-top:.8rem">' + l.map((h, i) => `<label class="w"><input type="checkbox" name="h" id="f-h${i}" value="${i}" ${i < 3 ? 'checked' : ''}><span>${mayus(fechaLarga(h.f))}<i>${rango(h.a, h.z)}</i></span></label>`).join('') + '</div><label>Mensaje<textarea class="campo" name="t" id="f-t" rows="7"></textarea></label><p class="nota">WhatsApp te pregunta a quién enviarlo.</p>' : '',
    sync(f) { if (!l.length || document.activeElement?.id === 'f-t') return; const n = f.elements.n.value.trim(), s = $$('[name=h]:checked', f).map(i => l[i.value]); f.elements.t.value = `Hola${n ? ', ' + n : ''}. Para tu sesión tengo estos espacios:\n${s.map(h => `- ${mayus(fechaLarga(h.f))}, de ${rango(h.a, h.z)}`).join('\n')}\n¿Cuál te sirve?`; },
    go(d) { if (!d.getAll('h').length) throw 'Elige al menos un espacio.'; wa(d.get('t')); return ''; } }; },
});
Object.assign(A, {
  cv: x => { U.cv = x; pintar(); }, dia: x => { U.dia = x; pintar(); }, hoy: () => { U.dia = iso(); pintar(); },
  mover: x => { const f = U.dia || iso(), d = deF(f); U.dia = U.cv === 'Mes' ? aF(new Date(d.getFullYear(), d.getMonth() + +x, 1)) : masDias(f, 7 * x); pintar(); },
  verev: verEv, tareq: x => { $('#dlg').close(); A.ir('tareas'); Object.assign(U, { tv: x, tcv: 'Semana', tdia: '' }); pintar(true); }, confirmar: x => { $('#dlg').close(); cambio(() => { Ev(x).conf = 1; return Ev(x).reu ? 'Reunión confirmada' : 'Sesión confirmada'; }); },
  aceptar: x => { $('#dlg').close(); cambio(() => { const e = Ev(x); acepta(e); return `Aceptada. ${W(e.de).n} verá el aviso.`; }); },
  retirar: x => { $('#dlg').close(); cambio(() => { S.agenda = S.agenda.filter(e => e.id !== +x); return 'Propuesta retirada'; }); },
  masper: () => { const z = $('#z-n'); z.insertAdjacentHTML('beforeend', casilla('', z.children.length)); z.lastElementChild.focus(); },
  quitarev: x => { $('#dlg').close(); cambio(() => { S.agenda = S.agenda.filter(e => e.id !== +x); return 'Quitado del calendario'; }); },
  verlibre: x => { if (!R().agenda) return; const [id, f, a] = x.split('|'), h = huecos().find(h => h.id === +id && h.a === +a) || Ev(id); ventana('Espacio disponible', `<dl>${datoS('Día', mayus(cuando(h.f)))}${datoS('Hora', rango(h.a, h.z))}</dl><div class="acciones col">${b('dlg', `agendaren|${f}|${a}`, 'Agendar sesión aquí', 'btn lleno')}${b('dlg', `reunion|0|0|${f}|${a}`, 'Agendar reunión aquí', 'btn lleno')}${R().espacios ? b('quitarev', id, 'Cerrar este espacio', 'btn hueco') : ''}</div>`); },
  hueco: x => { const [f, a] = x.split('|'), e = $('#f-f'); $('#f-a').value = aReloj(+a); e.value = f; e.dispatchEvent(new Event('input', { bubbles: true })); },
  waconf: x => { const e = Ev(x); wa(`${saludo(e)} la ${e.reu ? 'reunión' + (e.t ? ' (' + e.t + ')' : '') : 'sesión: ' + tituloSes(e)}, ${fechaLarga(e.f)}, de ${rango(e.a, e.z)} ${{ Estudio: 'Es en el estudio.', Videollamada: 'Es por videollamada.', Llamada: 'Es por llamada.' }[e.lug] || ''} ¿Todo bien con esa hora?`.replace(/ {2,}/g, ' ')); },
});

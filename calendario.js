// Calendario: espacios que abre el dueño, compromisos, bloqueos del estudio y sesiones de cada canción. Todo vive en S.agenda.
// tipo: libre | ocupado | bloqueo | sesion. Las horas son minutos desde la medianoche.
const DSEM = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'], MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const TIPOEV = {
  libre: ['Disponible', O + '<path d="M12 8v8M8 12h8"/>', 'ok'],
  ocupado: ['Ocupado', O + '<path d="M8 12h8"/>', 'pend'],
  bloqueo: ['Estudio cerrado', I.candado, 'tarde'],
  sesion: ['Sesión', '<rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', 'proc'],
};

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
const veEv = e => R().propias ? e.tipo === 'sesion' && e.w.includes(U.yo) : true;
const sesiones = () => S.agenda.filter(e => e.tipo === 'sesion' && veEv(e)).sort((x, y) => x.f.localeCompare(y.f) || x.a - y.a);
const pasada = e => e.f < iso() || (e.f === iso() && e.z <= ahora());
const proximas = () => sesiones().filter(e => !pasada(e));
const tituloSes = e => { const p = P(e.p), c = p && Cn(p, e.c); return c ? `${FASES[e.k][0]} de ${c.n}` : e.t || 'Sesión'; };
const deQuien = e => P(e.p) ? artista(P(e.p)) : '';
const pisa = (e, f, a, z) => e.f === f && e.a < z && a < e.z;
// Con qué se cruza una sesión: la misma persona, el mismo lugar, un compromiso del dueño o el estudio cerrado.
function cruces(s) {
  return S.agenda.filter(e => e.id !== s.id && e.tipo !== 'libre' && pisa(e, s.f, s.a, s.z)).flatMap(e => {
    if (e.tipo === 'ocupado') return s.w.includes(1) ? [`${W(1).n} está ocupado de ${rango(e.a, e.z)}`] : [];
    if (e.tipo === 'bloqueo') return s.lug === 'Estudio' ? [`El estudio está cerrado de ${rango(e.a, e.z)}`] : [];
    const w = e.w.find(x => s.w.includes(x)), l = e.lug === s.lug && e.lug !== 'Otro lugar';
    return w || l ? [`${w ? W(w).n : e.lug} ya tiene ${tituloSes(e)} de ${rango(e.a, e.z)}`] : [];
  });
}
// Lo que queda libre de los espacios abiertos, después de quitar sesiones, compromisos y bloqueos.
function huecos(min0 = 60, menos) {
  const l = [];
  for (const e of S.agenda) {
    if (e.tipo !== 'libre' || e.f < iso()) continue;
    let t = [[e.f === iso() ? Math.max(e.a, Math.ceil(ahora() / 30) * 30) : e.a, e.z]];
    S.agenda.filter(o => o.id !== menos && o.tipo !== 'libre' && (o.tipo !== 'sesion' || o.w.includes(1) || o.lug === 'Estudio') && pisa(o, e.f, e.a, e.z)).forEach(o => { t = t.flatMap(([a, z]) => [[a, Math.min(z, o.a)], [Math.max(a, o.z), z]].filter(([x, y]) => y > x && x < z && y > a)); });
    t.filter(([a, z]) => z - a >= min0).forEach(([a, z]) => l.push({ id: e.id, tipo: 'libre', f: e.f, a, z }));
  }
  return l.sort((x, y) => x.f.localeCompare(y.f) || x.a - y.a).filter((x, i, l) => !i || l[i - 1].f !== x.f || l[i - 1].a !== x.a || l[i - 1].z !== x.z);
}
const delDia = f => [...S.agenda.filter(e => e.f === f && e.tipo !== 'libre' && veEv(e)), ...(R().propias ? [] : huecos().filter(h => h.f === f))].sort((x, y) => x.a - y.a);
const sesDe = (p, c, k) => proximas().filter(e => e.p === p && e.c === c && e.k === k);
const sesDeGente = g => proximas().find(e => P(e.p)?.cli === g.id);
// La duración se recuerda por artista: la de su última sesión, o 4 horas.
const durDe = p => { const l = p ? S.agenda.filter(e => e.tipo === 'sesion' && P(e.p) && artista(P(e.p)) === artista(p)) : []; return l.length ? l.reduce((a, e) => e.id > a.id ? e : a).z - l.reduce((a, e) => e.id > a.id ? e : a).a : 240; };

/* Piezas */
const colorEv = e => e.tipo === 'sesion' ? pasada(e) ? 'pend' : e.conf ? 'proc' : 'espera' : TIPOEV[e.tipo][2];
const textoEv = e => e.tipo === 'sesion' ? tituloSes(e) : e.tipo === 'bloqueo' && e.t ? `Estudio cerrado: ${e.t.toLowerCase()}` : e.tipo === 'ocupado' && e.t && R().aprueba ? e.t : TIPOEV[e.tipo][0];
const estadoSes = e => pasada(e) ? 'Ya pasó' : e.conf ? 'Confirmada' : 'Por confirmar';
const evento = (e, conDia) => `<button class="ev tinte c-${colorEv(e)} ${e.tipo}" data-a="${e.tipo === 'libre' ? 'verlibre' : 'verev'}" data-x="${e.tipo === 'libre' ? `${e.id}|${e.f}|${e.a}` : e.id}" ${e.tipo !== 'sesion' && !R().agenda ? 'disabled' : ''}>${svg(TIPOEV[e.tipo][1])}<span><b>${esc(textoEv(e))}</b><i>${conDia ? mayus(cuando(e.f)) + ', ' : ''}${rango(e.a, e.z)}</i>${e.tipo === 'sesion' ? `<i>${esc([deQuien(e), e.lug].filter(Boolean).join(', '))}</i><em>${estadoSes(e)}</em>` : ''}</span></button>`;

/* Pantalla */
function calendario() {
  const r = R(), hoy = iso(), dia = U.dia || hoy, mes = U.cv === 'Mes', l0 = lunes(dia), dom = masDias(l0, 6), d = deF(dia);
  const rot = mes ? `${mayus(MESES[d.getMonth()])} de ${d.getFullYear()}` : `${deF(l0).getDate()}${deF(l0).getMonth() !== deF(dom).getMonth() ? ' ' + MES[deF(l0).getMonth()] : ''} al ${deF(dom).getDate()} ${MES[deF(dom).getMonth()]}`;
  return cabeza() + `<div class="cab"><h1>Calendario</h1>${r.agenda ? `<div class="acciones">${b('dlg', 'agendar', svg(I.mas) + 'Agendar sesión', 'btn lleno')}${b('dlg', `espacio|${dia < hoy ? hoy : dia}`, 'Abrir o cerrar espacio', 'btn hueco')}${b('dlg', 'ofrecer', 'Ofrecer espacios', 'btn hueco')}</div>` : ''}</div>
  <div class="calbar"><div class="calnav">${b('mover', -1, svg(I.izq), 'icono', 'aria-label="Anterior"')}<h2 aria-live="polite">${rot}</h2>${b('mover', 1, svg(I.der), 'icono', 'aria-label="Siguiente"')}${b('hoy', '', 'Hoy')}</div>${seg('calv', ['Semana', 'Mes'], U.cv, 'cv', 'Vista')}</div>
  ${mes ? vistaMes(dia) : vistaSemana(l0)}`;
}
const vistaSemana = l0 => `<div class="semana">${DSEM.map((n, i) => { const f = masDias(l0, i), l = delDia(f); return `<section class="dia ${f === iso() ? 'hoy' : ''} ${f < iso() ? 'ido' : ''}"><h3><span>${n}</span><b>${deF(f).getDate()}</b></h3><div>${l.length ? l.map(e => evento(e)).join('') : `<p class="suave">${R().propias ? 'Sin sesiones' : 'Nada'}</p>`}</div></section>`; }).join('')}</div>`;
function vistaMes(dia) {
  const d = deF(dia), m = d.getMonth(), ini = lunes(aF(new Date(d.getFullYear(), m, 1))), n = Math.ceil((numDia(aF(new Date(d.getFullYear(), m, 1))) + new Date(d.getFullYear(), m + 1, 0).getDate()) / 7) * 7, l = delDia(dia);
  const tipos = R().propias ? ['proc', 'espera'] : ['proc', 'espera', 'ok', 'pend', 'tarde'], N = { proc: 'Confirmada', espera: 'Por confirmar', ok: 'Disponible', pend: 'Ocupado', tarde: 'Estudio cerrado' };
  return `<div class="mes"><div class="sem">${DSEM.map(x => `<span>${x}</span>`).join('')}</div><div class="cuad">${Array.from({ length: n }, (_, i) => { const f = masDias(ini, i), l = delDia(f); return `<button data-a="dia" data-x="${f}" class="${deF(f).getMonth() !== m ? 'fuera' : ''} ${f === iso() ? 'hoy' : ''}" aria-pressed="${f === dia}" aria-label="${cuando(f)}, ${l.length ? cuenta(l.length, 'cosa', 'cosas') : 'nada'}"><b>${deF(f).getDate()}</b><span class="pts">${l.slice(0, 4).map(e => `<i class="c-${colorEv(e)}"></i>`).join('')}</span><span class="txts">${l.slice(0, 3).map(e => `<i class="c-${colorEv(e)}">${h12(e.a)} ${esc(textoEv(e))}</i>`).join('')}${l.length > 3 ? `<small>${l.length - 3} más</small>` : ''}</span></button>`; }).join('')}</div>
  <p class="pistas">${tipos.map(t => `<span class="c-${t}"><i></i>${N[t]}</span>`).join('')}</p></div>
  <section class="deldia"><h2>${mayus(cuando(dia))}</h2>${l.length ? `<div>${l.map(e => evento(e)).join('')}</div>` : nada('No hay nada este día.')}</section>`;
}
// Para Inicio: lo de hoy y, si no hay, lo que sigue.
function sesInicio() {
  const l = proximas(), h = l.filter(e => e.f === iso()), v = h.length ? h : l.slice(0, 3);
  return `<section class="atender"><h2>${h.length ? 'Sesiones de hoy' : 'Próximas sesiones'}</h2>${v.length ? `<div class="evs">${v.map(e => evento(e, !h.length)).join('')}</div>` : nada('No hay sesiones agendadas.')}</section>`;
}
// Para cada fase de un proyecto.
const sesFase = (p, c, f) => {
  const l = sesDe(p.id, c.id, f.k), ag = R().agenda && f.k !== 'ent' && f.st !== 'ok';
  return l.length || ag ? `<p class="enc sesf">${l.map(e => b('verev', e.id, svg(TIPOEV.sesion[1]) + `${mayus(cuando(e.f))}, ${hora(e.a)}`, 'enl')).join('')}${ag ? b('dlg', `agendar|${p.id}|${c.id}|${f.k}`, l.length ? 'Agendar otra' : 'Agendar sesión', 'enl') : ''}</p>` : '';
};
function avisosAgenda(pon) {
  const r = R();
  for (const e of proximas()) {
    const s = `${mayus(cuando(e.f))}, ${rango(e.a, e.z)}`, x = 's' + e.id, ic = TIPOEV.sesion[1];
    if (e.f === iso()) pon('proc', 1, `Hoy: ${tituloSes(e)}`, `${rango(e.a, e.z)}, ${e.lug.toLowerCase()}`, x, '', ic);
    if (r.agenda && cruces(e).length) pon('tarde', 1, `Se cruza ${tituloSes(e)}`, s, x, '', ic);
    if (r.agenda && !e.conf && e.f <= iso(3)) pon('espera', 1, `Falta confirmar ${tituloSes(e)}`, s, x, '', ic);
  }
}

/* Ventanas */
const datoS = (t, v) => v ? `<div><dt>${t}</dt><dd>${v}</dd></div>` : '';
function verEv(id) {
  const e = Ev(id), r = R(); if (!e || !veEv(e)) return;
  const p = P(e.p), g = p && G(p.cli);
  if (e.tipo !== 'sesion') { if (!r.agenda) return; ventana(TIPOEV[e.tipo][0], `<dl>${datoS('Día', mayus(cuando(e.f)))}${datoS('Hora', rango(e.a, e.z))}${datoS('Motivo', esc(e.t))}</dl>${e.tipo === 'ocupado' ? '<p class="nota">El motivo solo lo ves tú.</p>' : ''}<div class="acciones">${b('quitarev', e.id, 'Quitar', 'btn hueco')}</div>`); return; }
  const cr = r.agenda && !pasada(e) ? cruces(e) : [];
  ventana(tituloSes(e), `<p class="est c-${colorEv(e)}">${svg(TIPOEV.sesion[1])}${estadoSes(e)}</p>${cr.length ? `<p class="ojo cruce">${esc(cr.join(' '))}</p>` : ''}
    <dl>${datoS('Día', mayus(cuando(e.f)))}${datoS('Hora', rango(e.a, e.z))}${datoS('Lugar', esc(e.lug))}${datoS('Artista', esc(deQuien(e)))}${r.propias ? '' : datoS('Van', e.w.map(w => W(w).n).join(' y '))}</dl>
    ${!r.propias && e.mov?.length ? `<h3>Cambios de fecha</h3><ul class="movs">${e.mov.map(m => `<li>Era ${cuando(m.f)}, ${hora(m.a)} ${esc(m.m)}</li>`).join('')}</ul>` : ''}
    <div class="acciones col">${p ? b('aviso', `${e.p}|${e.c}/Avance`, 'Abrir el proyecto', 'btn hueco') : ''}${r.agenda && !pasada(e) ? `${e.conf ? '' : b('confirmar', e.id, 'Marcar confirmada', 'btn lleno')}${b('waconf', e.id, 'Escribir por WhatsApp', 'btn hueco')}${b('dlg', `mover|${e.id}`, 'Mover', 'btn hueco')}${b('dlg', `cancelar|${e.id}`, 'Cancelar sesión', 'btn hueco')}` : ''}</div>${r.agenda && g && !g.tel ? '<p class="nota">Falta el teléfono de esta persona en su ficha.</p>' : ''}`);
}
function ventana(t, h) { $('#dlg').innerHTML = `${equis}<h2 id="dt">${esc(t)}</h2>${h}`; D = null; if (!$('#dlg').open) $('#dlg').showModal(); }
// En la demostración no se pone el número: WhatsApp pregunta a quién enviarlo, así nadie desconocido recibe un mensaje.
const wa = t => window.open('https://wa.me/?text=' + encodeURIComponent(t.replace(/\u00a0/g, ' ')), '_blank', 'noopener');
const saludo = p => p ? `Hola, ${artista(p)}.` : 'Hola.';

const fasesAbiertas = () => S.pro.map(p => [p, p.can.flatMap(c => c.f.filter(f => f.st !== 'ok' && f.k !== 'ent').map(f => [`${p.id}|${c.id}|${f.k}`, `${FASES[f.k][0]} de ${c.n}`]))]).filter(x => x[1].length);
function formSesion(s, x0, f0, a0) {
  const sel = s ? (s.p ? `${s.p}|${s.c}|${s.k}` : '') : x0, dur = s ? s.z - s.a : 240, DUR = [...new Set([120, 180, 240, 360, 480, dur])].sort((a, z) => a - z);
  return { t: s ? 'Mover sesión' : 'Agendar sesión', s: s ? tituloSes(s) : '', ok: s ? 'Guardar' : 'Agendar',
    h: (s ? campo('m', '¿Por qué se mueve?', 'required placeholder="El artista no puede, el estudio está cerrado"') : `<label>¿Para qué?<select class="campo" name="x" id="f-x">${fasesAbiertas().map(([p, l]) => `<optgroup label="${esc(p.n)}, ${esc(artista(p))}">${l.map(([v, t]) => `<option value="${v}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('')}</optgroup>`).join('')}<option value="">Otra cosa</option></select></label><div id="z-t">${campo('t', '¿Qué es?', 'placeholder="Reunión, prueba de voz"')}</div>`) +
      ops('dur', '¿Cuánto dura?', DUR.map(m => [m, `${m / 60} h`.replace('.', ',')]), dur) + ops('lug', '¿Dónde?', LUGARES, s ? s.lug : 'Estudio') +
      '<fieldset><legend>¿Quién va?</legend>' + EQUIPO.filter(w => w.rol !== 'admin').map(w => `<label class="w"><input type="checkbox" name="w" id="f-w${w.id}" value="${w.id}" ${s ? s.w.includes(w.id) ? 'checked' : '' : ''}><span>${w.n}</span></label>`).join('') + '</fieldset>' +
      `<fieldset><legend>Tus espacios abiertos</legend><div class="ops" id="z-hue"></div></fieldset><div class="par">${campo('f', 'Día', `type="date" min="${iso()}" value="${s ? s.f : f0 || ''}"`)}${campo('a', 'Empieza', `type="time" step="900" value="${s ? aReloj(s.a) : a0 ? aReloj(+a0) : ''}"`)}</div>
      <div class="ojo cruce" id="z-cru" hidden><p></p><label class="w"><input type="checkbox" name="forzar" id="f-forzar"><span>Agendar de todos modos</span></label></div><p class="nota" id="n-hue"></p>`,
    sync(f) {
      const E = f.elements;
      if (!s && f.dataset.x !== E.x.value) {
        f.dataset.x = E.x.value; const [p, c, k] = E.x.value.split('|'), fa = k && Fa(p, c, k), du = String(durDe(P(p)));
        $('#z-t').hidden = !!fa; $$('[name=w]', f).forEach(i => i.checked = fa ? fa.enc.includes(+i.value) : i.value === '1');
        const lug = $$('[name=lug]', f).find(i => i.value === (fa?.lug || 'Estudio')); if (lug) lug.checked = true;
        const d = $$('[name=dur]', f).find(i => i.value === du); if (d) d.checked = true;
      }
      const d = +E.dur.value, l = huecos(d, s?.id).slice(0, 8);
      $('#z-hue').innerHTML = l.length ? l.map(h => b('hueco', `${h.f}|${h.a}`, `${mayus(cuando(h.f))}, ${rango(h.a, h.z)}`, 'btn ch hueco', `aria-pressed="${E.f.value === h.f && aMin(E.a.value) >= h.a && aMin(E.a.value) + d <= h.z}"`)).join('') : '<p class="suave">No hay un espacio abierto de esa duración. Puedes escribir el día y la hora.</p>';
      const e = leerSes(new FormData(f), s), c = e.f && e.a >= 0 ? cruces(e) : []; $('#z-cru').hidden = !c.length; $('#z-cru p').textContent = c.join(' '); if (!c.length) E.forzar.checked = false;
      $('#n-hue').textContent = e.f && e.a >= 0 ? `Queda ${cuando(e.f)}, ${rango(e.a, e.z)}${e.w.includes(1) && !l.some(h => h.f === e.f && h.a <= e.a && h.z >= e.z) && !c.length ? ' Está fuera de tus espacios abiertos.' : ''}` : '';
    },
    go(d) {
      const e = leerSes(d, s); if (!e.f || !(e.a >= 0)) throw 'Elige un espacio o escribe el día y la hora.'; if (e.f < iso()) throw 'Ese día ya pasó.'; if (e.z > 1440) throw 'La sesión pasa de la medianoche. Acórtala o empieza antes.'; if (!e.w.length) throw 'Elige al menos una persona.'; if (!e.p && !e.t) throw 'Escribe qué es.';
      if (cruces(e).length && !d.get('forzar')) throw 'Hay un cruce. Cambia la hora o marca "Agendar de todos modos".';
      const z = s && Ev(s.id), txt = `${cuando(e.f) === 'hoy' || cuando(e.f) === 'mañana' ? fechaLarga(e.f) : cuando(e.f)}, ${hora(e.a)}`;
      if (z) { const cambia = z.f !== e.f || z.a !== e.a || z.z !== e.z; if (cambia) (z.mov = z.mov || []).unshift({ f: z.f, a: z.a, z: z.z, m: d.get('m').trim() }); Object.assign(z, e, { mov: z.mov, conf: cambia ? 0 : z.conf }); if (P(z.p)) anota(P(z.p), 'Sesión', `${tituloSes(z)} se movió a ${txt} ${d.get('m').trim()}`); }
      else { S.agenda.push({ ...e, id: ++S.n }); if (P(e.p)) anota(P(e.p), 'Sesión', `${tituloSes(e)}, ${txt}`); }
      if (U.vista === 'calendario') U.dia = e.f; return z ? 'Sesión movida. Falta confirmarla.' : 'Sesión agendada. Falta confirmarla.';
    } };
}
const fechaLarga = f => `${DSEM[numDia(f)]} ${deF(f).getDate()} ${MES[deF(f).getMonth()]}`;
function leerSes(d, s) {
  const a = aMin(d.get('a')), x = s ? null : (d.get('x') || '').split('|');
  return { id: s?.id || 0, tipo: 'sesion', p: s ? s.p : +x[0] || 0, c: s ? s.c : +x[1] || 0, k: s ? s.k : x[2] || '', t: s ? s.t : (d.get('t') || '').trim(), f: d.get('f'), a, z: a + +d.get('dur'), lug: d.get('lug'), w: d.getAll('w').map(Number), conf: 0 };
}

Object.assign(DLG, {
  agendar: (p, c, k) => formSesion(null, k ? `${p}|${c}|${k}` : fasesAbiertas()[0]?.[1][0][0] || ''),
  agendaren: (f, a) => formSesion(null, fasesAbiertas()[0]?.[1][0][0] || '', f, a),
  mover: id => formSesion(Ev(id)),
  cancelar: id => ({ t: 'Cancelar sesión', s: tituloSes(Ev(id)), ok: 'Cancelar sesión', no: 'Volver', h: campo('m', '¿Por qué?', 'required'), go(d) { const e = Ev(id); if (P(e.p)) anota(P(e.p), 'Sesión', `Se canceló ${tituloSes(e)} del ${fechaLarga(e.f)}. ${d.get('m').trim()}`); S.agenda = S.agenda.filter(x => x !== e); return 'Sesión cancelada'; } }),
  espacio: f => ({ t: 'Abrir o cerrar espacio', s: 'Abre solo los ratos en que puedes grabar. Lo demás no se ofrece.', ok: 'Guardar',
    h: ops('k', '¿Qué es?', [['libre', 'Estoy disponible'], ['ocupado', 'Estoy ocupado'], ['bloqueo', 'Estudio cerrado']], 'libre') + campo('f', 'Día', `type="date" min="${iso()}" value="${f || iso()}"`) + `<div class="par">${campo('a', 'Desde', 'type="time" step="900" value="14:00"')}${campo('z', 'Hasta', 'type="time" step="900" value="18:00"')}</div><div id="z-mot">${campo('t', 'Motivo (opcional)')}<p class="nota" id="n-mot"></p></div>` + ops('rep', '¿Se repite?', [[1, 'Solo ese día'], [4, 'Cada semana, 4 semanas'], [12, 'Cada semana, 12 semanas']], 1),
    sync(f) { const k = f.elements.k.value; $('#z-mot').hidden = k === 'libre'; $('#n-mot').textContent = k === 'ocupado' ? 'Solo tú ves el motivo. El equipo ve "Ocupado".' : 'Lo ve también el administrativo.'; },
    go(d) {
      const k = d.get('k'), f = d.get('f'), a = aMin(d.get('a')), z = aMin(d.get('z')), n = +d.get('rep'); if (!f || isNaN(a) || isNaN(z)) throw 'Completa el día y las horas.'; if (f < iso()) throw 'Ese día ya pasó.'; if (z <= a) throw 'La hora final debe ser después de la inicial.';
      const nuevos = Array.from({ length: n }, (_, i) => ({ id: ++S.n, tipo: k, f: masDias(f, 7 * i), a, z, t: k === 'libre' ? '' : d.get('t').trim() })); S.agenda.push(...nuevos); if (U.vista === 'calendario') U.dia = f;
      const choca = k === 'libre' ? 0 : S.agenda.filter(e => e.tipo === 'sesion' && nuevos.some(o => pisa(o, e.f, e.a, e.z)) && (k === 'bloqueo' ? e.lug === 'Estudio' : e.w.includes(1))).length;
      return choca ? `Guardado. Ojo: se cruza con ${cuenta(choca, 'sesión', 'sesiones')}.` : n > 1 ? `Guardado en ${n} semanas` : { libre: 'Espacio abierto', ocupado: 'Quedaste ocupado', bloqueo: 'Estudio cerrado' }[k];
    } }),
  ofrecer: () => { const l = huecos().slice(0, 8); return { t: 'Ofrecer espacios', s: l.length ? 'Elige los que quieras ofrecer. El mensaje se arma solo y lo puedes cambiar.' : 'No tienes espacios abiertos. Abre uno primero.', ok: l.length ? 'Abrir WhatsApp' : '',
    h: l.length ? campo('n', '¿A quién?', 'list="dl"') + gente(() => true) + '<div style="margin-top:.8rem">' + l.map((h, i) => `<label class="w"><input type="checkbox" name="h" id="f-h${i}" value="${i}" ${i < 3 ? 'checked' : ''}><span>${mayus(fechaLarga(h.f))}<i>${rango(h.a, h.z)}</i></span></label>`).join('') + '</div><label>Mensaje<textarea class="campo" name="t" id="f-t" rows="7"></textarea></label><p class="nota">WhatsApp te pregunta a quién enviarlo.</p>' : '',
    sync(f) { if (!l.length || document.activeElement?.id === 'f-t') return; const n = f.elements.n.value.trim(), s = $$('[name=h]:checked', f).map(i => l[i.value]); f.elements.t.value = `Hola${n ? ', ' + n : ''}. Para tu sesión tengo estos espacios:\n${s.map(h => `- ${mayus(fechaLarga(h.f))}, de ${rango(h.a, h.z)}`).join('\n')}\n¿Cuál te sirve?`; },
    go(d) { if (!d.getAll('h').length) throw 'Elige al menos un espacio.'; wa(d.get('t')); return ''; } }; },
});
Object.assign(A, {
  cv: x => { U.cv = x; pintar(); }, dia: x => { U.dia = x; pintar(); }, hoy: () => { U.dia = iso(); pintar(); },
  mover: x => { const f = U.dia || iso(), d = deF(f); U.dia = U.cv === 'Mes' ? aF(new Date(d.getFullYear(), d.getMonth() + +x, 1)) : masDias(f, 7 * x); pintar(); },
  verev: verEv, confirmar: x => { $('#dlg').close(); cambio(() => { Ev(x).conf = 1; return 'Sesión confirmada'; }); },
  quitarev: x => { $('#dlg').close(); cambio(() => { S.agenda = S.agenda.filter(e => e.id !== +x); return 'Quitado del calendario'; }); },
  verlibre: x => { if (!R().agenda) return; const [id, f, a] = x.split('|'), h = huecos().find(h => h.id === +id && h.a === +a) || Ev(id); ventana('Espacio disponible', `<dl>${datoS('Día', mayus(cuando(h.f)))}${datoS('Hora', rango(h.a, h.z))}</dl><div class="acciones col">${b('dlg', `agendaren|${f}|${a}`, 'Agendar aquí', 'btn lleno')}${b('quitarev', id, 'Cerrar este espacio', 'btn hueco')}</div>`); },
  hueco: x => { const [f, a] = x.split('|'), e = $('#f-f'); $('#f-a').value = aReloj(+a); e.value = f; e.dispatchEvent(new Event('input', { bubbles: true })); },
  waconf: x => { const e = Ev(x); wa(`${saludo(P(e.p))} Te confirmo la sesión: ${tituloSes(e)}, ${fechaLarga(e.f)}, de ${rango(e.a, e.z)} ${e.lug === 'Estudio' ? 'Es en el estudio.' : ''} ¿Todo bien con esa hora?`.replace(/ {2,}/g, ' ')); },
});

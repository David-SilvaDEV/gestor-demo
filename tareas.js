// Tareas: lo que hay que hacer en un día, una semana o un mes. Todo vive en S.tareas. Las fases de una canción siguen en Proyectos y no se copian aquí.
// g = plazo: dia | sem | mes, y f = el primer día de ese plazo. pa = tarea grande de la que es parte. w = quiénes la hacen, q = quién la creó.
// Si no se hizo a tiempo queda "No completada" donde estaba. Al pasarla se crea otra: sig apunta a la nueva y ant a la de antes.
// rep = se repite (dia | sem | mes) y ser une las repeticiones. min = tiempo estimado en minutos. vis = quiénes ya la abrieron.
// rev = ya la revisó el dueño o el jefe de área. meta = tarea grande a la que ayuda una tarea propia: no es una parte, así que no la termina. imp = cómo se revisa: 1 con estrellas, -1 pequeña, 0 según su tamaño. S.revd = día de revisión, 0 es lunes. Las estrellas no se guardan aquí, sino en la ficha de cada trabajador (w.est, con ta = la tarea), y el trabajador no las ve. re = la tarea nueva si se mandó a repetir; en la nueva, de = la de antes y nota = qué hay que corregir.
const ESTT = { pend: ['Por hacer', EST.pend[1]], proc: ['En curso', EST.proc[1]], ok: ['Terminada', EST.ok[1]], tarde: ['No completada', EST.tarde[1]] };
const MOTIVOS = ['Faltó tiempo', 'Faltaba algo de otra persona', 'Salió algo más urgente', 'Otra cosa'];

/* Plazos */
const semanasDe = ym => { const l = []; let f = lunes(ym + '-01'); if (mesSem(f) < ym) f = masDias(f, 7); for (; mesSem(f) === ym; f = masDias(f, 7)) l.push(f); return l; };
// Una semana partida entre dos meses es del mes que tiene más días de ella.
function mesSem(l0) { return masDias(l0, 3).slice(0, 7); }
const inicioP = (g, f) => g === 'sem' ? lunes(f) : g === 'mes' ? f.slice(0, 7) + '-01' : f;
const finP = (g, f) => g === 'sem' ? masDias(f, 6) : g === 'mes' ? masDias(masYm(f.slice(0, 7), 1) + '-01', -1) : f;
const corto = f => `${deF(f).getDate()} ${MES[deF(f).getMonth()]}`, tramo = l0 => { const z = masDias(l0, 6); return `${l0.slice(0, 7) === z.slice(0, 7) ? deF(l0).getDate() : corto(l0)} al ${corto(z)}`; };
const plazoT = (g, f) => {
  const h = iso(), l = lunes(h), m = h.slice(0, 7);
  return g === 'dia' ? f === iso(-1) ? 'ayer' : cuando(f) : g === 'sem' ? f === l ? 'esta semana' : f === masDias(l, 7) ? 'la próxima semana' : f === masDias(l, -7) ? 'la semana pasada' : `la semana del ${tramo(f)}` : f.slice(0, 7) === m ? 'este mes' : f.slice(0, 7) === masYm(m, 1) ? 'el próximo mes' : mesLargo(f.slice(0, 7));
};
// A dónde pasa algo que no se hizo: al plazo que sigue, o al de ahora si ya quedó muy atrás.
const sigue = (g, f) => { const n = g === 'dia' ? masDias(f, 1) : g === 'sem' ? masDias(f, 7) : masYm(f.slice(0, 7), 1) + '-01', h = inicioP(g, iso()); return n < h ? h : n; };
const durT = m => !m ? '' : [m >= 60 && `${Math.floor(m / 60)} h`, m % 60 && `${m % 60} min`].filter(Boolean).join(' ');

/* Reglas */
const Ta = (id, s = S) => s.tareas.find(t => t.id === +id);
const partesT = (t, s = S) => s.tareas.filter(z => z.pa === t.id), vivasT = (t, s) => partesT(t, s).filter(z => !z.sig && !z.re);
const finT = t => finP(t.g, t.f), vencida = t => !!t.sig || finT(t) < iso();
const estT = t => t.st === 'ok' ? 'ok' : vencida(t) ? 'tarde' : t.st === 'proc' || vivasT(t).some(z => z.st !== 'pend') ? 'proc' : 'pend';
const sinHacer = t => t.st !== 'ok' && !t.sig;
const pctT = t => { const l = vivasT(t); return t.st === 'ok' ? 100 : l.length ? Math.round(suma(l, pctT) / l.length) : 0; };
// El dueño asigna a cualquiera y el jefe a la gente de su área. Los demás solo se ponen tareas propias.
const asignables = () => R().aprueba ? activos() : [yo(), ...miGente()], manda = () => asignables().length > 1;
const deMiGente = t => miGente().some(w => t.w.includes(w.id));
// Lo que el dueño se pone solo para él no lo ve nadie más.
const veT = t => !!R().aprueba || t.w.includes(U.yo) || t.q === U.yo || deMiGente(t) || (!!t.pa && !!Ta(t.pa) && veT(Ta(t.pa)));
const editaT = t => !!R().aprueba || t.q === U.yo, marcaT = t => editaT(t) || t.w.includes(U.yo) || deMiGente(t);
const propiaT = t => t.w.length === 1 && t.w[0] === t.q;
const hondo = t => t.pa && Ta(t.pa) ? 1 + hondo(Ta(t.pa)) : 0, divideT = t => marcaT(t) && !t.sig && hondo(t) < 3 && !(t.g === 'dia' && t.pa && Ta(t.pa)?.g === 'dia');
const tareas0 = () => S.tareas.filter(veT);
// Quien no asigna ve en sus listas solo lo suyo; lo de sus compañeros sale al abrir la tarea que comparten.
const deFiltro = l => !manda() ? l.filter(t => t.w.includes(U.yo)) : U.tqui ? l.filter(t => t.w.includes(U.tqui)) : l;
const ordenT = l => [...l].sort((a, z) => ['tarde', 'proc', 'pend', 'ok'].indexOf(estT(a)) - ['tarde', 'proc', 'pend', 'ok'].indexOf(estT(z)) || z.pri - a.pri || finT(a).localeCompare(finT(z)) || a.id - z.id);
// Para contar no se suma dos veces: si la tarea grande y sus partes están en la lista, cuentan las partes.
const hojasT = l => l.filter(t => !l.some(z => z.pa === t.id)), cimas = l => l.filter(t => !l.some(z => z.id === t.pa));
const enSemana = l0 => t => t.g !== 'mes' && lunes(t.f) === l0;
const metaT = t => (t.meta && Ta(t.meta) && veT(Ta(t.meta)) && Ta(t.meta)) || null;
// Lo grande que a uno le asignaron y sigue abierto: ahí se pueden unir las tareas propias.
const metasDe = t => S.tareas.filter(z => z.g !== 'dia' && z.w.includes(U.yo) && !z.meta && z !== t && z.pa !== t?.id && (z.id === t?.meta || (sinHacer(z) && !vencida(z))));
const proT = t => { const p = t.p && P(t.p); return p && cans(p).length ? p : null; }, cliT = t => (t.cl && R().contactos && G(t.cl)) || null;
const abiertasT = w => S.tareas.filter(t => t.w.includes(w.id) && sinHacer(t));
const cumplimiento = w => { const l = hojasT(S.tareas.filter(t => t.w.includes(w.id) && !propiaT(t) && (t.st === 'ok' || vencida(t)))); return { n: l.length, tiempo: l.filter(t => t.st === 'ok' && t.fin <= finT(t)).length, no: l.filter(t => t.st !== 'ok').length, re: l.filter(t => t.re).length }; };

/* Cambios */
const nuevaT = (s, x) => { const t = { d: '', w: [], q: 1, g: 'dia', f: iso(), p: 0, cl: 0, pri: 0, min: 0, st: 'pend', fin: '', por: 0, pa: 0, ant: 0, sig: 0, mot: '', rep: '', ser: 0, rd: 0, cr: iso(), vis: [], rev: 0, re: 0, de: 0, nota: '', meta: 0, imp: 0, ...x, id: ++s.n }; s.tareas.push(t); return t; };
// Una tarea grande se termina cuando terminan sus partes, y se reabre si una se reabre.
function alDia(t) {
  if (!t || t.sig) return; const l = vivasT(t);
  if (l.length && l.every(z => z.st === 'ok') && t.st !== 'ok') Object.assign(t, { st: 'ok', fin: iso(), por: U.yo }); else if (l.length && t.st === 'ok' && l.some(z => z.st !== 'ok')) Object.assign(t, { st: 'proc', fin: '', por: 0 });
  alDia(t.pa && Ta(t.pa));
}
// Dónde cae una parte cuando la tarea grande se mueve de plazo.
function caeEn(x, de, a, libre) {
  let f = a.f; const h = iso();
  if (a.g === 'sem') f = x.g === 'dia' && de.g === 'sem' ? masDias(a.f, numDia(x.f)) : a.f;
  if (a.g === 'mes') { const v = semanasDe(de.f.slice(0, 7)), n = semanasDe(a.f.slice(0, 7)), l = n[Math.min(Math.max(0, v.indexOf(lunes(x.f))), n.length - 1)]; f = x.g === 'dia' ? masDias(l, numDia(x.f)) : l; }
  if (libre) return f; const m = inicioP(x.g, h); return f < m ? m : f;
}
// todo = copia limpia para una repetición; sin él, solo pasa lo que faltó y lo de antes queda con su registro.
function copiaT(s, t, a, pa, todo) {
  const n = nuevaT(s, { ...t, ...a, pa, w: [...t.w], st: todo || t.st === 'ok' ? 'pend' : t.st, fin: '', por: 0, mot: '', sig: 0, rev: 0, re: 0, cr: iso(), vis: todo ? [] : [...t.vis], ...(todo ? { ant: 0, de: 0, nota: '' } : { ant: t.id, rep: '', ser: 0 }) });
  partesT(t, s).filter(z => z.id !== n.id && !z.sig && !z.re && (todo || z.st !== 'ok')).forEach(z => copiaT(s, z, { f: caeEn(z, t, n, todo) }, n.id, todo));
  if (!todo) { t.sig = n.id; s.tareas.forEach(z => { if (z.meta === t.id && z.st !== 'ok') z.meta = n.id; }); } return n;
}
const pasaT = (t, sem) => copiaT(S, t, sem && t.g === 'dia' ? { g: 'sem', f: sem } : { f: sem || sigue(t.g, t.f) }, t.pa);
// Las que se repiten aparecen cuando llega su día, semana o mes. Se copia la última, así que lo que se le cambie sigue en las próximas.
function repetirT(s) {
  for (const ser of new Set(s.tareas.filter(t => t.ser).map(t => t.ser))) for (let i = 0; i < 40; i++) {
    const t = s.tareas.filter(z => z.ser === ser).reduce((a, z) => z.f > a.f ? z : a); if (!t.rep) break;
    const m = masYm(t.f.slice(0, 7), 1), u = +finP('mes', m + '-01').slice(8), f = t.rep === 'dia' ? masDias(t.f, 1) : t.rep === 'sem' ? masDias(t.f, 7) : t.g === 'mes' ? m + '-01' : `${m}-${String(Math.min(t.rd || +t.f.slice(8), u)).padStart(2, '0')}`;
    if (f > iso()) break; copiaT(s, t, { f }, 0, 1);
  }
}
const quitaT = t => { partesT(t).forEach(quitaT); S.tareas.forEach(z => { if (z.sig === t.id) z.sig = 0; if (z.re === t.id) z.re = 0; if (z.meta === t.id) z.meta = 0; }); S.tareas = S.tareas.filter(z => z !== t); };
function completarTareas(s) {
  if (!s.tareas) {
    s.tareas = []; const hay = id => s.equipo.some(w => w.id === id && !w.x), pr = (id, n) => s.pro.some(p => p.id === id && p.n === n) ? id : 0, L = lunes(iso()), M = mesSem(L), sm = semanasDe(M), k = sm.indexOf(L), v = iso(-9);
    const T = (n, w, g, f, x = {}) => nuevaT(s, { n, w: w.filter(hay).length ? w.filter(hay) : [1], g, f, q: 1, cr: v, vis: [...w], ...x }), ok = (f, por) => ({ st: 'ok', fin: f > iso() ? iso() : f, por });
    // La tarea grande del mes, dividida por semanas.
    const a = T('Ordenar los sonidos del estudio', [2, 3], 'mes', M + '-01', { min: 1200 });
    ['Reunir los sonidos sueltos', 'Quitar los repetidos', 'Ponerles nombre y tono', 'Probar la carpeta en una canción', 'Guardar una copia'].slice(0, sm.length).forEach((n, i) => T(n, [i % 2 ? 3 : 2], 'sem', sm[i], { pa: a.id, min: i % 2 ? 180 : 240, ...(i < k - 1 || (i === k - 1 && k < 2) ? ok(masDias(sm[i], 3), i % 2 ? 3 : 2) : i === k ? { st: 'proc' } : {}) }));
    T('Tener listos los contratos del próximo mes', [5, 7], 'mes', M + '-01', { min: 360 });
    const lz = T('Dejar lista Luz de enero', [2, 5], 'mes', M + '-01', { p: pr(1, 'Luz de enero') }), c = T('Preparar la sesión de Marea', [2, 5], 'sem', L, { pri: 1, pa: lz.id, p: lz.p, min: 150, st: 'proc' });
    T('Mandar la pista de referencia', [2], 'dia', iso(), { pa: c.id, p: c.p, min: 30 }); T('Confirmar la hora con el artista', [5], 'dia', L, { pa: c.id, p: c.p, min: 15, ...ok(L, 5) }); T('Probar los micrófonos', [2], 'dia', masDias(L, 4) < iso() ? iso() : masDias(L, 4), { pa: c.id, p: c.p, min: 60 });
    T('Escribirles a los clientes por reactivar', [5], 'dia', iso(), { min: 60 }); T('Comprar cables para la cabina', [3], 'dia', iso(-1), { min: 60, mot: 'La tienda estaba cerrada.' });
    T('Pedir las fotos del lanzamiento', [7], 'sem', masDias(L, 7), { p: pr(2, 'Norte propio'), min: 60, vis: [] });
    const r = T('Copia de seguridad de los proyectos', [2], 'sem', masDias(L, -7), { min: 30, rep: 'sem', ...ok(masDias(L, -3), 2) }); r.ser = r.id;
    T('Revisar los pagos del mes', [5], 'sem', masDias(L, -7), { min: 90, ...ok(masDias(L, -4), 5) }); T('Actualizar la lista de precios', [5], 'sem', masDias(L, -7), { min: 120, mot: 'Faltaba algo de otra persona: los precios nuevos.' });
    T('Escuchar referencias para mi próxima canción', [1], 'sem', L, { min: 120 }); T('Llamar al técnico de la cabina', [1], 'dia', iso(), { min: 15, pri: 1 });
    T('Responder a los artistas del sello', [7], 'sem', masDias(L, -7), { min: 60, ...ok(masDias(L, -4), 7) }); if (hay(3)) T('Buscar sonidos de percusión', [3], 'sem', L, { q: 3, min: 60, meta: a.id });
    // Lo de hace más de una semana ya está revisado; lo demás espera la revisión.
    s.tareas.filter(t => t.st === 'ok' && t.fin < masDias(L, -7)).forEach((t, i) => { t.rev = { f: t.fin, q: 1 }; if (!i) s.equipo.find(w => w.id === t.w[0])?.est.push({ id: ++s.n, v: 4, t: 'Quedó bien ordenado.', f: t.fin, p: 0, c: 0, k: '', q: 1, ta: t.id, tn: t.n }); });
  }
  s.revd = s.revd ?? 4; repetirT(s); ponReunion(s);
}

/* Revisión de la semana: el dueño, o el jefe con su gente, califica lo terminado y, si hace falta, lo manda a repetir */
const seRevisa = t => t.st === 'ok' && !partesT(t).length && t.w.some(id => id !== 1);
const revisor = () => !!R().aprueba || !!miGente().length, revisaT = t => seRevisa(t) && (!!R().aprueba || deMiGente(t));
// Si el jefe revisó una tarea en la que también trabajó, al dueño le sigue faltando revisarla.
const faltaRev = t => !t.re && (!t.rev || (!!R().aprueba && t.rev.q !== U.yo && t.w.includes(t.rev.q))), porRevisarT = () => S.tareas.filter(t => revisaT(t) && faltaRev(t));
const marcaRev = t => { if (!t.rev || faltaRev(t)) t.rev = { f: iso(), q: U.yo }; };
// Lo pequeño se aprueba junto y sin estrellas: hasta una hora, o de un solo día si no se sabe cuánto toma. Lo urgente y lo que se repitió por correcciones va con estrellas.
const chicaT = t => t.imp ? t.imp < 0 : !t.pri && !t.nota && (t.min ? t.min <= 60 : t.g === 'dia');
const DIASR = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'], losDias = n => `los ${DIASR[n]}${n > 4 ? 's' : ''}`;
// El último día de revisión que ya llegó, contando hoy. Lo terminado hasta ese día es lo que se recuerda.
const corteRev = () => masDias(iso(), -((numDia(iso()) - S.revd + 7) % 7));
const estsT = t => t.w.map(W).filter(w => EQUIPO.includes(w) && puedeCal(w)).flatMap(w => w.est.filter(e => e.ta === t.id));
const miEst = t => estsT(t).find(e => e.q === U.yo);
const tocaEst = t => { const v = miEst(t)?.v || 0; return `<div class="tocaest" role="group" aria-label="Estrellas para ${esc(t.n)}">${[1, 2, 3, 4, 5].map(i => `<button type="button" class="${i <= v ? 'si' : ''}" data-a="tcal" data-x="${t.id}|${i}" aria-pressed="${i === v}" aria-label="${cuenta(i, 'estrella', 'estrellas')}">${svg(ESTRELLA)}</button>`).join('')}</div>`; };
const accRev = (t, d) => `${miEst(t) ? b('dlg', `notat|${t.id}|${d ? 1 : ''}`, miEst(t).t ? 'Cambiar nota' : 'Agregar nota', 'enl') : !faltaRev(t) ? '' : b('trev', t.id, 'Está bien, sin estrellas', 'enl')}${t.re ? '' : b('dlg', `rehacer|${t.id}`, 'Mandar a repetir', 'enl')}`;
function filaRev(t) {
  const e = miEst(t), n = t.re && Ta(t.re), o = estsT(t).find(z => z.q !== U.yo), ya = !faltaRev(t);
  return `<li class="rev1 ${ya ? 'lista1' : ''}"><button type="button" class="tarb" data-a="vert" data-x="${t.id}"><b>${esc(t.n)}</b><i>${esc(`${quienesT(t)}. ${situaT(t).split(', se mandó')[0]}`)}</i></button>${tocaEst(t)}${e?.t ? `<p class="suave">${esc(e.t)}</p>` : ''}${n ? `<p class="est c-espera">${svg(EST.espera[1])}A repetir: ${esc(quienesT(n))}, ${plazoT(n.g, n.f)}</p>` : t.rev && !e && !o ? `<p class="est c-ok">${svg(EST.ok[1])}Revisada${t.rev.q === U.yo ? '' : ` por ${esc(W(t.rev.q).n)}`}, sin estrellas</p>` : ''}${o ? `<p class="suave">${esc(W(o.q).n)} le puso ${cuenta(o.v, 'estrella', 'estrellas')}${o.t ? `: ${esc(o.t)}` : ''}</p>` : ''}<div class="enls">${accRev(t)}</div></li>`;
}
function tRevisar() {
  // Lo que se revisa hoy se queda en su sitio, para que la lista no salte mientras se califica.
  const h = iso(), hoy = t => t.rev?.f === h && t.rev.q === U.yo, l = S.tareas.filter(t => revisaT(t) && !chicaT(t) && (faltaRev(t) || hoy(t))).sort((a, z) => a.fin.localeCompare(z.fin) || a.id - z.id), falta1 = porRevisarT().length, ch = ordenT(porRevisarT().filter(chicaT)), sem = [...new Set(l.map(t => lunes(t.fin)))], ya = S.tareas.filter(t => revisaT(t) && !faltaRev(t) && (chicaT(t) || !hoy(t)) && t.fin >= iso(-60)).sort((a, z) => z.fin.localeCompare(a.fin));
  return `<div class="hojat"><div class="entp diarev"><span>Se revisa ${losDias(S.revd)}${corteRev() === h ? '. Es hoy' : ''}</span>${R().aprueba ? b('dlg', 'diarev', 'Cambiar día') : ''}</div><p class="suave">${falta1 ? `${cuenta(falta1, 'tarea espera', 'tareas esperan')} tu revisión.${l.some(faltaRev) ? ' Toca las estrellas para calificar. Quien la hizo no las ve.' : ''}` : 'Ya revisaste todo.'}</p>${ch.length ? `<section><div class="sub"><h2>Pequeñas</h2>${b('trevtodas', '', ch.length > 1 ? `Aprobar las ${ch.length} juntas` : 'Aprobar', 'btn ch lleno')}<p>Van sin estrellas. Si una merece calificación, toca Con estrellas.</p></div><ul class="tars1">${ch.map(t => `<li class="rev1"><button type="button" class="tarb" data-a="vert" data-x="${t.id}"><b>${esc(t.n)}</b><i>${esc(`${quienesT(t)}. ${situaT(t)}`)}</i></button><div class="enls">${b('timp', t.id, 'Con estrellas', 'enl')}${b('dlg', `rehacer|${t.id}`, 'Mandar a repetir', 'enl')}</div></li>`).join('')}</ul></section>` : ''}${sem.map(L => `<section><div class="sub"><h2>Terminadas ${plazoT('sem', L).replace(/^la semana del/, 'del')}</h2></div><ul class="tars1">${l.filter(t => lunes(t.fin) === L).map(filaRev).join('')}</ul></section>`).join('')}${ya.length ? `<details class="quit"><summary>Revisadas antes (${ya.length})</summary><ul class="tars1">${ya.map(filaRev).join('')}</ul></details>` : ''}</div>`;
}

/* Piezas */
const quienesT = t => { const l = t.w.map(id => id === U.yo ? 'Tú' : W(id).n.split(' ')[0]); return l.length > 3 ? `${l[0]}, ${l[1]} y ${l.length - 2} más` : juntar(l); };
const nombresT = t => R().ext ? '' : propiaT(t) && t.q === U.yo ? U.yo === 1 ? 'Solo para ti' : 'Tuya' : manda() || t.w.length > 1 || !t.w.includes(U.yo) ? quienesT(t) : '';
const situaT = t => { const e = estT(t); return e === 'ok' ? `Terminada${t.fin > finT(t) ? ' tarde' : ''}, ${t.fin === iso() ? 'hoy' : fecha(t.fin)}${t.re ? ', se mandó a repetir' : ''}` : e === 'tarde' ? t.sig && Ta(t.sig) ? `No completada, pasó a ${plazoT(Ta(t.sig).g, Ta(t.sig).f)}` : 'No completada' : ESTT[e][0]; };
// Lo que ya se revisó solo lo reabre quien lo revisó o el dueño, y lo que se mandó a repetir no se reabre.
const tocaT = t => marcaT(t) && !t.sig && !t.re && (!t.rev || !!R().aprueba || t.rev.q === U.yo);
const tickT = t => { const ps = vivasT(t).length, si = t.st === 'ok'; return `<button type="button" class="tick" role="checkbox" aria-checked="${si}" data-a="${ps ? 'vert' : 'tok'}" data-x="${t.id}" aria-label="${esc(ps ? `Ver lo que falta de ${t.n}` : `${si ? 'Quitar la marca de' : 'Marcar como terminada'} ${t.n}`)}" ${!ps && !tocaT(t) ? 'disabled' : ''}>${ps && !si ? `<span class="aro" style="--p:${pctT(t)}"></span>` : svg(si ? '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="m7.500 12.500 3 3L16.500 9" stroke="var(--panel)" stroke-width="2"/>' : '<circle cx="12" cy="12" r="10"/>')}</button>`; };
function filaT(t, sinPlazo, enDlg) {
  const e = estT(t), l = vivasT(t), p = proT(t), c = cliT(t), me = !enDlg && metaT(t), pa = !enDlg && t.pa && Ta(t.pa) && veT(Ta(t.pa)) ? Ta(t.pa) : 0;
  return `<li class="tar tinte ${claseT(t)}">${tickT(t)}<button type="button" class="tarb" data-a="vert" data-x="${t.id}"><b>${esc(t.n)}</b><i>${esc(mayus([nombresT(t), sinPlazo === 1 || sinPlazo === t.g ? '' : plazoT(t.g, t.f), durT(t.min), deCuantos(t)].filter(Boolean).join(', ') || ' '))}</i>${pa || me || p || c ? `<i>${esc(me ? `Para la meta ${me.n}` : pa ? `Parte de ${pa.n}` : p ? p.n : nom(c))}</i>` : ''}<span class="tars"><span class="niv">${NIVEL[nivelT(t)]}</span><span class="est ${e === 'tarde' || e === 'ok' ? `c-${e}` : 'c-pend'}">${svg(ESTT[e][1])}${esc(situaT(t))}</span>${t.pri && e !== 'ok' ? '<span class="etq urg">Urgente</span>' : ''}${t.nota && e !== 'ok' ? '<span class="etq">Para corregir</span>' : ''}${t.rep ? '<span class="etq">Se repite</span>' : ''}</span></button></li>`;
}
const listaT = (l, sinPlazo, d) => `<ul class="tars1">${ordenT(l).map(t => filaT(t, sinPlazo, d)).join('')}</ul>`;
const avanceT = l => { const h = hojasT(l), ok = h.filter(t => t.st === 'ok').length; return { n: h.length, ok, no: h.filter(t => estT(t) === 'tarde').length, min: suma(h, t => t.min), pct: h.length ? Math.round(100 * ok / h.length) : 0 }; };

/* Pantalla: dos formas de ver lo mismo. El calendario dice cuándo y el árbol dice de qué hace parte cada cosa. */
// Cuatro niveles, cada uno con su color: proyecto, meta (de un mes), tarea y paso.
const NIVEL = { pro: 'Proyecto', meta: 'Meta', tarea: 'Tarea', paso: 'Paso' };
function nivelT(t) { const p = t.pa && Ta(t.pa); return p ? nivelT(p) === 'meta' ? 'tarea' : 'paso' : t.g === 'mes' ? 'meta' : 'tarea'; }
const hijoT = t => nivelT(t) === 'meta' ? ['tarea', 'tareas'] : ['paso', 'pasos'];
const deCuantos = t => { const l = vivasT(t); return l.length ? `${l.filter(z => z.st === 'ok').length} de ${cuenta(l.length, ...hijoT(t))}` : ''; };
const leyT = ks => `<p class="leyt">${ks.map(k => `<span class="n-${k}"><i></i>${NIVEL[k] || 'Reunión'}</span>`).join('')}<span class="n-no"><i></i>No completada</span></p>`;
const pendT = l => cimas(l.filter(t => sinHacer(t) && vencida(t)));
const quienAgrega = () => manda() ? '' : 'mia';
function tareas() {
  if (U.tqui && !asignables().some(w => w.id === U.tqui)) U.tqui = 0;
  if (U.tv === 'Revisar' && revisor()) return cabeza() + `<div class="cab"><h1>Revisar tareas</h1>${b('tv', 'Calendario', 'Ver todas las tareas', 'btn hueco')}</div>${tRevisar()}`;
  const pr = porRevisarT().length, v = U.tv === 'Árbol' ? U.tv : 'Calendario', l = deFiltro(tareas0()), m = manda(), no = pendT(l), r = S.reuq;
  return cabeza() + `<div class="cab"><h1>Tareas</h1><div class="acciones cals">${m ? b('dlg', 'tarea', svg(I.mas) + 'Asignar tarea', 'btn lleno') : ''}${b('dlg', 'tarea|mia', svg(I.mas) + 'Para mí', m ? 'btn hueco' : 'btn lleno', 'aria-label="Nueva tarea para mí"')}</div></div>
  <div class="vistast">${seg('tabs', ['Calendario', 'Árbol'], v, 'tv', 'Cómo ver las tareas')}</div>
  <div class="pilas">${no.length ? b('tno', '', `${svg(EST.tarde[1])}${cuenta(no.length, 'no completada', 'no completadas')}`, 'pila n-no', `aria-expanded="${!!U.tno}"`) : ''}${pr ? b('tv', 'Revisar', `${svg(ESTRELLA)}${pr} por revisar`, 'pila n-meta') : ''}${R().crea ? b('dlg', 'equipo', `${svg(REUNION[1])}${r ? `Reunión de equipo: ${losDias(r.d)}, ${hora(r.a)}` : 'Poner reunión de equipo'}`, 'pila n-reu') : ''}</div>
  ${U.tno && no.length ? `<section class="nohechas"><p class="suave">Ábrelas para pasarlas a otra fecha o decir por qué no se hicieron.</p>${listaT(no)}</section>` : ''}
  ${m ? `<div class="estados" role="group" aria-label="De quién">${[[0, 'Todos'], ...asignables().map(w => [w.id, w.id === U.yo ? 'Mías' : esc(w.n.split(' ')[0])])].map(([id, n]) => `<button data-a="tqui" data-x="${id}" aria-pressed="${U.tqui === id}">${n}<span>${tareas0().filter(t => sinHacer(t) && !vivasT(t).length && (!id || t.w.includes(id))).length}</span></button>`).join('')}</div>` : ''}
  ${v === 'Árbol' ? tArbol(l) : tCalendario(l)}`;
}

/* Calendario */
const equipoDia = f => S.agenda.filter(e => e.eq && e.f === f && veEv(e));
const claseT = t => `n-${estT(t) === 'tarde' ? 'no' : nivelT(t)}${t.st === 'ok' ? ' hecho' : ''}`;
// Barra de algo que dura una semana o un mes. Se llena con el avance.
const barraT = t => `<button class="barrat ${claseT(t)}" data-a="vert" data-x="${t.id}" style="--p:${pctT(t)}%">${svg(ESTT[estT(t)][1])}<b>${esc(t.n)}</b><span>${esc(deCuantos(t) || nombresT(t))}</span></button>`;
const barrasT = (l, L) => { const o = ordenT(l), v = L && o.length > 4 ? o.slice(0, 3) : o; return `${v.map(barraT).join('')}${o.length > v.length ? b('tsem', L, `y ${o.length - v.length} más esta semana`, 'enl') : ''}`; };
function tCalendario(l) {
  const mes = U.tcv !== 'Semana', d = U.tdia || iso(), ym = d.slice(0, 7), L = lunes(d), metas = l.filter(t => t.g === 'mes' && t.f.slice(0, 7) === (mes ? ym : mesSem(L)));
  return `<div class="calbar"><div class="calnav">${b('tmover', -1, svg(I.izq), 'icono', 'aria-label="Anterior"')}<h2 aria-live="polite">${mes ? mayus(mesLargo(ym)) : L === lunes(iso()) ? 'Esta semana' : tramo(L)}</h2>${b('tmover', 1, svg(I.der), 'icono', 'aria-label="Siguiente"')}${b('thoy', '', 'Hoy')}</div>${seg('calv', ['Mes', 'Semana'], mes ? 'Mes' : 'Semana', 'tcv', 'Vista')}</div>
  ${metas.length ? `<div class="metas"><h3>Metas de ${mesLargo(mes ? ym : mesSem(L))}</h3>${barrasT(metas)}</div>` : ''}${mes ? mesT(l, d) : semanaT(l, L)}`;
}
function mesT(l, d) {
  const ym = d.slice(0, 7), sem = []; for (let L = lunes(ym + '-01'); L <= finP('mes', ym + '-01'); L = masDias(L, 7)) sem.push(L);
  return `<div class="mes mest"><div class="sem">${DSEM.map(x => `<span>${x}</span>`).join('')}</div>${sem.map(L => `<div class="filasem"><div class="cuad">${DSEM.map((_, i) => { const f = masDias(L, i), ds = ordenT(l.filter(t => t.g === 'dia' && t.f === f)), ev = equipoDia(f), k = [...ev.map(e => ['n-reu', 'Reunión de equipo']), ...ds.map(t => [claseT(t), t.n])];
    return `<button data-a="tdia" data-x="${f}" class="${f.slice(0, 7) !== ym ? 'fuera' : ''} ${f === iso() ? 'hoy' : ''}" aria-pressed="${f === d}" aria-label="${cuando(f)}, ${k.length ? cuenta(k.length, 'cosa', 'cosas') : 'nada'}"><b>${deF(f).getDate()}</b><span class="pts">${k.slice(0, 4).map(x => `<i class="${x[0]}"></i>`).join('')}</span><span class="txts">${k.slice(0, 3).map(x => `<i class="${x[0]}">${esc(x[1])}</i>`).join('')}${k.length > 3 ? `<small>${k.length - 3} más</small>` : ''}</span></button>`; }).join('')}</div>${barrasT(l.filter(t => t.g === 'sem' && t.f === L), L)}</div>`).join('')}${leyT(['meta', 'tarea', 'paso', 'reu'])}</div>
  <section class="deldia"><div class="sub"><h2>${mayus(cuando(d))}</h2>${d >= iso() ? b('dlg', `tarea|${quienAgrega()}|dia|${d}`, 'Agregar') : ''}</div>${delDiaT(l, d) || nada('No hay tareas este día. Las barras son de toda la semana.')}</section>`;
}
const delDiaT = (l, f) => { const ds = l.filter(t => t.g === 'dia' && t.f === f); return equipoDia(f).map(e => evento(e)).join('') + (ds.length ? listaT(ds, 1) : ''); };
function semanaT(l0, L) {
  const l = l0.filter(enSemana(L)), s = l.filter(t => t.g === 'sem');
  return `<div class="hojat"><section class="mest"><div class="sub"><h2>Toda la semana</h2>${masDias(L, 6) >= iso() ? b('dlg', `tarea|${quienAgrega()}|sem|${L}`, 'Agregar') : ''}</div>${s.length ? barrasT(s) : nada('Nada para toda la semana.')}</section>
  <div class="semana semt">${DSEM.map((n, i) => { const f = masDias(L, i), h = delDiaT(l, f); return `<section class="dia ${f === iso() ? 'hoy' : ''} ${f < iso() ? 'ido' : ''}"><h3><span>${n}</span><b>${deF(f).getDate()}</b></h3><div>${h}${f >= iso() ? b('dlg', `tarea|${quienAgrega()}|dia|${f}`, svg(I.mas) + '<span>Agregar</span>', 'masd', `aria-label="Agregar tarea para ${cuando(f)}"`) : h ? '' : '<p class="suave">Nada</p>'}</div></section>`; }).join('')}</div>${leyT(['tarea', 'paso', 'reu'])}${cierreT(l, L)}</div>`;
}
function cierreT(l, L) {
  const a = avanceT(l), ida = masDias(L, 6) < iso(), pasar = cimas(l.filter(t => sinHacer(t) && vencida(t) && marcaT(t))), gente = manda() && !U.tqui ? asignables().map(w => [w, avanceT(l.filter(t => t.w.includes(w.id)))]).filter(x => x[1].n) : [], mot = l.filter(t => t.mot && estT(t) === 'tarde');
  if (!a.n) return '';
  return `<section class="gen cierre"><div><h3>${ida ? 'Cierre de la semana' : 'Cómo va la semana'}</h3><b>${a.ok} de ${a.n}</b></div><span class="barrap c-ok"><i style="width:${a.pct}%"></i></span><p class="suave">${[a.no ? cuenta(a.no, 'no completada', 'no completadas') : ida ? 'Se hizo todo' : '', a.min ? `${durT(a.min)} estimadas` : ''].filter(Boolean).join(', ')}</p>
  ${gente.length ? `<ul class="cargas">${gente.map(([w, x]) => { const fs = abiertasDe(w).filter(z => z[2].st !== 'pend').length; return `<li><button data-a="tqui" data-x="${w.id}">${foto(w)}<span><b>${esc(w.id === U.yo ? 'Tú' : w.n)}</b><i>${[`${x.ok} de ${x.n}`, durT(x.min), !ida && fs && R().aprueba ? `y ${cuenta(fs, 'fase', 'fases')} en Proyectos` : ''].filter(Boolean).join(', ')}</i><span class="barrap c-ok"><i style="width:${x.pct}%"></i></span></span></button></li>`; }).join('')}</ul>` : ''}
  ${ida && mot.length ? `<div class="motivos"><b>Por qué no se hicieron</b>${mot.map(t => `<p class="suave">${esc(t.n)}: ${esc(t.mot)}</p>`).join('')}</div>` : ''}
  <div class="acciones">${pasar.length && ida ? b('tpasartodo', L, `Pasar ${pasar.length > 1 ? `las ${pasar.length}` : 'la que faltó'} a esta semana`, 'btn ch lleno') : ''}${U.tqui && U.tqui !== U.yo && !ida ? b('twa', L, 'Enviarle su semana por WhatsApp') : ''}</div></section>`;
}
/* Árbol: proyecto, meta, tarea y paso. Las líneas llevan el color de lo que está arriba. */
function tArbol(l) {
  const todas = tareas0(), arriba = t => { const p = Ta(t.pa || t.meta || 0); return p && todas.includes(p) ? p : null; }, en = new Set(), vivo = t => !t.sig && !t.re;
  // Al filtrar por persona se conserva de dónde cuelga cada tarea.
  l.filter(vivo).forEach(t => { for (let x = t; x && !en.has(x); x = arriba(x)) en.add(x); });
  const hijos = t => [...en].filter(z => arriba(z) === t), raices = [...en].filter(t => !arriba(t)), ver = raices.filter(t => U.tya || t.st !== 'ok'), g = new Map(); ver.forEach(t => { const k = proT(t) ? 'p' + t.p : cliT(t) ? 'c' + t.cl : ''; g.set(k, [...(g.get(k) || []), t]); });
  const abre = (k, si) => U.arb[k] ?? si, flecha = (k, a, n) => b('arb', `${k}|${a ? 0 : 1}`, svg(I.der), 'icono flecha', `aria-expanded="${a}" aria-label="${a ? 'Cerrar' : 'Abrir'} ${esc(n)}"`), mas = (x, t) => `<li class="nodo suelto">${b('dlg', x, svg(I.mas) + t, 'enl')}</li>`;
  const nodo = t => { const h = ordenArbol(hijos(t)), nv = nivelT(t), a = abre(t.id, nv === 'meta'), e = estT(t), ag = manda() && nv === 'meta' && divideT(t) && e !== 'ok' && e !== 'tarde', n = deCuantos(t);
    return `<li class="nodo n-${nv}"><div class="rama ${t.st === 'ok' ? 'hecho' : ''}">${tickT(t)}<button type="button" class="tarb" data-a="vert" data-x="${t.id}"><em>${t.meta && !t.pa ? 'Tarea propia' : NIVEL[nv]}${t.pri && e !== 'ok' ? ', urgente' : ''}</em><b>${esc(t.n)}</b><i>${esc(mayus([nombresT(t), plazoT(t.g, t.f), durT(t.min)].filter(Boolean).join(', ')))}</i>${e === 'tarde' ? `<i class="rojo">No completada</i>` : ''}${n ? `<span class="avn"><span class="barrap"><i style="width:${pctT(t)}%"></i></span>${n}</span>` : ''}</button>${h.length || ag ? flecha(t.id, a, t.n) : ''}</div>${a && (h.length || ag) ? `<ul>${h.map(nodo).join('')}${ag ? mas(`tarea||sem|${masSem(t)}|t${t.id}`, 'Agregar tarea') : ''}</ul>` : ''}</li>`; };
  const ya = raices.length - raices.filter(t => t.st !== 'ok').length;
  return `<div class="cabarb">${leyT(['pro', 'meta', 'tarea', 'paso'])}${b('arbtodo', '', Object.values(U.arb).some(x => x === 2) ? 'Cerrar pasos' : 'Abrir todo')}</div>${ver.length ? `<ul class="arbol">${[...g].sort((a, z) => !a[0] - !z[0]).map(([k, v]) => { const p = k[0] === 'p' && P(k.slice(1)), c = k[0] === 'c' && G(k.slice(1)), n = p ? p.n : c ? nom(c) : 'Del estudio', a = abre('g' + k, 1), av = Math.round(suma(v, pctT) / v.length);
    return `<li class="nodo n-pro"><div class="rama raiz"><span class="insig">${svg(MODULOS.find(m => m[0] === (c ? 'clientes' : 'proyectos'))[2])}</span><button type="button" class="tarb" data-a="${p ? 'abrir' : c ? 'ficha' : 'arb'}" data-x="${p ? p.id : c ? c.id : `g|${a ? 0 : 1}`}"><em>${p ? 'Proyecto' : c ? 'Cliente' : 'Sin proyecto'}</em><b>${esc(n)}</b><span class="avn"><span class="barrap"><i style="width:${av}%"></i></span>${av} %</span></button>${flecha('g' + k, a, n)}</div>${a ? `<ul>${ordenArbol(v).map(nodo).join('')}${manda() ? mas(`tarea||mes|${iso().slice(0, 7)}-01|${k}`, 'Agregar meta') : ''}</ul>` : ''}</li>`; }).join('')}</ul>` : nada('Todavía no hay tareas abiertas.')}${ya ? `<p class="tambien">${b('tya', '', U.tya ? 'Ocultar las terminadas' : `Ver las terminadas (${ya})`, 'enl')}</p>` : ''}`;
}
const ordenArbol = l => [...l].sort((a, z) => (a.g !== 'mes') - (z.g !== 'mes') || a.f.localeCompare(z.f) || a.id - z.id);
// Una tarea nueva de la meta cae en esta semana, o en la primera de su mes si todavía no empieza.
const masSem = t => { const L = lunes(iso()), l = semanasDe(t.f.slice(0, 7)); return l.includes(L) || !l.length || l[0] < L ? L : l[0]; };

/* Reunión de equipo: S.reuq dice qué día y a qué hora. Cada semana es una reunión normal del Calendario (eq = 1), así se puede mover o cancelar sola. */
function ponReunion(s) {
  const r = s.reuq; if (!r) return; const h = iso(), eq = () => s.agenda.filter(e => e.eq);
  if (r.todos) { const w = s.equipo.filter(x => !x.x && x.lado !== 'artista').map(x => x.id); if (w.join() !== r.w.join()) { eq().filter(e => e.f >= h && e.w.join() === r.w.join()).forEach(e => { e.w = [...w]; }); r.w = w; } }
  for (let i = 0; i < 9; i++) {
    const L = masDias(lunes(h), 7 * i), f = masDias(L, r.d); if (L <= r.hasta) continue; r.hasta = L;
    if (f < h || (f === h && r.z <= ahora()) || eq().some(e => lunes(e.f) === L)) continue;
    s.agenda.push({ id: ++s.n, tipo: 'sesion', reu: 1, eq: 1, gs: [], p: 0, c: 0, k: '', t: r.t, f, a: r.a, z: r.z, lug: r.lug, w: [...r.w], conf: 1 });
  }
}
const sinReunion = () => { S.agenda = S.agenda.filter(e => !e.eq || pasada(e)); };
// Dentro de un proyecto y en Inicio.
const tareasDe = p => { const l = cimas(tareas0().filter(t => t.p === p.id && !t.sig)); return l.length || manda() ? `<section><div class="sub"><h2>Tareas</h2>${manda() ? b('dlg', `tarea||sem|${lunes(iso())}|p${p.id}`, 'Agregar tarea') : ''}<p>Lo que no es una fase de la canción.</p></div>${l.length ? listaT(l) : nada('No hay tareas de este proyecto.')}</section>` : ''; };
const misDeHoy = () => S.tareas.filter(t => t.w.includes(U.yo) && sinHacer(t) && !vivasT(t).length && (vencida(t) || (t.g === 'dia' && t.f === iso())));
const tarInicio = () => { const l = misDeHoy(); return `<section class="atender"><h2>Tus tareas de hoy</h2>${l.length ? listaT(l) : nada('No tienes tareas para hoy.')}</section>`; };
const txtTareas = () => { const l = misDeHoy(), no = l.filter(vencida).length, s = l.length - no; return juntar([s && `${s} para hoy`, no && cuenta(no, 'no completada', 'no completadas')].filter(Boolean)) || 'Nada para hoy'; };
// En el calendario solo salen las propias que tienen día.
const tareasDia = f => S.tareas.filter(t => t.g === 'dia' && t.f === f && !t.sig && t.w.includes(U.yo)).map(t => ({ tipo: 'tarea', a: -1, z: -1, f, t: t.n, s: situaT(t), id: t.id }));
function avisosTar(pon) {
  const viejas = porRevisarT().filter(t => t.fin <= corteRev()).length, dr = corteRev() === iso();
  if (viejas) pon('aprobar', 1, dr ? 'Hoy toca revisar las tareas' : `Falta la revisión del ${DIASR[S.revd]}`, `${cuenta(viejas, 'terminada', 'terminadas')} sin revisar`, 'tr', '', LISTA_T);
  const h = iso(), l = tareas0(), tarde = t => sinHacer(t) && vencida(t), n1 = id => W(id).n.split(' ')[0];
  for (const t of l) {
    const x = 't' + t.id, mia = t.w.includes(U.yo), cuida = !mia && (editaT(t) || deMiGente(t)), s = mayus(plazoT(t.g, t.f)), pa = t.pa && Ta(t.pa);
    if (tarde(t) && !(pa && tarde(pa))) { if (mia) pon('tarde', 1, `No completaste ${t.n}`, s, x, '', LISTA_T); else if (cuida && reciente(finT(t))) pon('tarde', 1, `Quedó sin completar: ${t.n}`, `${quienesT(t)}, ${s.toLowerCase()}`, x, '', LISTA_T); }
    else if (mia && sinHacer(t) && t.q !== U.yo && !t.vis.includes(U.yo)) pon(t.nota ? 'espera' : 'proc', 1, `${t.nota ? 'Hay que repetir' : 'Nueva tarea'}: ${t.n}`, t.nota || s, x, '', LISTA_T);
    else if (mia && sinHacer(t) && t.g === 'dia' && t.f === h) pon('proc', 1, `Para hoy: ${t.n}`, durT(t.min) || 'Tarea de hoy', x, '', LISTA_T);
    if (cuida && t.st === 'ok' && !t.pa && !t.rep && t.por !== U.yo && t.fin >= iso(-7)) pon('ok', 0, `${n1(t.por)} terminó ${t.n}`, t.fin === h ? 'Hoy' : hace(t.fin), x, '', LISTA_T);
    if (cuida && t.sig && reciente(finT(t)) && !(pa && pa.sig) && Ta(t.sig)) pon('espera', 0, `Se pasó de fecha: ${t.n}`, `Ahora es para ${plazoT(Ta(t.sig).g, Ta(t.sig).f)}`, 't' + t.sig, '', LISTA_T);
  }
}

/* Ventana de una tarea */
let tarAb = 0;
function verTar(id) {
  const t = Ta(id); if (!t || !veT(t)) return; tarAb = t.id;
  if (!t.vis.includes(U.yo)) { t.vis.push(U.yo); guardar(); pintarCampana(); }
  const e = estT(t), ps = partesT(t), l = vivasT(t), p = proT(t), c = cliT(t), pa = t.pa && Ta(t.pa) && veT(Ta(t.pa)) ? Ta(t.pa) : 0, an = t.ant && Ta(t.ant), ay = S.tareas.filter(z => z.meta === t.id && !z.sig && !z.re && veT(z)), m = marcaT(t), g = sigue(t.g, t.f), ext = R().ext, bt = [];
  if (tocaT(t) && !l.length) bt.push(t.st === 'ok' ? b('tok', t.id, 'Quitar la marca de terminada', 'btn hueco') : b('tok', t.id, 'Marcar como terminada', 'btn lleno'));
  if (m && !t.sig && !l.length && t.st === 'pend' && !vencida(t)) bt.push(b('tcurso', t.id, 'Empezar', 'btn hueco'));
  if (m && t.st !== 'ok' && !t.sig) { bt.push(b('tpasar', t.id, `Pasar a ${plazoT(t.g, g)}`, vencida(t) && l.length ? 'btn lleno' : 'btn hueco')); if (vencida(t)) bt.push(b('dlg', `motivot|${t.id}`, t.mot ? 'Cambiar el motivo' : 'Decir por qué no se hizo', 'btn hueco')); }
  if (t.re && Ta(t.re) && veT(Ta(t.re))) bt.push(b('vert', t.re, 'Ver la que se repite', 'btn hueco'));
  if (t.sig && Ta(t.sig)) bt.push(b('vert', t.sig, 'Ver a dónde pasó', 'btn hueco'));
  if (divideT(t) && t.st !== 'ok') bt.push(b('dlg', `dividir|${t.id}`, !R().aprueba && manda() ? 'Repartir entre tu gente' : `${ps.length ? 'Agregar' : 'Dividir en'} ${hijoT(t)[1]}`, 'btn hueco'));
  if (U.yo !== 1 && metasDe().includes(t)) bt.push(b('dlg', `tarea|mia|||t|${t.id}`, 'Agregar una tarea mía para esta meta', 'btn hueco'));
  if (editaT(t)) bt.push(b('dlg', `editart|${t.id}`, 'Editar', 'btn hueco'), b('quitart', t.id, 'Eliminar', 'btn hueco'));
  ventana(t.n, `<p class="camino n-${nivelT(t)}"><i></i>${NIVEL[nivelT(t)]}</p><p class="est c-${e}">${svg(ESTT[e][1])}${esc(situaT(t))}</p>${pa ? `<p>${b('vert', pa.id, svg(I.izq) + `${NIVEL[nivelT(pa)]}: ${esc(pa.n)}`, 'enl pers')}</p>` : ''}${t.nota ? `<p class="ojo" style="margin-top:.8rem"><b>Qué hay que corregir</b><br>${esc(t.nota)}</p>` : ''}${t.d ? `<p class="detat">${esc(t.d)}</p>` : ''}
  ${ps.length ? `<h3>${deCuantos(t)}</h3><span class="barrap c-ok"><i style="width:${pctT(t)}%"></i></span>${listaT(ps, 0, 1)}<p class="nota">Se termina sola cuando estén ${nivelT(t) === 'meta' ? 'todas sus tareas' : 'todos sus pasos'}.</p>` : ''}
  ${ay.length ? `<h3>Tareas propias para esta meta</h3>${listaT(ay, 0, 1)}<p class="nota">Ayudan, pero no la terminan solas.</p>` : ''}
  ${revisaT(t) ? `<h3>Tu calificación</h3>${tocaEst(t)}${miEst(t)?.t ? `<p class="suave">${esc(miEst(t).t)}</p>` : ''}<div class="enls">${accRev(t, 1)}</div>` : estsT(t).length ? `<h3>Calificación</h3>${estre(estsT(t)[0].v)}` : ''}
  <dl>${datoS('Meta', metaT(t) && esc(metaT(t).n))}${datoS('Para', mayus(plazoT(t.g, t.f)) + (t.g === 'dia' ? '' : `, hasta el ${corto(finT(t))}`))}${datoS('Tiempo estimado', durT(t.min))}${ext ? '' : datoS(t.w.length > 1 ? 'La hacen' : 'La hace', esc(quienesT(t)))}${propiaT(t) || ext ? '' : datoS('La asignó', t.q === U.yo ? 'Tú' : esc(W(t.q).n))}${datoS('Prioridad', t.pri ? 'Urgente' : '')}${datoS('Proyecto', p && esc(p.n))}${datoS('Cliente', c && esc(nom(c)))}${datoS('Se repite', { dia: 'Cada día', sem: 'Cada semana', mes: 'Cada mes' }[t.rep])}${t.st === 'ok' && t.w.length > 1 && !ext ? datoS('La marcó', t.por === U.yo ? 'Tú' : esc(W(t.por).n)) : ''}${datoS('Por qué no se hizo', esc(t.mot))}</dl>
  ${an ? `<p class="nota">Viene de ${plazoT(an.g, an.f)}${an.mot ? `. ${esc(an.mot)}` : ', donde quedó como no completada.'}</p>` : ''}${propiaT(t) && t.q === U.yo ? `<p class="nota">${U.yo === 1 ? 'Solo la ves tú.' : 'Es tuya. También la ve el dueño.'}</p>` : ''}<div class="acciones col">${bt.join('')}${p ? b('aviso', `${p.id}/Avance`, 'Abrir el proyecto', 'btn hueco') : ''}</div>`);
}

/* Formularios */
const cDur = v => ops('dur', '¿Cuánto tiempo toma?', [...new Map([[0, 'No sé'], [30, '30 min'], [60, '1 h'], [120, '2 h'], [240, '4 h'], [480, 'Un día'], ...(v ? [[v, { 480: 'Un día' }[v] || durT(v)]] : [])])].sort((a, z) => a[0] - z[0]), v || 0);
const REPT = { dia: [['', 'No'], ['dia', 'Cada día'], ['sem', 'Cada semana'], ['mes', 'Cada mes']], sem: [['', 'No'], ['sem', 'Cada semana']], mes: [['', 'No'], ['mes', 'Cada mes']] };
function formTarea(t, mia, g0, f0, v0, m0) {
  if (v0 === 't') v0 = '';
  const pers = [...new Set([...asignables().map(w => w.id), ...(t ? t.w : [])])], solo = mia || pers.length < 2, g1 = t ? t.g : g0 || 'dia', f1 = t ? t.f : f0 || iso(), L = lunes(iso()), M = iso().slice(0, 7), w1 = t ? t.w : U.tqui && pers.includes(U.tqui) ? [U.tqui] : [];
  const sems = [...new Set([...Array.from({ length: 9 }, (_, i) => masDias(L, 7 * i)), ...(g1 === 'sem' ? [f1] : [])])].sort(), meses = [...new Set([...Array.from({ length: 7 }, (_, i) => masYm(M, i) + '-01'), ...(g1 === 'mes' ? [f1] : [])])].sort(), v1 = t ? !solo && t.pa && Ta(t.pa) ? 't' + t.pa : t.p ? 'p' + t.p : t.cl ? 'c' + t.cl : '' : v0 || '';
  const ars = solo ? [] : S.areas.filter(a => R().aprueba || a.jefe === U.yo).filter(a => a.w.some(x => pers.includes(x))), opt = (k, n) => `<option value="${k}" ${k === v1 ? 'selected' : ''}>${esc(n)}</option>`, pro = visibles().filter(p => !entregadoP(p) || 'p' + p.id === v1);
  // Dentro de qué puede ir: una meta o tarea abierta, nunca ella misma ni algo que cuelga de ella.
  const abajo = (z, x) => z.id === x.id || (!!z.pa && !!Ta(z.pa) && abajo(Ta(z.pa), x)), padres = solo ? [] : ordenArbol(tareas0().filter(z => 't' + z.id === v1 || (z.g !== 'dia' && z.st !== 'ok' && !vencida(z) && !propiaT(z) && divideT(z) && hondo(z) < 2 && !(t && abajo(z, t)))));
  const dentro = `<select class="campo" name="v" id="f-v"><option value="">${solo ? 'Ninguno' : 'Suelta, del estudio'}</option>${['meta', 'tarea', 'paso'].map(k => [k, padres.filter(z => nivelT(z) === k)]).filter(x => x[1].length).map(([k, l]) => `<optgroup label="${NIVEL[k]}s">${l.map(z => opt('t' + z.id, z.n)).join('')}</optgroup>`).join('')}${pro.length ? `<optgroup label="Proyectos">${pro.map(p => opt('p' + p.id, `${p.n}, ${artista(p)}`)).join('')}</optgroup>` : ''}${R().contactos ? `<optgroup label="Clientes">${S.gente.filter(g => g.cli || g.pro).map(g => opt('c' + g.id, nom(g))).join('')}</optgroup>` : ''}</select>`;
  const mets = solo ? metasDe(t) : [], me1 = t ? t.meta : +m0 || 0;
  return { t: t ? 'Editar tarea' : solo ? 'Tarea para mí' : 'Asignar tarea', s: !t && solo ? U.yo === 1 ? 'Solo la ves tú.' : 'También la ve el dueño.' : '', ok: t ? 'Guardar' : solo ? 'Agregar' : 'Asignar',
    h: campo('n', '¿Qué hay que hacer?', `required value="${esc(t?.n || '')}"`) + (mets.length ? elige('meta', '¿Para qué meta es? (opcional)', [['', 'Ninguna'], ...mets.map(z => [z.id, z.n])], me1 || '') : '') + (solo ? '' : `<label>¿Dentro de qué va?${dentro}</label>`) + (solo ? '' : `<fieldset><legend>¿Quién la hace?</legend>${ars.length ? `<div class="acciones grupos">${ars.map(a => b('tarea1', a.id, `Todos en ${esc(a.n)}`, 'btn ch hueco')).join('')}</div>` : ''}${casillas('w', pers.map(id => [id, id === U.yo ? 'Yo' : W(id).n, esc(id === U.yo ? '' : nomRol(W(id)))]), w1)}</fieldset><div id="z-modo">${t ? '' : ops('modo', 'Son varios. ¿Cómo la hacen?', [['', 'Entre todos'], ['1', 'Cada quien la suya']], '')}</div>`) +
      ops('g', '¿Para cuándo?', [['dia', 'Un día'], ['sem', 'Una semana'], ['mes', 'Un mes (meta)']], g1) + `<div id="z-dia">${campo('fd', 'Día', `type="date" value="${g1 === 'dia' ? f1 : iso()}"`)}</div><div id="z-sem">${elige('fs', 'Semana', sems.map(f => [f, `${f === L ? 'Esta, d' : f === masDias(L, 7) ? 'La próxima, d' : 'D'}el ${tramo(f)}`]), g1 === 'sem' ? f1 : L)}</div><div id="z-mes">${elige('fm', 'Mes', meses.map(f => [f, mayus(mesLargo(f.slice(0, 7)))]), g1 === 'mes' ? f1 : M + '-01')}</div>` +
      cDur(t?.min) + ops('pri', 'Prioridad', [[0, 'Normal'], [1, 'Urgente']], t?.pri || 0) + (t ? '' : '<div id="z-div"><label class="w"><input type="checkbox" name="div" id="f-div"><span id="l-div"></span></label></div>') +
      `<details ${t && (t.d || t.rep || (solo && v1)) || (solo && v0) ? 'open' : ''}><summary>${solo ? 'Proyecto, repetición' : 'Repetición, revisión'} y detalles</summary><label>¿De qué proyecto o cliente es?<select class="campo" name="v" id="f-v"><option value="">Ninguno</option>${pro.length ? `<optgroup label="Proyectos">${pro.map(p => opt('p' + p.id, `${p.n}, ${artista(p)}`)).join('')}</optgroup>` : ''}${R().contactos ? `<optgroup label="Clientes">${S.gente.filter(g => g.cli || g.pro).map(g => opt('c' + g.id, nom(g))).join('')}</optgroup>` : ''}</select></label>${t?.pa ? '' : `<div id="z-rep"></div><p class="nota" id="n-rept"></p>`}${solo ? '' : ops('imp', '¿Cómo se revisa al terminar?', [['0', 'Según su tamaño'], ['1', 'Con estrellas'], ['-1', 'Es pequeña']], String(t?.imp || 0))}<label>Detalles<textarea class="campo" name="d" id="f-d" rows="3">${esc(t?.d || '')}</textarea></label></details>`,
    sync(f) {
      const E = f.elements, g = E.g.value, n = $$('[name=w]:checked', f).length; ['dia', 'sem', 'mes'].forEach(k => { $('#z-' + k).hidden = k !== g; });
      if ($('#z-modo')) $('#z-modo').hidden = !!t || n < 2;
      if ($('#z-div')) { const no = g === 'dia' || (n > 1 && E.modo?.value); $('#z-div').hidden = no; if (no) E.div.checked = false; $('#l-div').textContent = g === 'mes' ? 'Dividirla ahora por semanas' : 'Dividirla ahora por días'; }
      const z = $('#z-rep'); if (z && z.dataset.g !== g) { z.innerHTML = ops('rep', '¿Se repite?', REPT[g], z.dataset.g ? '' : t?.rep || ''); z.dataset.g = g; }
      if (z) z.hidden = E.v.value[0] === 't';
      if (z) $('#n-rept').textContent = E.rep?.value && !z.hidden ? 'La siguiente aparece sola cuando llegue su fecha.' : '';
    },
    go(d) {
      const n = d.get('n').trim(), w = solo ? t ? t.w : [U.yo] : d.getAll('w').map(Number), g = d.get('g'), f = inicioP(g, { dia: d.get('fd'), sem: d.get('fs'), mes: d.get('fm') }[g] || ''), v = d.get('v') || '', rep = v[0] === 't' ? '' : d.get('rep') || '', pd = v[0] === 't' && Ta(v.slice(1));
      if (!n) throw 'Escribe qué hay que hacer.'; if (!w.length) throw 'Elige quién la hace.'; if (!f) throw 'Elige el día.'; if (finP(g, f) < iso() && !(t && t.f === f && t.g === g)) throw 'Esa fecha ya pasó.';
      const x = { n, w, g, f, min: +d.get('dur'), pri: +d.get('pri'), p: v[0] === 'p' ? +v.slice(1) : 0, cl: v[0] === 'c' ? +v.slice(1) : 0, d: d.get('d').trim(), rep, rd: rep === 'mes' && g === 'dia' ? +f.slice(8) : 0, ...(solo ? {} : { imp: +d.get('imp') || 0 }), ...(mets.length ? { meta: +d.get('meta') || 0 } : {}) }, mt = x.meta && Ta(x.meta);
      if (pd) { x.p = pd.p; x.cl = pd.cl; } if (!solo && !(t && t.pa && Ta(t.pa) && !veT(Ta(t.pa)))) x.pa = pd ? pd.id : 0;
      if (mt && !v) { x.p = mt.p; x.cl = mt.cl; }
      if (t) { const y = Ta(t.id), pv = y.pa; if (t.p && !v && !proT(t)) x.p = t.p; if (t.cl && !v && !cliT(t)) x.cl = t.cl; Object.assign(y, x, { ser: rep ? y.ser || y.id : y.ser }); y.vis = y.vis.filter(i => w.includes(i)); [pv, y.pa].filter(Boolean).forEach(i => alDia(Ta(i))); return 'Tarea guardada'; }
      const l = (w.length > 1 && d.get('modo') ? w.map(i => [i]) : [w]).map(i => { const y = nuevaT(S, { ...x, w: i, q: U.yo, vis: [U.yo] }); if (rep) y.ser = y.id; return y; }); if (pd) { alDia(pd); U.arb[pd.id] = 1; }
      if (d.get('div')) setTimeout(() => abrirDlg(`dividir|${l[0].id}`));
      if (U.vista === 'tareas') U.tdia = g === 'dia' ? f : f > iso() ? f : U.tdia; return solo ? 'Tarea agregada' : l.length > 1 ? `Una tarea para cada quien: ${l.length}` : `Asignada a ${quienesT(l[0]).replace(/^Tú/, 'ti')}`;
    } };
}
Object.assign(DLG, {
  tarea: (mia, g, f, v, m) => formTarea(null, mia === 'mia', g, f, v, m), editart: id => formTarea(Ta(id)),
  dividir: id => {
    const t = Ta(id), h = iso(), todos = t.g === 'mes' ? semanasDe(t.f.slice(0, 7)) : t.g === 'sem' ? DSEM.map((_, i) => masDias(t.f, i)) : [t.f], q = todos.filter(f => finP(t.g === 'mes' ? 'sem' : 'dia', f) >= h), l = q.length ? q : todos.slice(-1), g = t.g === 'mes' ? 'sem' : 'dia', pers = [...new Set([...t.w, ...asignables().map(w => w.id)])];
    return { t: `Dividir en ${hijoT(t)[1]}`, s: `${t.n}. Escribe ${nivelT(t) === 'meta' ? 'una tarea' : 'un paso'} por línea. Deja vacío lo que no uses.`, ok: 'Guardar', h: l.map((f, i) => `<label>${t.g === 'dia' ? 'Pasos' : g === 'sem' ? f === lunes(h) ? 'Esta semana' : `Semana del ${tramo(f)}` : mayus(cuando(f))}<textarea class="campo" name="l${i}" id="f-l${i}" rows="${t.g === 'dia' ? 4 : 2}"></textarea></label>`).join('') +
        (pers.length > 1 && !R().ext ? elige('w', '¿Quién las hace?', [...(t.w.length > 1 ? [['', 'Los mismos']] : []), ...pers.map(i => [i, i === U.yo ? 'Yo' : W(i).n])], t.w.length > 1 ? '' : t.w[0]) + '<p class="nota">Después puedes cambiar cada una por separado.</p>' : '') + ops('dur', '¿Cuánto toma cada una?', [[0, 'No sé'], [30, '30 min'], [60, '1 h'], [120, '2 h'], [240, '4 h']], 0),
      go(d) { const t = Ta(id), w = +d.get('w') ? [+d.get('w')] : [...t.w]; let n = 0; l.forEach((f, i) => d.get('l' + i).split('\n').map(x => x.trim()).filter(Boolean).forEach(x => { n++; nuevaT(S, { n: x, w: [...w], q: U.yo, g, f, pa: t.id, p: t.p, cl: t.cl, min: +d.get('dur'), vis: [U.yo] }); })); if (!n) throw 'Escribe al menos una línea.'; alDia(t); setTimeout(() => verTar(id)); return `Se agregó: ${cuenta(n, ...hijoT(t))}`; } };
  },
  notat: (id, d) => { const t = Ta(id); return { t: 'Nota de la calificación', s: `${t.n}. Quien la hizo no la ve.`, ok: 'Guardar', h: `<label>Nota<textarea class="campo" name="t" id="f-t" rows="3" placeholder="Calidad, puntualidad, trato">${esc(miEst(t)?.t || '')}</textarea></label>`, go(x) { estsT(Ta(id)).filter(e => e.q === U.yo).forEach(e => { e.t = x.get('t').trim(); }); if (d) setTimeout(() => verTar(id)); return 'Nota guardada'; } }; },
  equipo: () => { const r = S.reuq, l = activos().filter(w => w.lado !== 'artista'), DU = [...new Set([30, 60, 90, 120, ...(r ? [r.z - r.a] : [])])].sort((a, z) => a - z); return { t: 'Reunión de equipo', s: 'Se agenda sola cada semana en el Calendario. Si una semana no se puede, mueve o cancela solo esa.', ok: 'Guardar',
    h: ops('n', '¿Qué día es la reunión?', DIASR.map((x, i) => [String(i), mayus(x)]), String(r ? r.d : S.revd)) + campo('a', '¿A qué hora?', `type="time" step="900" required value="${aReloj(r ? r.a : 540)}"`) + ops('dur', '¿Cuánto dura?', DU.map(m => [m, durT(m)]), r ? r.z - r.a : 60) + ops('lug', '¿Dónde?', LUGREU, r ? r.lug : 'Estudio') + ops('todos', '¿Quiénes van?', [['1', 'Todo el equipo'], ['', 'Elegir']], !r || r.todos ? '1' : '') + `<div id="z-eq">${casillas('w', l.map(w => [w.id, w.n, esc(nomRol(w))]), r ? r.w : l.map(w => w.id))}</div>` + elige('rev', '¿Qué día se revisan las tareas?', DIASR.map((x, i) => [i, mayus(x)]), S.revd) + '<p class="nota">Puede ser el mismo día de la reunión u otro.</p>' + (r ? `<p style="margin-top:.5rem">${b('quitareq', '', 'Quitar la reunión semanal', 'enl')}</p>` : ''),
    sync(f) { $('#z-eq').hidden = !!f.elements.todos.value; },
    go(d) { const a = aMin(d.get('a')), z = a + +d.get('dur'), todos = !!d.get('todos'), w = todos ? l.map(w => w.id) : d.getAll('w').map(Number); if (!(a >= 0)) throw 'Escribe la hora.'; if (z > 1440) throw 'Pasa de la medianoche.'; if (w.length < 2) throw 'Marca al menos dos personas.'; S.revd = +d.get('rev'); sinReunion(); S.reuq = { d: +d.get('n'), a, z, lug: d.get('lug'), t: 'Metas y pendientes de la semana', todos, w, hasta: '' }; ponReunion(S); const e = S.agenda.filter(e => e.eq && !pasada(e)).sort((x, y) => x.f.localeCompare(y.f))[0]; return `Reunión de equipo ${losDias(S.reuq.d)}, ${hora(a)}, desde ${cuando(e.f).replace(/^(?=\S+ \d)/, "el ")}`; } }; },
  diarev: () => ({ t: 'Día de revisión', s: 'Ese día la campana te recuerda lo que falta por revisar, a ti y a los jefes de área.', ok: 'Guardar', h: ops('n', '¿Qué día?', DIASR.map((x, i) => [String(i), mayus(x)]), String(S.revd)), go(d) { S.revd = +d.get('n'); return `Ahora se revisa ${losDias(S.revd)}`; } }),
  rehacer: id => {
    const t = Ta(id), L = lunes(iso()), pers = [...new Set([...t.w.filter(i => !W(i).x), ...asignables().map(w => w.id)])], varios = t.w.length > 1 && t.w.every(i => !W(i).x);
    return { t: 'Mandar a repetir', s: t.n, ok: 'Mandar a repetir', h: '<label>¿Qué hay que corregir?<textarea class="campo" name="t" id="f-t" rows="3" required></textarea></label>' + elige('w', '¿Quién la repite?', [...(varios ? [['', 'Los mismos']] : []), ...pers.map(i => [i, i === U.yo ? 'Yo' : `${W(i).n}${!varios && t.w.includes(i) ? ', quien la hizo' : ''}`])], varios ? '' : pers[0]) +
        ops('g', '¿Para cuándo?', [['0', 'Esta semana'], ['7', 'La próxima semana'], ['dia', 'Un día']], '7') + `<div id="z-dia">${campo('f', 'Día', `type="date" min="${iso()}" value="${iso(1)}"`)}</div><p class="nota">La de antes queda en el registro como terminada y mandada a repetir.</p>`,
      sync(f) { $('#z-dia').hidden = f.elements.g.value !== 'dia'; },
      go(d) {
        const t = Ta(id), k = d.get('g'), g = k === 'dia' ? 'dia' : 'sem', f = g === 'dia' ? d.get('f') : masDias(L, +k), pa = t.pa && Ta(t.pa); if (!f) throw 'Elige el día.'; if (finP(g, f) < iso()) throw 'Esa fecha ya pasó.';
        // Sigue siendo parte de la tarea grande solo si todavía cabe en su plazo.
        const dentro = pa && !pa.sig && finT(pa) >= finP(g, f), n = nuevaT(S, { n: t.n, d: t.d, w: +d.get('w') ? [+d.get('w')] : [...t.w], q: U.yo, g, f, p: t.p, cl: t.cl, pri: t.pri, min: t.min, pa: dentro ? pa.id : 0, de: t.id, nota: d.get('t').trim(), vis: [U.yo] });
        t.re = n.id; marcaRev(t); alDia(pa || null); return `${quienesT(n).replace(/^Tú/, 'A ti')}: a repetir ${plazoT(g, f)}`;
      } };
  },
  motivot: id => { const t = Ta(id), g = sigue(t.g, t.f); return { t: '¿Por qué no se hizo?', s: t.n, ok: 'Guardar', h: ops('o', 'Lo más común', MOTIVOS, MOTIVOS[0]) + campo('t', 'Detalle (opcional)') + `<label class="w" style="margin-top:.8rem"><input type="checkbox" name="pasar" id="f-pasar" checked><span>Pasarla a ${plazoT(t.g, g)}</span></label>`,
    go(d) { const y = Ta(id), o = d.get('o'), x = d.get('t').trim(); if (o === 'Otra cosa' && !x) throw 'Escribe qué pasó.'; y.mot = o === 'Otra cosa' ? x : x ? `${o}: ${x}` : o; if (!d.get('pasar')) return 'Motivo guardado'; pasaT(y); return `Pasó a ${plazoT(y.g, g)}, con el motivo guardado`; } }; },
});
// Si la ventana de la tarea está abierta, se vuelve a dibujar con el cambio.
const cambioT = fn => { const en = $('#dlg').open && !D && tarAb, f = document.activeElement?.dataset, y = $('#dlg').scrollTop; cambio(fn); if (en && Ta(en)) { verTar(en); $('#dlg').scrollTop = y; if (f?.a) $(`#dlg [data-a="${f.a}"][data-x="${CSS.escape(f.x || '')}"]`)?.focus({ preventScroll: true }); } };
Object.assign(A, {
  tv: x => { U.tv = x; pintar(); }, tqui: x => { U.tqui = U.tqui === +x ? 0 : +x; pintar(); }, tcv: x => { U.tcv = x; pintar(); }, tdia: x => { U.tdia = x; pintar(); }, tno: () => { U.tno = !U.tno; pintar(); }, tya: () => { U.tya = !U.tya; pintar(); }, vert: verTar,
  tsem: x => { Object.assign(U, { tcv: 'Semana', tdia: x }); pintar(true); }, thoy: () => { U.tdia = ''; pintar(); },
  tmover: x => { const f = U.tdia || iso(), n = U.tcv === 'Semana' ? masDias(lunes(f), 7 * x) : masYm(f.slice(0, 7), +x) + '-01', h = iso(); U.tdia = (U.tcv === 'Semana' ? n === lunes(h) : n.slice(0, 7) === h.slice(0, 7)) ? h : n; pintar(); },
  arb: x => { const [k, v] = x.split('|'); U.arb[k] = +v; pintar(); },
  arbtodo: () => { const c = Object.values(U.arb).some(x => x === 2); U.arb = c ? {} : Object.fromEntries(S.tareas.map(t => [t.id, 2])); pintar(); },
  quitareq: () => { $('#dlg').close(); cambio(() => { sinReunion(); S.reuq = null; return 'Ya no hay reunión de equipo cada semana'; }); },
  tok: id => cambioT(() => { const t = Ta(id), si = t.st !== 'ok'; Object.assign(t, si ? { st: 'ok', fin: iso(), por: U.yo } : { st: 'pend', fin: '', por: 0, rev: 0 }); if (!si) t.w.map(W).forEach(w => { w.est = w.est.filter(e => e.ta !== t.id); }); const p = t.pa && Ta(t.pa), a = p && p.st; alDia(p); return si ? p && a !== 'ok' && p.st === 'ok' ? `Terminada, y con ella ${p.n}` : 'Tarea terminada' : 'Vuelve a estar por hacer'; }),
  // Las mismas estrellas de Trabajadores. Si la hicieron varios, valen para cada uno.
  tcal: x => { const [id, v] = x.split('|').map(Number); cambioT(() => { const t = Ta(id); t.w.map(W).filter(w => EQUIPO.includes(w) && puedeCal(w)).forEach(w => { const e = w.est.find(e => e.ta === id && e.q === U.yo); if (e) Object.assign(e, { v, f: iso() }); else w.est.push({ id: nuevoId(), v, t: '', f: iso(), p: 0, c: 0, k: '', q: U.yo, ta: id, tn: t.n }); }); marcaRev(t); return `${cuenta(v, 'estrella', 'estrellas')} para ${juntar(t.w.map(W).filter(w => EQUIPO.includes(w) && puedeCal(w)).map(w => w.n.split(' ')[0]))}`; }); },
  trevtodas: () => cambio(() => { const l = porRevisarT().filter(chicaT); l.forEach(marcaRev); return `${cuenta(l.length, 'tarea aprobada', 'tareas aprobadas')}`; }),
  timp: id => cambio(() => { Ta(id).imp = 1; return 'Pasó a las que llevan estrellas'; }),
  trev: id => cambioT(() => { marcaRev(Ta(id)); return 'Revisada, sin estrellas'; }),
  tcurso: id => cambioT(() => { Ta(id).st = 'proc'; return 'Tarea en curso'; }),
  tpasar: id => { $('#dlg').close(); cambio(() => { const n = pasaT(Ta(id)); return `Pasó a ${plazoT(n.g, n.f)}. La de antes quedó como no completada`; }); },
  tpasartodo: L => cambio(() => { const h = lunes(iso()), l = cimas(deFiltro(tareas0()).filter(t => enSemana(L)(t) && sinHacer(t) && vencida(t) && marcaT(t))); l.forEach(t => pasaT(t, h)); U.tdia = ''; return `${cuenta(l.length, 'tarea pasó', 'tareas pasaron')} a esta semana`; }),
  quitart: id => { $('#dlg').close(); cambio(() => { const t = Ta(id), p = t.pa && Ta(t.pa); quitaT(t); alDia(p); return 'Tarea eliminada'; }); },
  tarea1: id => { const l = S.areas.find(a => a.id === +id).w, c = $$('#dlg [name=w]').filter(i => l.includes(+i.value)), v = !c.every(i => i.checked); c.forEach(i => { i.checked = v; }); c[0]?.dispatchEvent(new Event('input', { bubbles: true })); },
  // El mensaje lleva solo lo que esa persona tiene pendiente esa semana.
  twa: L => { const w = W(U.tqui), l = hojasT(tareas0().filter(t => enSemana(L)(t) && t.w.includes(w.id) && sinHacer(t))).sort((a, z) => finT(a).localeCompare(finT(z))); if (!l.length) return avisar(`${w.n.split(' ')[0]} no tiene nada pendiente esa semana`); wa(`Hola, ${w.n.split(' ')[0]}. Estas son tus tareas de la semana del ${tramo(L)}:\n${l.map(t => `- ${t.n} (${t.g === 'dia' ? fechaLarga(t.f) : 'cualquier día'}${t.min ? `, ${durT(t.min)}` : ''})${t.pri ? ' Urgente.' : ''}`).join('\n')}`); },
});
// Si la página queda abierta de un día para otro, se pone al día al volver.
let diaVisto = iso();
document.addEventListener('visibilitychange', () => { if (document.hidden || diaVisto === iso()) return; diaVisto = iso(); repetirT(S); guardar(); if (!$('#app').hidden && !$('#dlg').open) pintar(); });
completarTareas(S);

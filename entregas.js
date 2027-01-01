// Entrega de cada canción, documentos, audios, tonalidad y portada. Va dentro de Proyectos, no es un módulo aparte.
// c.ent = [nombre, listo, enlace, entregado]. c.mez = [nota, fecha, aprobada, enlace, cobro]: cobro vacío = sin decidir, 0 = no se cobró.
// c.cons = constancias. c.aud = audios de cada fase. p.trab = [nombre, enlace, fecha], lo que sirve a todo el proyecto. p.docs = [tipo, nombre, enlace, fecha].
const INCLUIDOS = 2; // cambios de mezcla antes del aviso
const ORDINAL = ['', 'Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto', 'Sexto'];
const cambioN = i => i < ORDINAL.length ? `${ORDINAL[i]} cambio` : `Cambio ${i}`;
const NOTAS = [['Do', 'C'], ['Do#', 'C#'], ['Re', 'D'], ['Mi♭', 'Eb'], ['Mi', 'E'], ['Fa', 'F'], ['Fa#', 'F#'], ['Sol', 'G'], ['La♭', 'Ab'], ['La', 'A'], ['Si♭', 'Bb'], ['Si', 'B']];

/* Reglas */
const faseEnt = c => c.f.find(f => f.k === 'ent');
const porEntregar = c => { const f = faseEnt(c); return !!f && turno(c, f); };
const cancionesPorEntregar = l => R().propias ? [] : l.flatMap(p => (R().artistas && !llevo(p) ? [] : cans(p)).filter(porEntregar).map(c => [p, c]));
const listos = c => c.ent.filter(x => x[1] && !x[3]), entregados = c => c.ent.filter(x => x[3]);
// Lo que impide entregar sin permiso del dueño: un saldo, o un precio que no se ha definido.
// Si la canción tiene su propio precio dentro de un EP o álbum, cuenta lo de esa canción y no lo de todo el proyecto.
const propia = (p, c) => c && multi(p) && c.v > 0 && p.precio > 0;
const debeDe = (p, c) => propia(p, c) ? restC(p, c) : saldo(p);
const pendienteDe = (p, c) => !cobra(p) ? '' : propia(p, c) ? restC(p, c) ? `Faltan ${plata(restC(p, c))} de esta canción` : '' : !p.precio ? 'El precio está por definir' : saldo(p) ? `${artista(p)} debe ${plata(saldo(p))}` : '';
const abiertaE = c => U.abre['e' + c.id] ?? porEntregar(c);
// Entregado: todas las canciones están entregadas. El productor ve lo mismo, aunque su fase haya terminado antes.
const entregadoP = p => p.can.length > 0 && p.can.every(c => faseEnt(c)?.st === 'ok');
const fechaEnt = p => p.can.map(c => faseEnt(c)?.f || c.cons[0]?.f || '').sort().pop() || p.due || iso();
const cobrable = p => cobra(p) && p.precio > 0;
const puedeMez = c => R().aprueba || (R().trabaja && c.f.some(f => f.k === 'mez' && f.enc.includes(U.yo)));
const veMez = c => mis(c).some(f => f.k === 'mez');
const tonal = c => [c.ton, c.bpm && `${c.bpm} BPM`].filter(Boolean).join(', ');

/* Un archivo cualquiera, para editarlo siempre con la misma ventana. ref = clase|proyecto|canción|posición */
const CLASE = {
  doc: { l: p => p.docs, n: 1, u: 2, puede: () => R().docs, quita: 1 },
  trab: { l: p => p.trab, n: 0, u: 1, puede: () => R().aprueba, quita: 1 },
  aud: { l: (p, c) => c.aud, n: 'n', u: 'u', puede: (c, x) => R().aprueba || x.w === U.yo, quita: 1 },
  mez: { l: (p, c) => c.mez, n: 0, u: 3, puede: c => puedeMez(c), nota: 1 },
  ent: { l: (p, c) => c.ent, n: 0, u: 2, puede: () => R().aprueba, quita: 1 },
};
const abrirEnlace = (u, n) => `<a href="${esc(u)}" target="_blank" rel="noopener" aria-label="Abrir ${esc(n)}">Abrir</a>`;
function enlacesDe(k, p, c, i, antes = '') {
  const z = CLASE[k], x = z.l(p, c)[i], u = x[z.u];
  return `<span class="enls ancho">${antes}${u ? abrirEnlace(u, x[z.n]) : ''}${z.puede(c, x) ? b('dlg', `archivo|${k}|${p.id}|${c?.id || 0}|${i}`, u ? 'Editar' : 'Agregar enlace', 'enl', `aria-label="${u ? 'Editar' : 'Agregar enlace a'} ${esc(x[z.n] || 'esta mezcla')}"`) : u ? '' : '<span class="suave">Sin enlace</span>'}</span>`;
}

/* Mezclas */
function filaMez(p, c, m, i) {
  const r = R(), x = `${p.id}|${c.id}|${i}`, extra = i > INCLUIDOS;
  const cobro = !extra || !r.dinero ? '' : m[4] ? `Se cobró ${plata(m[4])}` : m[4] === 0 ? 'No se cobró' : '';
  const bt = (r.aprueba && !m[2] ? b('mezok', x, 'Marcar aprobada', 'enl', `aria-label="Marcar aprobada la mezcla ${i + 1}"`) : '') + (extra && r.precio && cobrable(p) && m[4] == null ? b('dlg', `cobrocambio|${x}`, '¿Lo cobras?', 'enl') : '');
  return `<li><b>Mezcla ${i + 1}</b><span class="der suave">${fecha(m[1])}</span><span class="suave">${esc(m[0] || 'Sin nota')}</span>${m[2] ? est('ok', 'La aprobada') : '<span></span>'}
  ${extra ? `<span class="ancho">${est('espera', cambioN(i))}${cobro ? `<span class="suave">, ${cobro.toLowerCase()}</span>` : ''}</span>` : ''}${enlacesDe('mez', p, c, i, bt)}</li>`;
}
const ponerMezcla = (c, nota, u) => { c.mez.push([nota, iso(), false, u, null]); return c.mez.length - 1; };
const cobrarCambio = (p, c, i, v) => { c.mez[i][4] = v; if (!v) return; p.precio += v; if (c.v) c.v += v; p.motivo = 'Más trabajo'; anota(p, 'Precio', `${cambioN(i)} de mezcla en ${c.n}, por ${plata(v)}.`); };
const tMezclas = (p, c) => `<section><div class="sub"><h3>Mezclas</h3>${puedeMez(c) ? b('dlg', `mezcla|${p.id}|${c.id}`, 'Agregar mezcla') : ''}</div>${c.mez.length ? `<ul class="lista">${c.mez.map((m, i) => filaMez(p, c, m, i)).join('')}</ul>` : '<p class="suave">Todavía no hay mezclas.</p>'}</section>`;

/* La entrega, dentro de cada canción */
function entrega(p, c, f) {
  const r = R(), act = turno(c, f), ab = abiertaE(c), L = listos(c), H = entregados(c), n = c.ent.length, e = act && f.st === 'pend' ? 'proc' : f.st, pend = r.dinero ? pendienteDe(p, c) : '', faltan = c.f.filter(z => z.k !== 'ent' && z.st !== 'ok');
  const est1 = f.st === 'ok' ? 'Entregada' : !act ? 'Más adelante' : H.length ? 'Entregada en parte' : 'Por entregar';
  const res = f.st === 'ok' ? (c.cons[0] ? `${mayus(fecha(c.cons[0].f))}, a ${esc(c.cons[0].a)}` : 'Todo quedó entregado') : `${L.length + H.length} de ${n} archivos listos`;
  const haz = !act ? (r.propias ? '' : `<p class="suave">Se entrega cuando ${faltan.length === 1 ? 'esté aprobada esta fase' : 'estén aprobadas estas fases'}: ${juntar(faltan.map(z => min(z.k)))}.</p>`)
    : !r.aprueba ? (r.propias ? '' : `<p class="suave">${pend ? 'Solo el dueño puede autorizar esta entrega.' : 'El dueño hace la entrega.'}</p>`)
    : L.length ? `<div class="acciones">${b('dlg', `entregar|${p.id}|${c.id}`, pend ? 'Entregar con saldo pendiente' : `Entregar ${cuenta(L.length, 'archivo', 'archivos')}`, 'btn lleno')}</div>` : '<p class="suave">Marca los archivos que ya están listos para poder entregarlos.</p>';
  return `<div class="fase c-${e} ${act ? 'ya' : ''} entg" id="ent-${c.id}">${ico(f.st)}<button data-a="entrega" data-x="${c.id}|${ab ? '' : 1}" aria-expanded="${ab}"><b>Entrega</b><span>${est1}</span><i>${res}</i>${svg(I.der)}</button></div>
  ${ab ? `<div class="entre">${veMez(c) ? tMezclas(p, c) : ''}
  <section><div class="sub"><h3>Archivos por entregar</h3>${r.aprueba ? b('dlg', `sumar|${p.id}|${c.id}`, 'Agregar otro') : ''}</div><ul class="lista archs">${c.ent.map((x, i) => `<li><button class="marca1" data-a="ent" data-x="${p.id}|${c.id}|${i}" aria-pressed="${!!x[1]}" ${r.aprueba && !x[3] ? '' : 'disabled'}>${svg(x[1] ? EST.ok[1] : O)}<span>${esc(x[0])}${x[3] ? '<i>Entregado</i>' : ''}</span></button>${r.artistas && !mis(c).some(z => z.k === 'ent') ? `<span class="suave">${x[1] ? x[3] ? '' : 'Listo' : 'Falta'}</span>` : enlacesDe('ent', p, c, i)}</li>`).join('')}</ul></section>
  ${pend && f.st !== 'ok' ? `<p class="ojo">${esc(pend)}.</p>` : ''}${f.st === 'ok' ? '' : haz}
  ${lim() || !c.cons.length ? '' : `<section><div class="sub"><h3>Constancias</h3></div><ul class="lista">${c.cons.map((k, i) => filaCons(p, c, k, i)).join('')}</ul></section>`}
  ${r.aprueba && f.st === 'ok' ? b('freab', `${p.id}|${c.id}|ent`, 'Volver a entregar', 'enl') : ''}</div>` : ''}`;
}
const filaCons = (p, c, k, i, conNombre) => `<li><b>${conNombre ? `Entrega de ${esc(c.n)}` : `A ${esc(k.a)}`}</b><span class="der suave">${fecha(k.f)}</span><span class="suave ancho">${conNombre ? `A ${esc(k.a)}, ` : ''}${cuenta(k.l.length, 'archivo', 'archivos')}${k.m ? `, por ${esc(k.m === 'En persona' ? 'entrega en persona' : k.m)}` : ''}</span>${R().dinero && k.debe ? `<span class="ancho">${est('espera', k.debe === 'sin' ? 'Autorizada con el precio por definir' : `Autorizada con ${plata(k.debe)} de saldo`)}</span>` : ''}<span class="enls ancho">${b('dlg', `constancia|${p.id}|${c.id}|${i}`, 'Ver constancia y escribir por WhatsApp', 'enl')}</span></li>`;

/* Lista "Por entregar" */
function filaEnt([p, c]) {
  const pend = R().dinero && pendienteDe(p, c), tarde = (c.due || p.due) && (c.due || p.due) < iso(), e = tarde ? 'tarde' : pend ? 'espera' : 'ok', L = listos(c).length + entregados(c).length, n = c.ent.length;
  return `<div class="pr"><button class="fila tinte c-${e} ${U.sel === p.id && U.can === c.id ? 'sel' : ''}" data-a="aentrega" data-x="${p.id}|${c.id}">${bolaP(p, e)}<span class="tit"><b>${esc(c.n)}</b><i>${esc(artista(p))}${p.can.length > 1 ? `, de ${esc(p.n)}` : ''}</i></span>
  <span class="sit est c-${e}">${tarde ? 'Atrasada, se entregaba' : p.due ? 'Para' : 'Sin fecha'}${p.due ? ` el ${fecha(p.due)}`.replace('el hoy', 'hoy') : ''}</span><span class="av c-${e}"><i><i style="width:${n ? 100 * L / n : 0}%"></i></i>${L} de ${n}</span>${R().dinero ? pago(p) : ''}<span class="fin">${svg(I.der)}</span></button></div>`;
}

/* Vistas de Proyectos: En curso, Por entregar y Entregados */
const vistasP = (n, pe, d, v) => { const l = [['', 'En curso', n], ...(pe < 0 ? [] : [['entregar', 'Por entregar', pe]]), ['entregados', 'Entregados', d]]; return `<div class="tabs seg vistas" role="group" aria-label="Lista de proyectos" style="--n:${l.length};--i:${l.findIndex(x => x[0] === v)}">${l.map(([k, t, c]) => `<button data-a="plista" data-x="${k}" aria-pressed="${k === v}">${t}<small>${c}</small></button>`).join('')}</div>`; };
function filaDel(p) {
  const pend = R().dinero && pendienteDe(p), e = pend ? 'espera' : 'ok', n = p.can.length, a = p.can.length === 1 && !R().propias && p.can[0].cons[0]?.a;
  return `<div class="pr"><button class="fila tinte c-${e} ${U.sel === p.id ? 'sel' : ''}" data-a="abrir" data-x="${p.id}">${bolaP(p, e)}<span class="tit"><b>${esc(p.n)}</b><i>${esc(artista(p))}, ${n > 1 ? `${p.tipo === 'EP' ? 'EP' : p.tipo.toLowerCase()} de ${n} canciones` : p.tipo.toLowerCase()}</i></span>
  <span class="sit est c-ok">Entregado ${fechaEnt(p) === iso() ? 'hoy' : `el ${fecha(fechaEnt(p))}`}</span>${a && a !== artista(p) ? `<span class="av suave">A ${esc(a)}</span>` : ''}${R().dinero ? pago(p) : ''}<span class="fin">${R().dinero ? `<span class="etq">${p.asume}</span>` : ''}${svg(I.der)}</span></button></div>`;
}

/* Documentos y audios del proyecto. Las mismas filas salen en la ficha del cliente (docsCliente en clientes.js). */
const docsVe = p => p.docs.map((d, i) => [d, i]).filter(([d]) => R().dinero || d[0] !== 'Factura'), consDe = p => p.can.flatMap(c => c.cons.map((k, i) => [c, k, i]));
const faltaCon = p => p.docs.some(d => vale(d) && !delEquipo(d)) ? '' : '<p class="ojo" style="margin-bottom:.7rem">Falta el contrato de este proyecto.</p>';
const filaDoc = (p, d, i) => `<li><b>${esc(d[1])}</b><span class="der">${esc(d[0])}</span><span class="suave ancho">${mayus(fecha(d[3]))}${d[5] ? `, de ${esc(W(d[5]).n)}` : ''}${d[8]?.w ? `, con ${esc(W(d[8].w).n)}` : ''}</span>${d[0] === 'Contrato' ? estCon(d) : ''}${enlacesDe('doc', p, 0, i)}${botonesCon(p, d, i)}</li>`;
function tDocumentos(p) {
  const r = R(), docs = docsVe(p), rec = r.dinero ? p.abonos.filter(a => !a.x) : [], cons = consDe(p);
  return `<section><div class="sub"><h2>Documentos</h2><span class="acciones">${haceCon() ? b('dlg', `hacercon|${p.id}`, 'Hacer contrato') : ''}${b('dlg', `doc|${p.id}`, 'Agregar documento')}</span><p>Contratos y facturas. El productor no los ve.</p></div>${faltaCon(p)}${docs.length ? `<ul class="lista">${docs.map(([d, i]) => filaDoc(p, d, i)).join('')}</ul>` : ''}</section>
  ${rec.length ? `<section><div class="sub"><h2>Comprobantes de pago</h2></div><ul class="lista">${rec.map(a => `<li><b>${plata(a.v)}</b><span class="der suave">${fecha(a.f)}</span><span class="enls ancho"><span class="suave">${a.r}</span>${generar(`p|${p.id}|${a.id}`)}</span></li>`).join('')}</ul></section>` : ''}
  ${cons.length ? `<section><div class="sub"><h2>Constancias de entrega</h2></div><ul class="lista">${cons.map(([c, k, i]) => filaCons(p, c, k, i, 1)).join('')}</ul></section>` : ''}`;
}
const fasesAud = c => mis(c).filter(f => !['mez', 'ent'].includes(f.k));
const tiposAud = c => [...fasesAud(c).map(f => [f.k, FASES[f.k][0]]), ...(veMez(c) && puedeMez(c) ? [['mez', 'Mezcla']] : [])];
function audiosDe(p, c) {
  const ks = fasesAud(c).map(f => f.k), fin = mis(c).some(f => ['mas', 'ent'].includes(f.k)), l = c.aud.map((x, i) => [x, i]).filter(([x]) => ks.includes(x.k)).sort((a, z) => ks.indexOf(a[0].k) - ks.indexOf(z[0].k));
  const g = (t, h) => h ? `<h3>${t}</h3><ul class="lista">${h}</ul>` : '';
  const h = ks.map(k => g(FASES[k][0], l.filter(([x]) => x.k === k).map(([x, i]) => `<li><b>${esc(x.n)}</b><span class="der suave">${fecha(x.f)}</span>${R().propias ? '' : `<span class="suave ancho">${esc(W(x.w).n)}</span>`}${enlacesDe('aud', p, c, i)}</li>`).join(''))).join('')
    + (veMez(c) ? g('Mezclas', c.mez.map((m, i) => filaMez(p, c, m, i)).join('')) : '')
    + (fin ? g('Finales', c.ent.map((x, i) => x[1] ? `<li><b>${esc(x[0])}</b><span class="der suave">${x[3] ? 'Entregado' : 'Listo'}</span>${enlacesDe('ent', p, c, i)}</li>` : '').join('')) : '');
  return `<div class="auds">${h || '<p class="suave">Todavía no hay audios.</p>'}${!R().docs || R().aprueba ? tiposAud(c).length ? b('dlg', `audio|${p.id}|${c.id}`, 'Agregar audio') : '' : ''}</div>`;
}
const nAud = c => { const ks = fasesAud(c).map(f => f.k); return c.aud.filter(x => ks.includes(x.k)).length + (veMez(c) ? c.mez.length : 0) + (mis(c).some(f => ['mas', 'ent'].includes(f.k)) ? c.ent.filter(x => x[1]).length : 0); };
function tAudios(p) {
  const l = cans(p).filter(c => mis(c).length), ab = l.length === 1 ? l[0].id : U.can;
  return `<section><div class="sub"><h2>Audios</h2><p>${R().propias ? 'Los de tus fases.' : 'El productor solo ve los de sus fases.'}</p></div>${l.map(c => { const a = ab === c.id; return `<div class="cancion">${l.length > 1 ? `<button data-a="can" data-x="${c.id}" aria-expanded="${a}"><b>${esc(c.n)}</b><span class="suave">${cuenta(nAud(c), 'audio', 'audios')}</span></button>` : ''}${a ? audiosDe(p, c) : ''}</div>`; }).join('')}</section>
  <section><div class="sub"><h2>Referencias y letras</h2>${b('dlg', `trab|${p.id}`, 'Agregar')}<p>Las ve todo el equipo del proyecto.</p></div>${p.trab.length ? `<ul class="lista">${p.trab.map((d, i) => `<li><b>${esc(d[0])}</b><span class="der suave">${fecha(d[2])}</span>${enlacesDe('trab', p, 0, i)}</li>`).join('')}</ul>` : nada('Todavía no hay referencias.')}</section>`;
}

/* Portada cuadrada por proyecto y foto redonda por persona (foto() en clientes.js). Se reducen antes de guardarlas, porque el navegador tiene poco espacio. */
const bolaP = (p, e) => p.por ? `<span class="bola conpor c-${e}"><img src="${esc(p.por)}" alt=""><span>${ico(e)}</span></span>` : `<span class="bola c-${e}">${ico(e)}</span>`;
const portadaDe = p => p.por ? (R().crea ? `<button class="porta" data-a="verportada" data-x="${p.id}" aria-label="Cambiar la portada"><img src="${esc(p.por)}" alt=""></button>` : `<span class="porta"><img src="${esc(p.por)}" alt="Portada de ${esc(p.n)}"></span>`) : R().crea ? `<button class="porta vaciap" data-a="portada" data-x="${p.id}">${svg(I.mas)}Portada</button>` : '';
const conImagen = ref => ref[0] === 'g' ? G(ref.slice(2)) : ref[0] === 'w' ? W(ref.slice(2)) : P(ref), esFoto = ref => /^[gw]/.test(ref);
const reducir = (archivo, lado = 400) => new Promise((si, no) => {
  const i = new Image(), u = URL.createObjectURL(archivo), fin = f => x => { URL.revokeObjectURL(u); f(x); };
  i.onerror = fin(no);
  i.onload = () => { const c = document.createElement('canvas'), m = Math.min(i.naturalWidth, i.naturalHeight), g = c.getContext('2d'); c.width = c.height = lado; g.fillStyle = '#fff'; g.fillRect(0, 0, lado, lado); g.drawImage(i, (i.naturalWidth - m) / 2, (i.naturalHeight - m) / 2, m, m, 0, 0, lado, lado); fin(si)(c.toDataURL('image/jpeg', .82)); };
  i.src = u;
});
const cabe = t => { try { localStorage.setItem(CLAVE + '-prueba', t); return true; } catch { return false; } finally { try { localStorage.removeItem(CLAVE + '-prueba'); } catch {} } };

/* Formularios */
const cEnlace = (v = '') => campo('u', 'Enlace de Drive (opcional)', `inputmode="url" placeholder="https://" value="${esc(v)}"`);
Object.assign(DLG, {
  mezcla: (id, ci) => { const p = P(id), c = Cn(p, ci), i = c.mez.length, extra = i > INCLUIDOS, cobro = extra && R().precio && cobrable(p); return { t: `Mezcla ${i + 1}`, s: extra ? `Es el ${cambioN(i).toLowerCase()} de esta canción.${cobro ? ' Tú decides si lo cobras.' : ''}` : 'El número se pone solo.', ok: 'Guardar',
    h: `<label>Nota (opcional)<textarea class="campo" name="n" id="f-n" rows="2" placeholder="Qué cambió o qué hay que cambiar"></textarea></label>` + cEnlace() + (cobro ? ops('co', '¿Cobras este cambio?', [['', 'Decidir después'], ['no', 'No'], ['si', 'Sí']], '') + `<div id="z-v">${campo('v', '¿Cuánto?', 'inputmode="numeric" data-plata', 'Se suma al precio del proyecto.')}</div>` : ''),
    sync(f) { if (cobro) $('#z-v').hidden = f.elements.co.value !== 'si'; },
    go(d) { const p = P(id), c = Cn(p, ci), u = url(d.get('u')), co = d.get('co'), v = numero(d.get('v')); if (co === 'si' && !v) throw 'Escribe cuánto vas a cobrar.'; const n = ponerMezcla(c, d.get('n').trim(), u); if (co) cobrarCambio(p, c, n, co === 'si' ? v : 0); return co === 'si' ? `Mezcla guardada. El precio subió ${plata(v)}` : 'Mezcla guardada'; } }; },
  cobrocambio: (id, ci, i) => ({ t: `¿Cobras el ${cambioN(+i).toLowerCase()}?`, s: 'Si lo cobras, se suma al precio del proyecto.', ok: 'Guardar', h: ops('co', 'Este cambio', [['si', 'Cobrarlo'], ['no', 'No cobrarlo']], 'si') + `<div id="z-v">${campo('v', '¿Cuánto?', 'inputmode="numeric" data-plata')}</div>`,
    sync(f) { $('#z-v').hidden = f.elements.co.value !== 'si'; },
    go(d) { const p = P(id), si = d.get('co') === 'si', v = numero(d.get('v')); if (si && !v) throw 'Escribe cuánto vas a cobrar.'; cobrarCambio(p, Cn(p, ci), +i, si ? v : 0); return si ? `El precio subió ${plata(v)}` : 'Ese cambio no se cobra'; } }),
  archivo: (k, id, ci, i) => { const z = CLASE[k], de = () => z.l(P(id), Cn(P(id), ci)), x = de()[i]; return { t: k === 'mez' ? `Mezcla ${+i + 1}` : 'Editar archivo', ok: 'Guardar',
    h: (z.nota ? `<label>Nota (opcional)<textarea class="campo" name="n" id="f-n" rows="2">${esc(x[z.n])}</textarea></label>` : campo('n', 'Nombre', `required value="${esc(x[z.n])}"`)) + cEnlace(x[z.u]) + (z.quita && !(k === 'ent' && x[3]) ? `<p style="margin-top:.5rem">${b('quitararch', [k, id, ci, i].join('|'), 'Quitar de la lista', 'enl')}</p>` : ''),
    go(d) { const u = url(d.get('u')), n = d.get('n').trim(), y = de()[i]; if (!n && !z.nota) throw 'Escribe el nombre.'; y[z.n] = n; y[z.u] = u; return 'Cambios guardados'; } }; },
  sumar: (id, ci) => ({ t: 'Otro archivo por entregar', s: faseEnt(Cn(P(id), ci)).st === 'ok' ? 'La canción vuelve a quedar por entregar.' : '', ok: 'Agregar', h: campo('n', 'Nombre', 'required placeholder="Pistas por separado"') + cEnlace(),
    go(d) { const c = Cn(P(id), ci), f = faseEnt(c), n = d.get('n').trim(), u = url(d.get('u')); if (!n) throw 'Escribe el nombre.'; c.ent.push([n, false, u, 0]); if (f.st === 'ok') f.st = 'proc'; return 'Archivo agregado a la lista'; } }),
  doc: id => ({ t: 'Agregar documento', s: 'Por ahora se guarda el enlace de Drive. Más adelante podrás subir el archivo desde aquí.', ok: 'Guardar', h: ops('k', 'Tipo', ['Contrato', 'Factura', 'Otro'], 'Contrato') + campo('n', 'Nombre', 'required') + cEnlace(), go(d) { const n = d.get('n').trim(), u = url(d.get('u')); if (!n) throw 'Escribe el nombre.'; P(id).docs.push([d.get('k'), n, u, iso()]); return 'Documento guardado'; } }),
  trab: id => ({ t: 'Agregar referencia o letra', s: 'La verá todo el equipo del proyecto.', ok: 'Guardar', h: campo('n', 'Nombre', 'required') + cEnlace(), go(d) { const n = d.get('n').trim(), u = url(d.get('u')); if (!n) throw 'Escribe el nombre.'; P(id).trab.push([n, u, iso()]); return 'Referencia guardada'; } }),
  audio: (id, ci) => { const c = Cn(P(id), ci), l = tiposAud(c), a = mias(c).find(f => turno(c, f) && l.some(t => t[0] === f.k)); return { t: 'Agregar audio', s: 'Por ahora se guarda el enlace de Drive. Más adelante podrás subirlo desde aquí.', ok: 'Guardar', h: ops('k', '¿Qué es?', l, a?.k || l[0][0]) + campo('n', '<span id="l-n">Nombre</span>', '') + cEnlace(),
    sync(f) { $('#l-n').textContent = f.elements.k.value === 'mez' ? 'Nota (opcional)' : 'Nombre'; },
    go(d) { const c = Cn(P(id), ci), k = d.get('k'), n = d.get('n').trim(), u = url(d.get('u')); if (k === 'mez') { const i = ponerMezcla(c, n, u); return `Mezcla ${i + 1} guardada${i > INCLUIDOS ? `. Es el ${cambioN(i).toLowerCase()}` : ''}`; } if (!n) throw 'Escribe el nombre.'; c.aud.push({ id: ++S.n, k, n, u, f: iso(), w: U.yo }); return 'Audio guardado'; } }; },
  entregar: (id, ci) => { const p = P(id), c = Cn(p, ci), g = G(p.cli), L = listos(c), pend = pendienteDe(p, c), otra = g ? debe(g) - (cobra(p) ? saldo(p) : 0) : 0, falta = c.ent.filter(x => !x[1]).length; return { t: `Entregar ${c.n}`, s: `${cuenta(L.length, 'archivo listo', 'archivos listos')}.${falta ? ` ${falta === 1 ? 'Queda 1' : `Quedan ${falta}`} para después.` : ''}`, ok: pend ? 'Autorizar y entregar' : 'Entregar',
    h: `<ul class="lista mini">${L.map(x => `<li><b>${esc(x[0])}</b><span class="der suave">${x[2] ? 'Con enlace' : 'Sin enlace'}</span></li>`).join('')}</ul>${veMez(c) && !c.mez.some(m => m[2]) ? '<p class="nota">Ninguna mezcla está marcada como aprobada.</p>' : ''}`
      + (pend ? `<div class="ojo auto"><b>${esc(pend)}</b><dl><div><dt>Evaluación</dt><dd>${g?.ev || 'Sin evaluar'}${g?.e === 'suspendido' ? ', suspendido' : ''}</dd></div>${propia(p, c) ? `<div><dt>Pagó de esta canción</dt><dd>${plata(abonadoC(p, c))} de ${plata(c.v - regaloC(p, c))}</dd></div>${abonadoG(p) ? `<div><dt>Abonó al ${nomTipo(p)} en general</dt><dd>${plata(abonadoG(p))}</dd></div>` : ''}<div><dt>Debe de todo el ${nomTipo(p)}</dt><dd>${plata(saldo(p))}</dd></div>` : p.precio ? `<div><dt>Ha pagado</dt><dd>${plata(abonado(p))} de ${plata(cobro(p))}</dd></div>` : ''}${otra > 0 ? `<div><dt>Debe por otras cosas</dt><dd>${plata(otra)}</dd></div>` : ''}</dl><label class="w"><input type="checkbox" name="aut" id="f-aut" value="1"><span>Autorizo la entrega${p.precio ? '. La deuda sigue en Cobrar' : ''}</span></label></div>` : '')
      + campo('a', '¿A quién?', `required list="dl-a" value="${esc(artista(p))}"`) + `<datalist id="dl-a">${[artista(p), ...(g?.k || []).map(x => x[0])].map(x => `<option value="${esc(x)}">`).join('')}</datalist>` + ops('m', 'Medio', ['WhatsApp', 'Correo', 'En persona'], 'WhatsApp') + campo('u', 'Enlace de la carpeta (opcional)', 'inputmode="url" placeholder="https://"'),
    go(d) {
      const p = P(id), c = Cn(p, ci), a = d.get('a').trim(), u = url(d.get('u')), f = faseEnt(c), L = listos(c); if (!a) throw 'Escribe a quién se la entregas.'; if (pend && !d.get('aut')) throw 'Marca la autorización para entregar con saldo pendiente.';
      c.cons.unshift({ f: iso(), a, m: d.get('m'), u, l: L.map(x => [x[0], x[2]]), debe: !pend ? 0 : p.precio ? debeDe(p, c) : 'sin' }); L.forEach(x => x[3] = 1);
      const todo = c.ent.every(x => x[3]); f.st = todo ? 'ok' : 'proc'; if (todo) f.f = iso(); U.abre['e' + c.id] = true;
      anota(p, 'Entrega', `${todo ? 'Se entregó' : 'Se entregó una parte de'} ${c.n} a ${a}.${pend ? ` ${pend}; el dueño la autorizó.` : ''}`); if (todo && p.can.every(z => !actual(z))) anota(p, 'Proyecto', `${p.n} quedó terminado y entregado.`);
      return todo ? entregadoP(p) ? 'Proyecto entregado. Pasó a Entregados' : 'Canción entregada' : 'Entrega guardada. Faltan archivos';
    } }; },
  devolverp: id => { const p = P(id), v = p.can.length > 1; return { t: 'Devolver a la lista', s: `${p.n} vuelve a En curso y queda por entregar. Las constancias se conservan.`, ok: 'Devolver', h: v ? ops('c', '¿Qué canciones?', p.can.map(c => [c.id, esc(c.n)]), [], 'checkbox') : '',
    go(d) { const p = P(id), l = v ? p.can.filter(c => d.getAll('c').includes(String(c.id))) : p.can; if (!l.length) throw 'Elige al menos una canción.'; l.forEach(c => { faseEnt(c).st = 'pend'; c.ent.forEach(x => x[3] = 0); }); if (!EST[U.est]) U.est = ''; anota(p, 'Proyecto', `${p.n} volvió a la lista de proyectos en curso.`); return `${p.n} volvió a En curso`; } }; },
  constancia: (id, ci, i) => { const p = P(id), c = Cn(p, ci), k = c.cons[i]; return { t: 'Constancia de entrega', s: `${c.n}${p.can.length > 1 ? `, de ${p.n}` : ''}`, ok: 'Abrir WhatsApp',
    h: `<dl><div><dt>Para</dt><dd>${esc(k.a)}</dd></div><div><dt>Fecha</dt><dd>${fechaRec(k.f)}</dd></div>${k.m ? `<div><dt>Medio</dt><dd>${esc(k.m)}</dd></div>` : ''}${k.debe && R().dinero ? `<div><dt>Autorizada por el dueño</dt><dd>${k.debe === 'sin' ? 'Con el precio por definir' : `Con ${plata(k.debe)} de saldo`}</dd></div>` : ''}</dl><h3>Archivos entregados</h3><ul class="puntos">${k.l.map(x => `<li>${esc(x[0])}</li>`).join('')}</ul>
      <label>Mensaje<textarea class="campo" name="t" id="f-t" rows="8">${esc(`Hola, ${k.a}. ${k.f === iso() ? 'Hoy' : `El ${fechaRec(k.f)}`} te entregué ${c.n}. Esto es lo que recibes:\n${k.l.map(x => `- ${x[0]}${x[1] ? `: ${x[1]}` : ''}`).join('\n')}${k.u ? `\n\nTodo está en esta carpeta: ${k.u}` : ''}\n\nGuarda una copia, por favor. ¡Gracias por confiar en nosotros!`)}</textarea></label><p class="nota">WhatsApp te pregunta a quién enviarlo.</p>`,
    go(d) { wa(d.get('t')); return ''; } }; },
  tono: (id, ci) => { const c = Cn(P(id), ci), m = Object.fromEntries(['mayor', 'menor'].map(t => [t, NOTAS.map(n => [`${n[0]} ${t}`, `${n[0]} ${t} (${n[1]}${t === 'menor' ? 'm' : ''})`])])); return { t: 'Tonalidad y BPM', s: c.n, ok: 'Guardar',
    h: `<label>Tonalidad<select class="campo" name="ton" id="f-ton"><option value="">Sin definir</option>${Object.entries(m).map(([t, l]) => `<optgroup label="${mayus(t)}">${l.map(([v, x]) => `<option value="${v}" ${c.ton === v ? 'selected' : ''}>${x}</option>`).join('')}</optgroup>`).join('')}</select></label>` + campo('bpm', 'BPM', `inputmode="numeric" maxlength="3" placeholder="96" value="${c.bpm || ''}"`),
    go(d) { const t = d.get('bpm').trim(), v = +t; if (t && !(Number.isInteger(v) && v >= 20 && v <= 300)) throw 'El BPM va de 20 a 300, sin decimales.'; const c = Cn(P(id), ci); c.ton = d.get('ton'); c.bpm = v || 0; return 'Tonalidad y BPM guardados'; } }; },
});
Object.assign(A, {
  entrega: x => { const [c, si] = x.split('|'); U.abre['e' + c] = !!si; pintar(); $(`[data-a="entrega"][data-x^="${c}|"]`)?.focus({ preventScroll: true }); },
  aentrega: x => { const c = x.split('|')[1]; U.abre['e' + c] = true; A.abrir(x); $('#ent-' + c)?.scrollIntoView({ block: 'start' }); },
  quitararch: x => { const [k, id, ci, i] = x.split('|'); $('#dlg').close(); cambio(() => { const c = Cn(P(id), ci); CLASE[k].l(P(id), c).splice(i, 1); if (k === 'ent' && c.ent.length && c.ent.every(z => z[3])) { faseEnt(c).st = 'ok'; faseEnt(c).f = iso(); } return 'Quitado de la lista'; }); },
  // ref = número del proyecto, o g|número para la foto de una persona.
  portada: ref => {
    const e = document.createElement('input'); e.type = 'file'; e.accept = 'image/*'; e.hidden = true; document.body.append(e);
    e.oncancel = () => e.remove();
    e.onchange = async () => {
      const a = e.files[0]; e.remove(); if (!a) return; let t; try { t = await reducir(a, esFoto(ref) ? 240 : 400); } catch { return avisar('No se pudo abrir esa imagen. Prueba con otra.'); }
      if (!cabe(t)) return avisar('No queda espacio en este navegador para otra imagen.'); if (!conImagen(ref)) return;
      $('#dlg').close(); cambio(() => { conImagen(ref).por = t; return esFoto(ref) ? 'Foto guardada' : 'Portada guardada'; });
    };
    e.click();
  },
  verportada: ref => { const o = conImagen(ref), g = esFoto(ref); ventana(g ? 'Foto' : 'Portada', `<img class="${g ? 'verfoto' : 'recibo'}" src="${esc(o.por)}" alt="${g ? 'Foto de ' + esc(nom(o)) : 'Portada de ' + esc(o.n)}"><div class="acciones">${b('quitarportada', ref, 'Quitar', 'btn hueco')}${b('portada', ref, 'Cambiar', 'btn lleno')}</div>`); },
  quitarportada: ref => { $('#dlg').close(); cambio(() => { conImagen(ref).por = ''; return esFoto(ref) ? 'Foto quitada' : 'Portada quitada'; }); },
});

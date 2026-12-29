// Servicios, precio y pagos de cada canción. En un EP o álbum cada una puede llevar servicios distintos.
// c.sv = servicios contratados, con el precio del día en que se acordaron. c.v = precio de la canción (0 = sin definir). El total que manda es p.precio.
const multi = p => p.can.length > 1;
const grupo = p => ['EP', 'Álbum'].includes(p.tipo), nomTipo = p => p.tipo === 'EP' ? 'EP' : p.tipo.toLowerCase();
const conFase = (p, k) => p.can.filter(c => c.f.some(f => f.k === k));
const abonadoC = (p, c) => suma(p.abonos.filter(a => !a.x && (!multi(p) || a.c === c.id)), a => a.v), abonadoG = p => suma(p.abonos.filter(a => !a.x && !a.c), a => a.v);
const regaloC = (p, c) => suma(p.regalos.filter(([k]) => c.f.some(f => f.k === k)), ([k, v]) => Math.round(v / conFase(p, k).length));
// Lo que falta de una canción. null = no tiene precio propio. Nunca es más de lo que debe el proyecto.
const restC = (p, c) => !c.v ? null : Math.max(0, Math.min(c.v - regaloC(p, c) - abonadoC(p, c), p.precio ? saldo(p) : Infinity));
const sumaC = p => p.can.every(c => c.v) ? suma(p.can, c => c.v) : 0;
const aQue = (p, a) => { const c = a.c && multi(p) && Cn(p, a.c); return c ? `${c.n} (${p.n})` : p.n; };
const nomSv = c => c.sv.length ? mayus(juntar(c.sv.map(s => s.n.toLowerCase()))) : 'Sin servicios';

/* Elegir servicios: producción completa con un solo botón, o uno por uno */
const completa = () => { const s = Sv('full'); return s && !s.x && s.de.every(d => Sv(d) && !Sv(d).x) ? s : null; };
const foto1 = s => ({ id: s.id, n: s.n, k: [...s.k], v: s.v, c: s.c });
const esCompleta = ids => { const s = completa(); return !!s && s.de.length === ids.length && s.de.every(d => ids.includes(d)); };
const deBase = () => completa()?.de || serviciosVivos().map(s => s.id).filter(i => ['pista', 'voz', 'mez', 'mas'].includes(i));
function selServ(k, ids, t, o = {}) {
  const s = completa(), si = esCompleta(ids), fijos = o.fijos || [], l = [...serviciosVivos(), ...(o.mas || [])];
  return `<div class="selsv">${o.tit ? `<h3>${esc(o.tit)}</h3>` : ''}${s ? `<label class="w"><input type="checkbox" id="f-pc${k}" ${si ? 'checked' : ''}><span>${esc(s.n)}<i>${esc(mayus(juntar(s.de.map(d => Sv(d).n.toLowerCase()))))}${s.v ? `, ${plata(s.v)}` : ''}</i></span></label>` : ''}
  <fieldset id="z-sv${k}" ${si ? 'hidden' : ''}><legend>${t}</legend><div class="ops">${l.map((z, i) => `<label><input type="checkbox" id="f-sv${k}-${i}" value="${z.id}" ${ids.includes(z.id) ? 'checked' : ''} ${fijos.includes(z.id) ? 'disabled' : ''}><span>${esc(z.n)}</span></label>`).join('')}</div>${o.todas ? b('svtodas', k, 'Usar estos en todas', 'enl') : ''}</fieldset></div>`;
}
const leeServ = k => { const z = $('#z-sv' + k), m = $$('input:checked', z).map(i => i.value), pc = $('#f-pc' + k)?.checked; z.hidden = !!pc; return pc ? [...new Set([...completa().de, ...$$('input:checked:disabled', z).map(i => i.value)])] : m; };

/* Archivos por entregar según lo que lleva la canción */
const listaDe = (ks, tipo) => tipo === 'Pieza comercial' ? 'pieza' : ks.includes('pista') ? ['voz', 'mez', 'mas'].some(k => ks.includes(k)) ? 'full' : 'pista' : ks.includes('mez') || ks.includes('mas') ? 'mezcla' : 'otro';
function hacerCancion(p, n, ids, v) {
  const sv = ids.map(Sv).map(foto1), ks = [...new Set(sv.flatMap(s => s.k))], c = armarCancion(++S.n, n, ks, listaDe(ks, p.tipo));
  c.f.forEach(f => comoOtra(p, c, f)); return Object.assign(c, { sv, v });
}
// Una fase nueva la hace quien ya la tiene en otra canción del mismo proyecto.
function comoOtra(p, c, f) { const y = p.can.filter(z => z !== c).flatMap(z => z.f).find(z => z.k === f.k); if (y) Object.assign(f, { enc: y.enc.some(w => !W(w).x) ? y.enc.filter(w => !W(w).x) : [1], lug: y.lug, con: c.f.some(z => z.k === y.con) ? y.con : '' }); }
// Un servicio no se quita si alguna de sus fases ya empezó, tiene sesión o se regaló.
function porQueNo(p, c, s) {
  const fs = c.f.filter(f => s.k.includes(f.k));
  return fs.some(f => f.st !== 'pend') || (s.k.includes('mez') && c.mez.length) || c.aud.some(a => s.k.includes(a.k)) ? 'ya empezó' : S.agenda.some(e => e.c === c.id && s.k.includes(e.k)) ? 'tiene una sesión' : p.regalos.some(([k]) => s.k.includes(k) && conFase(p, k).length === 1) ? 'es una cortesía' : '';
}
// Devuelve la canción con sus servicios nuevos. Lo que ya estaba hecho se conserva.
function conServicios(p, c, ids) {
  const z = JSON.parse(JSON.stringify(c)), antesK = c.sv.flatMap(s => s.k), sueltas = c.f.map(f => f.k).filter(k => !antesK.includes(k));
  z.sv = ids.map(i => c.sv.find(s => s.id === i) || foto1(Sv(i)));
  const ks = [...new Set([...z.sv.flatMap(s => s.k), ...sueltas])], nuevas = [];
  z.f = armarFases(ks).map(f => { const y = z.f.find(o => o.k === f.k); if (!y) nuevas.push(f); return y || f; });
  nuevas.forEach(f => comoOtra(p, z, f)); z.f.forEach(f => { if (f.con && !z.f.some(o => o.k === f.con)) f.con = ''; });
  const ent = z.f.find(f => f.k === 'ent'); if (nuevas.length && ent.st !== 'pend') ent.st = 'pend';
  // Lo que estaba en marcha sigue, a la vez que la fase nueva que quedó antes.
  z.f.filter(f => !['ok', 'pend'].includes(f.st) && !turno(z, f)).forEach(f => { const n = nuevas.find(o => z.f.indexOf(o) < z.f.indexOf(f)); if (n) f.con = n.k; });
  if (z.f.some(f => !['ok', 'pend'].includes(f.st) && !turno(z, f))) throw 'Hay una fase en marcha que depende de esto. Termínala primero.';
  const L = ENTREGA[listaDe(ks, p.tipo)], todas = Object.values(ENTREGA).flat();
  if (nuevas.length || z.f.length !== c.f.length) z.ent = [...z.ent.filter(x => x[1] || x[2] || x[3] || L.includes(x[0]) || !todas.includes(x[0])), ...L.filter(t => !z.ent.some(x => x[0] === t)).map(t => [t, false, '', 0])];
  return z;
}
// Cambia el precio total cuando cambia el de una canción.
function moverPrecio(p, dif, motivo) {
  const v = p.precio ? p.precio + dif : sumaC(p); if (v === p.precio) return;
  p.precio = v; if (dif) p.motivo = motivo;
}
const cabePrecio = (p, v) => { const ya = abonado(p) + regalado(p); if (p.precio && v < ya) throw `Entre abonos y cortesía ya van ${plata(ya)}. El total no puede ser menor.`; };
const notaPz = z => z.sin.length ? `Falta el precio de ${juntar(z.sin)} en Finanzas.` : `Según tus precios vale ${plata(z.v)}.${z.c ? ` Te cuesta ${plata(z.c)}.` : ''}`;

/* Pagos: un mismo pago puede llevar un valor distinto para cada canción, con un solo recibo */
const cajaPago = (k, t, s, debe) => `<div class="pagoc"><label for="f-v${k}">${esc(t)}<i>${s}</i></label><input class="campo" name="v${k}" id="f-v${k}" autocomplete="off" inputmode="numeric" data-plata placeholder="$0">${debe ? b('ponerv', `${k}|${debe}`, 'Todo', 'enl', `aria-label="Todo lo que debe ${esc(t)}"`) : ''}</div>`;
const porPagarC = p => p.can.filter(c => restC(p, c) !== 0);
function filasPago(p, ci) {
  if (!multi(p)) return cajaPago(p.id, '¿Cuánto?', p.precio ? `Debe ${plata(saldo(p))}` : 'Precio por definir', saldo(p));
  return (ci ? [Cn(p, ci)] : porPagarC(p)).map(c => cajaPago(`${p.id}_${c.id}`, c.n, c.v ? `Debe ${plata(restC(p, c))}` : 'Sin precio propio', restC(p, c))).join('') + (ci ? '' : cajaPago(`${p.id}_0`, `Al ${nomTipo(p)} en general`, 'Sin decir para cuál canción', 0));
}
const clavesPago = p => multi(p) ? [...p.can.map(c => [c.id, `${p.id}_${c.id}`]), [0, `${p.id}_0`]] : [[0, String(p.id)]];
const totalPago = p => suma(clavesPago(p), ([, k]) => numero($('#f-v' + k)?.value));
function leePago(p, d) {
  const l = clavesPago(p).map(([c, k]) => [c, numero(d.get('v' + k))]).filter(x => x[1]), t = suma(l, x => x[1]);
  if (!t) throw multi(p) ? `Escribe cuánto va a cada canción de ${p.n}.` : `Escribe cuánto va a ${p.n}.`;
  for (const [ci, v] of l) { const c = ci && Cn(p, ci), r = c && restC(p, c); if (c && r !== null && v > r) throw `${c.n} debe ${plata(r)}, no puede recibir más.`; }
  if (p.precio && t > saldo(p)) throw `${p.n} debe ${plata(saldo(p))} en total, no puede recibir más.`;
  return l;
}
const cMedio = () => ops('m', 'Medio', ['Nequi', 'Transferencia', 'Efectivo'], 'Nequi') + `<div id="z-com">${campo('u', 'Soporte del cliente, enlace (opcional)', 'inputmode="url" placeholder="https://"')}</div>`;
const leeMedio = d => [d.get('m'), d.get('m') === 'Efectivo' ? '' : url(d.get('u'))];

/* En la pestaña Pagos de un proyecto */
function tPorCancion(p) {
  const r = R(), s = sumaC(p), aj = s && p.precio ? p.precio - s : 0, g = multi(p) ? abonadoG(p) : 0, f = (t, v) => `<div><dt>${t}</dt><dd>${v}</dd></div>`;
  return `<section><div class="sub"><h2>Por canción</h2>${r.crea ? b('dlg', `cancion|${p.id}`, 'Agregar canción') : ''}<p>Cada canción lleva sus propios servicios y su precio.</p></div><ul class="lista">${p.can.map(c => { const q = restC(p, c), ab = abonadoC(p, c), rg = regaloC(p, c); return `<li><b>${esc(c.n)}</b><b class="der">${c.v ? plata(c.v) : 'Sin precio'}</b><span class="suave ancho">${esc(nomSv(c))}</span><span class="ancho">${[rg && `Cortesía ${plata(rg)}`, ab ? `Abonado ${plata(ab)}` : 'Sin abonos propios', q === 0 ? 'no debe nada' : q && `debe ${plata(q)}`].filter(Boolean).join(', ')}</span><span class="enls ancho">${q !== 0 && (!p.precio || saldo(p)) ? b('dlg', `abono|${p.id}|${c.id}`, 'Anotar abono', 'enl', `aria-label="Anotar abono a ${esc(c.n)}"`) : ''}${r.precio ? b('dlg', `servcan|${p.id}|${c.id}`, 'Servicios y precio', 'enl', `aria-label="Servicios y precio de ${esc(c.n)}"`) : ''}</span></li>`; }).join('')}</ul>
  ${aj || g ? `<dl class="extra">${aj ? f('Suma de las canciones', plata(s)) + f(aj < 0 ? 'Rebaja en el total' : 'Cobro adicional', conSigno(aj)) : ''}${g ? f(`Abonado al ${nomTipo(p)} en general`, plata(g)) : ''}</dl>` : ''}</section>`;
}
const tServicios = p => { const c = p.can[0]; return `<section><div class="sub"><h2>Servicios acordados</h2>${R().precio ? b('dlg', `servcan|${p.id}|${c.id}`, 'Cambiar') : ''}</div><ul class="lista">${c.sv.map(s => `<li><b>${esc(s.n)}</b><span class="der">${s.v && cobra(p) ? plata(s.v) : ''}</span></li>`).join('') || '<li>Sin servicios anotados.</li>'}</ul></section>`; };
// En Avance, dentro de cada canción.
const lineaSv = (p, c) => R().propias ? '' : `<p class="lsv"><span>${esc(nomSv(c))}</span>${R().crea ? b('dlg', `servcan|${p.id}|${c.id}`, 'Cambiar servicios', 'enl', `aria-label="Cambiar servicios de ${esc(c.n)}"`) : ''}</p>`;

Object.assign(DLG, {
  servcan: (id, ci) => {
    const p = P(id), c = Cn(p, ci), g = grupo(p), de = c.sv.map(s => s.id), no = c.sv.map(s => [s, porQueNo(p, c, s)]).filter(x => x[1]), fijos = no.map(x => x[0].id), v0 = g ? c.v : p.precio, s0 = sugerido(de.filter(Sv)), cl = cobra(p);
    const mas = c.sv.filter(s => !serviciosVivos().some(z => z.id === s.id)), ids = () => [...new Set([...leeServ('u'), ...fijos])];
    return { t: `Servicios de ${c.n}`, s: 'Cada servicio agrega sus fases. Lo que ya está hecho se conserva.', ok: 'Guardar',
      h: selServ('u', de, 'Servicios', { fijos, mas }) + (no.length ? `<p class="nota">No se puede quitar ${esc(juntar(no.map(([s, q]) => `${s.n.toLowerCase()} (${q})`)))}.</p>` : '') + (cl ? campo('v', g ? 'Precio de esta canción' : 'Precio', `inputmode="numeric" data-plata value="${v0 ? plata(v0) : ''}"`) + '<p class="nota" id="n-sc"></p>' : ''),
      sync(f) { const l = ids(), z = sugerido(l.filter(Sv)), e = f.elements.v; if (!cl) return; const igual = l.length === de.length && l.every(i => de.includes(i)); if (!e.dataset.mano) e.value = igual ? v0 ? plata(v0) : '' : !z.sin.length && (!v0 || !s0.sin.length) ? plata(Math.max(0, v0 ? v0 + z.v - s0.v : z.v)) : v0 ? plata(v0) : ''; $('#n-sc').textContent = l.length ? notaPz(z) : ''; },
      go(d) {
        const p = P(id), c = Cn(p, ci), l = ids(), v = cl ? numero(d.get('v')) : 0; if (!l.length) throw 'Elige al menos un servicio.'; if (v0 && !v) throw 'Escribe el precio.';
        const ab = g ? abonadoC(p, c) + (v !== v0 ? regaloC(p, c) : 0) : 0, igual = l.length === de.length && l.every(i => de.includes(i)); if (igual && v === v0) return '';
        if (v && v < ab) throw `Esta canción ya tiene ${plata(ab)} entre abonos y cortesía.`;
        if (cl) cabePrecio(p, g ? p.precio + v - v0 : v);
        const z = igual ? c : conServicios(p, c, l); Object.assign(c, z); if (g) c.v = v;
        if (cl) { if (g) moverPrecio(p, v - v0, 'Cambio en las canciones'); else if (v !== p.precio) { p.precio = v; if (v0) p.motivo = 'Cambio de servicios'; } }
        if (!igual) anota(p, 'Proyecto', `${c.n} ahora lleva ${nomSv(c).toLowerCase()}.`);
        return igual ? 'Precio guardado' : `Servicios de ${c.n} guardados`;
      } };
  },
  cancion: id => { const p = P(id), cl = cobra(p), de = p.can.at(-1).sv.map(s => s.id).filter(i => serviciosVivos().some(s => s.id === i)); return { t: 'Agregar canción', s: cl && p.precio ? `Su precio se suma al total del ${nomTipo(p)}.` : '', ok: 'Agregar',
    h: campo('n', 'Nombre', 'required') + selServ('u', de.length ? de : deBase(), 'Servicios') + (cl ? campo('v', 'Precio de esta canción', 'inputmode="numeric" data-plata') + '<p class="nota" id="n-sc"></p>' : ''),
    sync(f) { const z = sugerido(leeServ('u')), e = f.elements.v; if (!cl) return; if (!e.dataset.mano) e.value = z.sin.length || !z.v ? '' : plata(z.v); $('#n-sc').textContent = notaPz(z); },
    go(d) { const p = P(id), l = leeServ('u'), n = d.get('n').trim(), v = cl ? numero(d.get('v')) : 0; if (!n) throw 'Escribe el nombre.'; if (!l.length) throw 'Elige al menos un servicio.'; if (cl && p.precio && !v) throw 'Escribe el precio de esta canción.'; const c = hacerCancion(p, n, l, v); p.can.push(c); if (cl) moverPrecio(p, v, 'Canción nueva'); U.can = c.id; return 'Canción agregada'; } }; },
  abono: (id, ci) => { const p = P(id), c = ci && Cn(p, ci), m = multi(p); return { t: `Abono a ${c ? c.n : p.n}`, s: !p.precio ? 'El precio está por definir. Puedes anotar el abono igual.' : m && !c ? `${artista(p)} debe ${plata(saldo(p))} de este ${nomTipo(p)}. Reparte el pago entre las canciones que quieras.` : `${artista(p)} debe ${plata(c ? restC(p, c) ?? saldo(p) : saldo(p))}${c ? ' de esta canción' : ' de este proyecto'}. Puede ser cualquier valor.`, ok: 'Guardar abono',
    h: filasPago(p, ci) + (!m && p.precio ? `<div class="acciones" style="margin-top:.6rem">${b('ponerv', `${p.id}|${Math.min(saldo(p), Math.round(cobro(p) / 2))}`, 'La mitad')}</div>` : '') + '<p class="nota" id="n-tot"></p>' + cMedio(),
    sync(f) { const t = totalPago(p); $('#n-tot').textContent = m && !c && t ? `En total: ${plata(t)}, con un solo comprobante.` : ''; $('#z-com').hidden = f.elements.m.value === 'Efectivo'; },
    go(d) { const p = P(id), l = leePago(p, d), [m, u] = leeMedio(d), r = codigo(); l.forEach(([c, v]) => abonar(p, v, m, u, r, c)); return `Abono guardado, código ${r}`; } }; },
  // Pago desde la ficha del cliente: se marca a qué proyecto va, o a varios, y dentro de un EP a cuáles canciones.
  abonocli: (g, pid) => { const l = porAbonar(g), uno = l.length === 1; return { t: `Pago de ${nom(G(g))}`, s: uno ? 'Solo tiene este proyecto por pagar.' : '¿A qué proyecto va? Puedes marcar varios y repartir el pago.', ok: 'Guardar pago',
    h: l.map(p => `<div class="regalo"><label class="w"><input type="checkbox" name="p" id="f-p${p.id}" value="${p.id}" ${uno || p.id === +pid ? 'checked' : ''}><span>${esc(p.n)}<i>${multi(p) ? `${mayus(nomTipo(p)).replace('Ep', 'EP')} de ${p.can.length} canciones. ` : ''}${p.precio ? `Debe ${plata(saldo(p))}` : 'Precio por definir'}${tarda(p) ? ', atrasado' : ''}</i></span></label><div id="z-v${p.id}" hidden>${filasPago(p)}</div></div>`).join('') + '<p class="nota" id="n-tot"></p>' + cMedio(),
    sync(f) { const si = l.filter(p => $('#f-p' + p.id).checked), t = suma(si, totalPago); l.forEach(p => { $('#z-v' + p.id).hidden = !si.includes(p); }); $('#n-tot').textContent = t && (si.length > 1 || si.some(multi)) ? `En total: ${plata(t)}, con un solo comprobante.` : ''; $('#z-com').hidden = f.elements.m.value === 'Efectivo'; },
    go(d) {
      const si = d.getAll('p').map(P); if (!si.length) throw 'Marca a qué proyecto va el pago.';
      const l = si.flatMap(p => leePago(p, d).map(([c, v]) => [p, c, v])), [m, u] = leeMedio(d), r = codigo(); l.forEach(([p, c, v]) => abonar(p, v, m, u, r, c));
      return `Pago a ${juntar(si.map(p => p.n))} guardado, código ${r}`;
    } }; },
  abonode: (id, a) => { const p = P(id), z = p.abonos.find(o => o.id === +a); return { t: '¿Para cuál canción es?', s: `Abono de ${plata(z.v)}, código ${z.r}.`, ok: 'Guardar', h: elige('c', 'Canción', [[0, `Al ${nomTipo(p)} en general`], ...p.can.map(c => [c.id, c.n])], z.c || 0),
    go(d) { const p = P(id), z = p.abonos.find(o => o.id === +a), ci = +d.get('c'), c = ci && Cn(p, ci); if (ci === (z.c || 0)) return ''; if (c && c.v) { const q = c.v - regaloC(p, c) - abonadoC(p, c); if (z.v > q) throw `A ${c.n} solo le faltan ${plata(Math.max(0, q))}.`; } z.c = ci; return c ? `El abono quedó en ${c.n}` : `El abono quedó en el ${nomTipo(p)} en general`; } }; },
});
Object.assign(A, {
  svtodas: k => { const ids = leeServ(k); $$('#z-porcan .selsv').forEach((z, i) => { const pc = $('#f-pc' + i); if (pc) pc.checked = esCompleta(ids); $$(`#z-sv${i} input`).forEach(e => { e.checked = ids.includes(e.value); }); }); $('#f-n').dispatchEvent(new Event('input', { bubbles: true })); },
});

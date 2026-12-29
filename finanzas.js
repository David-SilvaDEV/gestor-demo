// Finanzas: caja, cobros, pagos, gastos, historial, y servicios con sus precios.
// Los abonos, los pagos al equipo y los gastos de un proyecto viven en el proyecto. Aquí solo se leen, para que nunca haya dos cifras distintas.
const F = () => S.fin;
const bajo = t => t[0].toLowerCase() + t.slice(1);
const CATS = { fijo: 'Gastos fijos', sue: 'Sueldos', oca: 'Ocasionales', inv: 'Inversiones', rel: 'Relaciones y promoción', art: 'Artistas de Deities', pro: 'De proyectos', deu: 'Compras a cuotas' };
const MEDPAGO = ['Transferencia', 'Nequi', 'Efectivo'], BOL = 'Mi bolsillo', CAJA = 'Compañía';
const conSigno = n => (n < 0 ? '-' : '') + plata(Math.abs(n));

/* Meses */
const ymDe = f => f.slice(0, 7), masYm = (ym, n) => { const [y, m] = ym.split('-'); return aF(new Date(y, m - 1 + n, 1)).slice(0, 7); };
const difYm = (a, z) => { const [y, m] = a.split('-'), [Y, M] = z.split('-'); return (Y - y) * 12 + (M - m); };
const mesLargo = ym => { const [y, m] = ym.split('-'); return MESES[m - 1] + (y === iso().slice(0, 4) ? '' : ` de ${y}`); };
const esteMes = () => ymDe(iso());

/* Servicios */
const serviciosVivos = () => S.serv.filter(s => !s.x && !s.de), Sv = id => S.serv.find(s => s.id === id);
const costoSv = s => s.de ? suma(s.de.map(Sv).filter(Boolean), z => z.c) : s.c;
// Precio según lo elegido: primero el paquete más grande que quepa, y lo demás se suma por separado.
function sugerido(ids) {
  let q = [...ids], v = 0; const paq = [], sin = [], c = suma(q.map(Sv).filter(Boolean), s => s.c);
  S.serv.filter(s => s.de && !s.x && s.v).sort((a, z) => z.de.length - a.de.length).forEach(s => { if (s.de.every(d => q.includes(d))) { v += s.v; paq.push(s.n); q = q.filter(d => !s.de.includes(d)); } });
  q.map(Sv).filter(Boolean).forEach(s => s.v ? v += s.v : sin.push(s.n.toLowerCase()));
  return { v, c, sin, paq: paq.length && !q.length ? `l precio de ${paq[0].toLowerCase()}` : '' };
}
// Lo que le toca a alguien del equipo por las fases que tiene en un proyecto.
const costoDe = (p, w) => suma(p.sv || [], s => s.c && s.k.some(k => p.can.some(c => c.f.some(f => f.k === k && f.enc.includes(w)))) ? s.c * p.can.length : 0);

/* Deudas sueltas, que no son de un proyecto */
const deudas = dir => F().deudas.filter(d => d.dir === dir && !d.x), saldoD = d => Math.max(0, d.v - suma(d.pag, a => a.v));
const deudasDe = g => deudas('favor').filter(d => d.g === g.id);
const quienD = d => d.g && G(d.g) ? nom(G(d.g)) : d.q;

/* Artistas propios: los que asume la disquera o el dueño. La clave es el número de su ficha; 0 es el dueño como artista. */
const invierte = p => ['Disquera', 'Propio'].includes(p.asume);
const nomArt = k => +k ? nom(G(k)) || 'Artista' : PROPIO;
const artistas = () => [...new Set([...S.pro.filter(invierte).map(p => String(p.cli || 0)), ...S.gente.filter(g => g.cli && g.e === 'sello').map(g => String(g.id)), ...F().gastos.filter(g => g.art).map(g => g.art)])];
const TIPART = ['Fotos y video', 'Promoción', 'Transporte', 'Vestuario', 'Otro'];

/* Movimientos: todo lo que entró y salió, sin guardarlo dos veces. bol = 1 si lo puso el dueño de su bolsillo y no tocó la caja. */
function movs() {
  const l = [], pon = (tipo, f, v, n, s, m, o = {}) => l.push({ tipo, f, v, n, s, m, ...o });
  for (const p of S.pro) {
    const x = `irpagos:${p.id}`, art = invierte(p) ? String(p.cli || 0) : undefined;
    p.abonos.forEach(a => pon('cliente', a.f, a.v, artista(p), p.n, a.m, { x, nul: a.x, r: a.r, rec: `p|${p.id}|${a.id}`, g: p.cli, u: a.u }));
    p.pagos.forEach((z, i) => z.hs.forEach((h, j) => pon('equipo', h.f, -h.v, W(z.w).n, p.n, h.m, { x, w: z.w, pid: p.id, art, can: h.c, bol: h.o === BOL, dev: h.dev, ref: `h|${p.id}|${i}|${j}` })));
    p.gastos.forEach((g, i) => pon('gasto', g[3], -g[1], g[0], p.n, g[5], { x, cat: 'pro', pid: p.id, art, can: g[6], bol: g[2] === BOL, dev: g[4], ref: `p|${p.id}|${i}` }));
  }
  F().trab.forEach(z => z.hs.forEach((h, j) => pon('equipo', h.f, -h.v, W(z.w).n, z.n, h.m, { x: `verequipo:${z.w}`, w: z.w, bol: h.o === BOL, dev: h.dev, ref: `t|${z.id}|${j}` })));
  F().gastos.forEach(g => pon('gasto', g.f, -g.v, g.n, g.cat === 'rel' ? [g.con, g.para].filter(Boolean).join(', ') : g.cat === 'art' ? nomArt(g.art) : CATS[g.cat], g.m, { x: `vergasto:${g.id}`, cat: g.cat, w: g.w, art: g.art, sub: g.sub, bol: g.o === BOL, dev: g.dev, nul: g.x, ref: `g|${g.id}` }));
  const NM = { ingreso: 'Otro ingreso', aporte: 'Pusiste dinero en la caja', retiro: 'Tomaste para ti', devol: 'La caja te devolvió', ajuste: 'Ajuste de caja' };
  F().mov.forEach(m => pon(m.tipo, m.f, ['retiro', 'devol'].includes(m.tipo) ? -m.v : m.v, m.tipo === 'ingreso' ? nom(G(m.g)) || m.q || m.n : NM[m.tipo], m.n, m.m, { x: `vermov:${m.id}`, nul: m.x, r: m.r, rec: m.r && `m|${m.id}`, g: m.g, dev: m.dev, ref: `m|${m.id}` }));
  F().deudas.forEach(d => {
    const s = d.dir === 'favor' ? 1 : -1, x = `verdeuda:${d.id}`;
    if (d.caja) pon('prestamo', d.f, -s * d.v, s > 0 ? `Le prestaste a ${quienD(d)}` : `Te prestó ${quienD(d)}`, d.n, d.m, { x, nul: d.x });
    d.pag.forEach((a, i) => pon(d.caja ? 'prestamo' : s > 0 ? 'ingreso' : 'gasto', a.f, s * a.v, s > 0 ? `Pagó ${quienD(d)}` : `Le pagaste a ${quienD(d)}`, d.n, a.m, { x, nul: d.x, g: s > 0 ? d.g : 0, cat: 'deu', bol: a.o === BOL, dev: a.dev, ref: `d|${d.id}|${i}` }));
  });
  return l.sort((a, z) => z.f.localeCompare(a.f));
}
const vivos = () => movs().filter(m => !m.nul);
const caja = (ef, l = vivos()) => (ef === undefined ? F().ini.c + F().ini.e : ef ? F().ini.e : F().ini.c) + suma(l.filter(m => !m.bol && (ef === undefined || (m.m === 'Efectivo') === ef)), m => m.v);

/* Resumen de un mes. Los préstamos, los retiros y lo que pones no cuentan como ganancia ni como gasto. */
function delMes(ym, l = vivos()) {
  const d = l.filter(m => ymDe(m.f) === ym), t = f => suma(d.filter(f), m => m.v);
  const entro = t(m => ['cliente', 'ingreso'].includes(m.tipo)), equipo = -t(m => m.tipo === 'equipo'), cat = Object.keys(CATS).map(k => [k, -t(m => m.tipo === 'gasto' && m.cat === k)]).filter(x => x[1]);
  const costo = equipo + suma(cat, x => x[1]);
  return { entro, equipo, cat, costo, queda: entro - costo, tuyo: -t(m => m.bol), retiro: -t(m => m.tipo === 'retiro'), propio: entro - equipo - (cat.find(x => x[0] === 'pro')?.[1] || 0) };
}

/* Gastos fijos */
const Fx = id => F().fijos.find(x => x.id === +id), parteDe = x => Math.round(x.v * x.pct / 100);
const venceEn = (x, ym) => { const n = difYm(ymDe(x.base), ym); if (n < 0 || n % x.cada) return ''; const [y, m] = ym.split('-'); return `${ym}-${String(Math.min(+x.base.slice(8), new Date(y, m, 0).getDate())).padStart(2, '0')}`; };
const cubierto = (x, ym) => (x.sal || []).includes(ym) || F().gastos.some(g => !g.x && g.fijo === x.id && g.ym === ym);
const porVencer = (dias = 30) => F().fijos.filter(x => !x.x).flatMap(x => [-3, -2, -1, 0, 1, 2].map(n => masYm(esteMes(), n)).map(ym => ({ x, ym, f: venceEn(x, ym) }))).filter(o => o.f && o.f <= iso(dias) && !cubierto(o.x, o.ym)).sort((a, z) => a.f.localeCompare(z.f));
// Los sueldos solo los ve el dueño; cada trabajador ve el suyo en Mis pagos.
const veFijo = x => R().caja || !x.w;
const fijosMes = () => Math.round(suma(F().fijos.filter(x => !x.x && veFijo(x)), x => parteDe(x) / x.cada));
const plazo = f => { const n = Math.round((deF(f) - deF(iso())) / DIA); return n < -1 ? `Venció hace ${-n} días` : n === -1 ? 'Venció ayer' : n === 0 ? 'Vence hoy' : n === 1 ? 'Vence mañana' : `Vence en ${n} días`; };

/* Quién debe a quién */
const tarda = p => estPro(p) === 'ok' || (p.due && p.due < iso());
function porCobrar() {
  const l = S.pro.filter(p => cobra(p) && p.precio && saldo(p)).map(p => { const a = p.abonos.filter(a => !a.x).map(a => a.f).sort().pop(); return { ref: `p|${p.id}`, q: artista(p), n: p.n, v: saldo(p), e: tarda(p) ? 'tarde' : a ? 'proc' : 'espera', s: tarda(p) ? (estPro(p) === 'ok' ? 'Ya está terminado' : `Se entregaba el ${fecha(p.due)}`) : a ? `Último abono: ${hace(a).toLowerCase()}` : 'Sin abonos todavía', p }; });
  deudas('favor').filter(saldoD).forEach(d => l.push({ ref: `d|${d.id}`, q: quienD(d), n: d.n, v: saldoD(d), e: d.ven && d.ven < iso() ? 'tarde' : 'proc', s: d.ven ? plazo(d.ven) : `Desde el ${fecha(d.f)}`, d }));
  const o = ['tarde', 'espera', 'proc']; return l.sort((a, z) => o.indexOf(a.e) - o.indexOf(z.e) || z.v - a.v);
}
const teDeben = () => suma(porCobrar(), x => x.v);
// Un trabajo suelto se trata como un proyecto con id 0.
const pagosDe = w => [...S.pro.flatMap(p => p.pagos.map((x, i) => ({ ...x, pr: p, i }))), ...F().trab.map(x => ({ ...x, pr: { id: 0, n: x.n, can: [] }, i: x.id }))].filter(x => !w || x.w === +w);
const sueldosVencidos = w => porVencer(0).filter(o => o.x.w && (!w || o.x.w === +w));
const alEquipo = () => suma(pagosDe(), x => Math.max(0, x.v - x.p)) + suma(sueldosVencidos(), o => o.x.v);
// Todo lo de un trabajador, sea fijo o por prestación de servicios.
function deTrabajador(w) {
  const l = pagosDe(w), sue = F().gastos.filter(g => g.w === +w && !g.x), fijo = F().fijos.find(x => x.w === +w && !x.x), ven = sueldosVencidos(w);
  const hs = [...l.flatMap(x => x.hs.map(h => ({ ...h, n: x.pr.n }))), ...sue.map(g => ({ v: g.v, f: g.f, m: g.m || 'Transferencia', n: `Sueldo de ${mesLargo(g.ym)}` }))].sort((a, z) => z.f.localeCompare(a.f));
  return { l, fijo, ven, hs, recibido: suma(hs, h => h.v), falta: suma(l, x => x.v - x.p) + suma(ven, o => o.x.v) };
}
// Lo que el dueño ha puesto de su bolsillo. Solo es deuda del estudio lo que él marque.
const puestos = () => vivos().filter(m => m.bol || m.tipo === 'aporte');
const teDebeEstudio = () => Math.max(0, suma(puestos().filter(m => m.dev), m => Math.abs(m.v)) - suma(F().mov.filter(m => m.tipo === 'devol' && !m.x), m => m.v));
const debesTodo = () => alEquipo() + suma(deudas('contra'), saldoD) + teDebeEstudio();
const llegoPor = g => { const x = R().dinero && F().gastos.find(x => !x.x && x.cli === g.id); return x ? `${x.n} con ${x.con}` : ''; };
const pagadoPor = g => suma(vivos().filter(m => m.g === g && ['cliente', 'ingreso'].includes(m.tipo)), m => m.v);

/* Piezas */
const ICOM = { cliente: PAGO.parte[1], ingreso: I.mas, aporte: I.mas, equipo: '<circle cx="12" cy="8" r="3.500"/><path d="M5 20c.500-3.700 3-5.500 7-5.500s6.500 1.800 7 5.500"/>', gasto: O + '<path d="M8 12h8"/>', retiro: O + '<path d="M8 12h8"/>', devol: O + '<path d="M8 12h8"/>', prestamo: '<path d="M4 9h15l-3.500-3.500M20 15H5l3.500 3.500"/>', ajuste: O + '<path d="M8 10h8M8 14h8"/>' };
const filaMov = m => `<li class="${m.nul ? 'nul' : ''}"><button class="deper mov" data-a="irmov" data-x="${m.x}"><span class="bola c-${m.v > 0 ? 'ok' : 'pend'}">${svg(ICOM[m.tipo])}</span><span><b>${esc(m.n)}</b><i>${esc([m.s, m.nul ? 'anulado' : m.bol ? deBol() : m.m === 'Sin especificar' ? '' : m.m?.toLowerCase()].filter(Boolean).join(', '))}</i></span><span class="der"><b class="${m.v > 0 ? 'mas' : ''}">${m.v > 0 ? '+' : '-'}${plata(Math.abs(m.v))}</b><i>${fecha(m.f)}</i></span></button></li>`;
const deBol = () => R().caja ? 'de tu bolsillo' : `lo puso ${W(1).n}`;
const verHist = (k, t = 'Ver historial') => R().caja ? b('hist', k, t, 'enl') : '';
const dato = (t, v, s, a) => `<${a ? `button data-a="ftab" data-x="${a}"` : 'div'} class="dato"><span>${t}</span><b>${v}</b><i>${s}</i></${a ? 'button' : 'div'}>`;
const seccion = (t, bt, nota, h) => `<section><div class="sub"><h2>${t}</h2>${bt || ''}${nota ? `<p>${nota}</p>` : ''}</div>${h}</section>`;
const medidor = (n, e) => `<span class="barrap c-${e}"><i style="width:${Math.max(0, Math.min(100, n))}%"></i></span>`;

/* Pantalla */
const FTABS = () => R().caja ? ['Resumen', 'Cobrar', 'Pagar', 'Gastos', 'Artistas', 'Historial', 'Precios'] : ['Cobrar', 'Gastos', 'Precios', 'Mis pagos'];
function finanzas() {
  if (R().propias) return cabeza() + `<div class="cab"><h1>Mis pagos</h1></div><div class="hoja fin1">${historialEquipo(U.yo)}</div>`;
  const l = FTABS(), t = l.includes(U.ftab) ? U.ftab : l[0];
  return cabeza() + `<div class="cab"><h1>Finanzas</h1>${b('finmas', '', svg(I.mas) + 'Anotar', 'btn lleno')}</div>
  <div class="estados ftabs" role="group" aria-label="Secciones de Finanzas">${l.map(x => `<button data-a="ftab" data-x="${x}" aria-pressed="${x === t}">${x}</button>`).join('')}</div>
  <div class="hoja fin1">${{ Resumen: fResumen, Cobrar: fCobrar, Pagar: fPagar, Gastos: fGastos, Artistas: fArtistas, Historial: fHistorial, Precios: fPrecios, 'Mis pagos': () => historialEquipo(U.yo) }[t]()}</div>`;
}
function fResumen() {
  const l = vivos(), c = caja(undefined, l), ym = esteMes(), m = delMes(ym, l), meta = fijosMes(), falta = Math.max(0, meta - m.propio), eq = alEquipo(), pc = porCobrar(), tarde = pc.filter(x => x.e === 'tarde').length;
  const meses = [-5, -4, -3, -2, -1, 0].map(n => masYm(ym, n)), datos = meses.map(x => delMes(x, l)), tope = Math.max(1, ...datos.flatMap(d => [d.entro, d.costo])), sel = meses.includes(U.fmes) ? U.fmes : ym, d = datos[meses.indexOf(sel)];
  const f = (t, v, cl = '') => `<div class="${cl}"><dt>${t}</dt><dd>${v}</dd></div>`;
  return `<section class="datos4">${dato('En caja', conSigno(c), `${conSigno(caja(false, l))} en cuenta, ${conSigno(caja(true, l))} en efectivo`, 'Historial')}${dato('Te deben', plata(teDeben()), tarde ? `${cuenta(tarde, 'cobro atrasado', 'cobros atrasados')}` : cuenta(pc.length, 'cobro pendiente', 'cobros pendientes'), 'Cobrar')}
    ${dato('Debes', plata(debesTodo()), eq ? `${plata(eq)} son del equipo` : 'Nada al equipo', 'Pagar')}${dato(`Falta para ${mesLargo(ym)}`, falta ? plata(falta) : 'Cubierto', `Gastos fijos: ${plata(meta)}`, 'Gastos')}</section>
  <section class="gen"><div><b>${c - eq >= 0 ? `Libre en caja: ${plata(c - eq)}` : `Faltan ${plata(eq - c)} para pagarle a todo el equipo`}</b><span class="suave">Lo que queda en caja después de apartar lo del equipo</span></div>${medidor(100 * (c - eq) / (c || 1), 'ok')}
    <div><b>${falta ? `${mayus(mesLargo(ym))}: vas en ${Math.max(0, Math.round(100 * m.propio / (meta || 1)))} %` : `${mayus(mesLargo(ym))} ya está cubierto`}</b><span class="suave">Lo que te dejaron las producciones contra los gastos fijos</span></div>${medidor(100 * m.propio / (meta || 1), falta ? 'espera' : 'ok')}</section>
  ${seccion('Mes a mes', '', 'Toca un mes para ver el detalle.', `<div class="gen meses"><p class="ley"><span class="k1">Entró</span><span class="k2">Costó</span></p><div class="bars" role="group" aria-label="Meses">${meses.map((x, i) => `<button data-a="fmes" data-x="${x}" aria-pressed="${x === sel}" title="Entró ${plata(datos[i].entro)}, costó ${plata(datos[i].costo)}" aria-label="${mesLargo(x)}: entró ${plata(datos[i].entro)}, costó ${plata(datos[i].costo)}"><span><i class="k1" style="height:${100 * datos[i].entro / tope}%"></i><i class="k2" style="height:${100 * datos[i].costo / tope}%"></i></span>${MES[+x.slice(5) - 1]}</button>`).join('')}</div>
    <h3>${mayus(mesLargo(sel))}</h3><dl>${f('Entró', plata(d.entro))}${d.equipo ? f('Pagos al equipo', '-' + plata(d.equipo)) : ''}${d.cat.map(([k, v]) => f(CATS[k], '-' + plata(v))).join('')}${f(d.queda < 0 ? 'Faltó' : 'Quedó', plata(Math.abs(d.queda)), 'total')}</dl>${d.tuyo ? `<p class="nota">De esos gastos, ${plata(d.tuyo)} salieron de tu bolsillo.</p>` : ''}${d.retiro ? `<p class="nota">Tomaste ${plata(d.retiro)} para ti.</p>` : ''}</div>`)}
  ${seccion('Ganancia por canción', '', 'Lo que paga el cliente menos equipo y gastos del proyecto. No incluye los gastos fijos.', `<ul class="lista">${S.pro.filter(p => cobra(p) && p.precio).map(p => { const q = cobro(p) - costo(p), n = p.can.length; return `<li><button class="deper" data-a="irmov" data-x="irpagos:${p.id}"><b>${esc(p.n)}</b><b class="der ${q < 0 ? 'menos' : ''}">${conSigno(q)}</b><span class="suave">${n > 1 ? `${n} canciones, ${conSigno(Math.round(q / n))} por cada una. ` : ''}${plata(cobro(p))} menos ${plata(costo(p))}${saldo(p) ? `. Faltan por cobrar ${plata(saldo(p))}` : ''}</span></button></li>`; }).join('') || '<li>Todavía no hay proyectos con precio.</li>'}</ul>`)}`;
}
function fCobrar() {
  const l = porCobrar(), q = norm(U.fq), rec = vivosR().filter(m => !q || norm(`${m.r} ${m.n} ${m.s}`).includes(q));
  return seccion(R().caja ? 'Te deben' : 'Cobros pendientes', `<b>${plata(teDeben())}</b>`, '', l.length ? `<ul class="lista">${l.map(x => `<li class="tinte c-${x.e}"><b>${esc(x.q)}</b><b class="der">${plata(x.v)}</b><span class="suave ancho">${esc(x.n)}</span><span class="est ancho c-${x.e}">${ico(x.e)}${esc(x.s)}</span><span class="acciones ancho">${b('dlg', `cobrar|${x.ref}`, 'Escribir por WhatsApp')}${b('dlg', x.p ? `abono|${x.p.id}` : `pagodeuda|${x.d.id}`, 'Anotar pago')}${b('irmov', x.p ? `irpagos:${x.p.id}` : `verdeuda:${x.d.id}`, x.p ? 'Ver proyecto' : 'Ver deuda', 'enl')}</span></li>`).join('')}</ul>` : nada('Nadie debe nada ahora.')) +
  seccion('Recibos', '', 'Cada pago recibido tiene su código. Un código no se repite, ni siquiera si el pago se anula.', `<div class="busca">${svg(I.busca)}<input class="campo" data-q="fq" type="search" placeholder="Código, cliente o proyecto" aria-label="Buscar recibos" value="${esc(U.fq)}"></div>${rec.length ? `<ul class="lista">${rec.slice(0, q || U.frec ? 200 : 6).map(filaRec).join('')}</ul>${!q && !U.frec && rec.length > 6 ? b('vertodo', 'frec', `Ver los ${rec.length} recibos`) : ''}` : nada('Ningún recibo coincide.')}`);
}
// Un recibo repartido sale una sola vez, con todos sus proyectos.
const vivosR = () => Object.values(movs().filter(m => m.r).reduce((o, m) => { const y = o[m.r]; if (y) { y.v += m.v; y.s += `, ${m.s}`; } else o[m.r] = { ...m }; return o; }, {})).sort((a, z) => z.r.localeCompare(a.r));
const filaRec = m => `<li class="${m.nul ? 'nul' : ''}"><button class="deper" data-a="recibo" data-x="${m.rec}"><b>${esc(m.n)}</b><b class="der">${plata(m.v)}</b><span class="suave">${m.r}, ${esc(m.s)}, ${fecha(m.f)}${m.nul ? ', anulado' : ''}</span></button></li>`;
const PASOS = 6, corte = (l, k) => l.slice(0, U[k] ? 500 : PASOS), masDe = (l, k) => !U[k] && l.length > PASOS ? b('vertodo', k, `Ver los ${l.length}`) : '';
function fPagar() {
  const eq = pagosDe().filter(x => x.p < x.v), con = deudas('contra').filter(saldoD), pu = puestos(), dd = teDebeEstudio();
  return seccion('Trabajadores', b('dlg', 'trabajador', svg(I.mas) + 'Agregar'), 'Toca a alguien para ver su historial de pagos.', `<ul class="lista">${EQUIPO.filter(w => w.id !== 1).map(w => { const t = deTrabajador(w.id); return `<li><button class="deper" data-a="verequipo" data-x="${w.id}"><b>${esc(w.n)}</b><b class="der">${t.falta ? plata(t.falta) : 'Al día'}</b><span class="suave">${t.fijo ? `Fijo, ${plata(t.fijo.v)} al mes` : 'Por prestación de servicios'}. Ha recibido ${plata(t.recibido)}</span></button></li>`; }).join('')}</ul>`)
  + (sueldosVencidos().length ? seccion('Sueldos por pagar', '', '', `<ul class="lista">${sueldosVencidos().map(({ x, ym, f }) => `<li class="tinte c-tarde"><b>${esc(W(x.w).n)}</b><b class="der">${plata(x.v)}</b><span class="est c-tarde ancho">${ico('tarde')}${plazo(f)}</span><span class="acciones ancho">${b('dlg', `pagarfijo|${x.id}|${ym}`, 'Anotar pago')}</span></li>`).join('')}</ul>`) : '')
  + seccion('Trabajos por pagar', b('dlg', 'trabajo', 'Acordar un trabajo'), 'Prestación de servicios: la mitad al empezar y la mitad al terminar.', (eq.length ? `<ul class="lista">${eq.map(x => { const fin = x.pr.id && estPro(x.pr) === 'ok'; return `<li class="tinte c-${fin ? 'tarde' : x.p ? 'proc' : 'pend'}"><b>${W(x.w).n}</b><b class="der">${plata(x.v - x.p)}</b><span class="suave ancho">${esc(x.pr.n)}. ${x.p ? `Ya recibió ${plata(x.p)} de ${plata(x.v)}` : `No ha recibido nada de ${plata(x.v)}`}${fin ? ', y el proyecto ya terminó' : ''}</span><span class="acciones ancho">${b('dlg', `pagar|${x.pr.id}|${x.i}`, `Pagar ${plata(cuota(x))}`)}${x.pr.id ? b('irmov', `irpagos:${x.pr.id}`, 'Ver proyecto', 'enl') : ''}</span></li>`; }).join('')}</ul>` : nada('No hay trabajos por pagar.'))
)
  + seccion('Otras deudas', b('dlg', 'deuda|contra', 'Anotar deuda'), 'Compras a cuotas o dinero que te prestaron para el estudio.', con.length ? `<ul class="lista">${con.map(d => { const e = d.ven && d.ven < iso() ? 'tarde' : d.ven && d.ven <= iso(5) ? 'espera' : 'pend'; return `<li class="tinte c-${e}"><b>${esc(quienD(d))}</b><b class="der">${plata(saldoD(d))}</b><span class="suave ancho">${esc(d.n)}${d.ven ? `. ${plazo(d.ven)}` : ''}</span><span class="acciones ancho">${b('dlg', `pagodeuda|${d.id}`, 'Anotar pago')}${b('verdeuda', d.id, 'Ver deuda', 'enl')}</span></li>`; }).join('')}</ul>` : nada('No hay otras deudas.')) 
  + seccion('Puesto por ti', `<b>${plata(suma(pu, m => Math.abs(m.v)))}</b>`, 'Lo que has pagado de tu bolsillo. No es una deuda del estudio, salvo lo que tú marques.', `<div class="gen dev1"><div><b>El estudio te debe ${plata(dd)}</b><span class="acciones">${dd ? b('dlg', 'movi|devol', 'Devolverme dinero') : ''}${verHist('Personal')}</span></div></div>${pu.length ? `<ul class="lista">${corte(pu, 'fpu').map(m => `<li><b>${esc(m.n)}</b><span class="der">${plata(Math.abs(m.v))}</span><span class="suave">${esc([m.s, fecha(m.f)].filter(Boolean).join(', '))}</span>${b('devo', m.ref, m.dev ? 'Me lo devuelve' : 'No se devuelve', 'btn ch hueco devo', `aria-pressed="${!!m.dev}"`)}</li>`).join('')}</ul>${masDe(pu, 'fpu')}` : nada('No has puesto dinero de tu bolsillo.')}`);
}
const navMes = ym => `<div class="calnav">${b('fmover', -1, svg(I.izq), 'icono', 'aria-label="Mes anterior"')}<h2 aria-live="polite">${mayus(mesLargo(ym))}</h2>${b('fmover', 1, svg(I.der), 'icono', `aria-label="Mes siguiente" ${ym >= esteMes() ? 'disabled' : ''}`)}</div>`;
function fGastos() {
  const r = R(), pv = porVencer(20).filter(o => veFijo(o.x)), ac = F().fijos.filter(x => !x.x && veFijo(x)), qu = F().fijos.filter(x => x.x && veFijo(x)), ym = U.fmes && U.fmes <= esteMes() ? U.fmes : esteMes();
  const rel = F().gastos.filter(g => g.cat === 'rel' && !g.x).sort((a, z) => z.f.localeCompare(a.f)), relM = suma(rel.filter(g => ymDe(g.f) === ym), g => g.v), T = F().tope;
  const l = movs().filter(m => m.tipo === 'gasto' && ymDe(m.f) === ym && (r.caja || !['rel', 'art', 'sue', 'deu'].includes(m.cat))), tot = -suma(l.filter(m => !m.nul), m => m.v);
  return seccion('Por pagar pronto', '', '', pv.length ? `<ul class="lista">${pv.map(({ x, ym, f }) => { const e = f < iso() ? 'tarde' : f <= iso(3) ? 'espera' : 'pend'; return `<li class="tinte c-${e}"><b>${esc(x.n)}</b><b class="der">${plata(parteDe(x))}</b><span class="est c-${e} ancho">${ico(e)}${plazo(f)}, ${fecha(f)}</span><span class="acciones ancho">${b('dlg', `pagarfijo|${x.id}|${ym}`, 'Anotar pago')}${b('saltar', `${x.id}|${ym}`, 'Esta vez no se pagó', 'enl')}</span></li>`; }).join('')}</ul>` : nada('Nada por pagar en los próximos días.'))
  + seccion('Gastos fijos', b('dlg', 'fijo', svg(I.mas) + 'Agregar'), `Al estudio le tocan ${plata(fijosMes())} al mes, contando la parte mensual de lo que se paga por año.`, `<ul class="lista">${ac.map(x => `<li><button class="deper" data-a="dlg" data-x="${x.w ? 'sueldo' : 'fijo'}|${x.id}"><b>${esc(x.n)}</b><b class="der">${plata(parteDe(x))}</b><span class="suave">${x.tipo}, ${x.cada === 12 ? 'cada año' : 'cada mes'}${x.pct < 100 ? `. ${x.pct} % de ${plata(x.v)}` : ''}</span></button></li>`).join('') || '<li>Agrega la luz, el internet o una suscripción.</li>'}</ul>${qu.length ? `<details class="quit"><summary>Ya no se pagan (${qu.length})</summary><ul class="lista">${qu.map(x => `<li><b>${esc(x.n)}</b>${b('volverfijo', x.id, 'Volver a activar', 'enl')}</li>`).join('')}</ul></details>` : ''}`)
  + `<section>${navMes(ym)}<div class="sub"><h2>Gastos del mes</h2><b>${plata(tot)}</b></div>${l.length ? `<ul class="lista">${l.map(filaMov).join('')}</ul>` : nada('Sin gastos este mes.')}<div class="acciones hs">${b('dlg', 'gastar|oca', svg(I.mas) + 'Agregar gasto')}${verHist('Gastos')}${verHist('Inversiones', 'Historial de inversiones')}</div></section>`
  + (r.caja ? seccion(CATS.rel, b('dlg', 'gastar|rel', 'Agregar'), 'Salidas y reuniones con personas del medio.', `<div class="gen"><div><b>${plata(relM)} en ${mesLargo(ym)}</b><span class="suave">${T ? `Tope: ${plata(T)}` : 'Sin tope mensual'} ${b('dlg', 'tope', 'Cambiar', 'enl', 'aria-label="Cambiar el tope mensual"')}</span></div>${T ? medidor(100 * relM / T, relM > T ? 'tarde' : relM > T * .8 ? 'espera' : 'ok') : ''}</div>${rel.length ? `<ul class="lista">${corte(rel, 'frel').map(g => `<li><b>${esc(g.n)}${g.con ? ` con ${esc(g.con)}` : ''}</b><span class="der">${plata(g.v)}</span><span class="suave">${esc(g.para)}</span><span class="der suave">${fecha(g.f)}</span>${G(g.cli) ? `<span class="est c-ok ancho">${ico('ok')}<span>De ahí salió ${esc(nom(G(g.cli)))}, que ha pagado ${plata(pagadoPor(g.cli))}</span></span>` : `<span class="ancho">${b('dlg', `unircli|${g.id}`, 'Salió un cliente de ahí', 'enl')}</span>`}</li>`).join('')}</ul>${masDe(rel, 'frel')}` : nada('Todavía no hay salidas anotadas.')}`) : '');
}
/* Inversión en los artistas propios, de mayor a menor */
function deArtista(k) {
  const l = vivos().filter(m => m.art === k && m.v < 0), t = f => -suma(l.filter(f), m => m.v), tipos = {};
  l.forEach(m => { const n = m.tipo === 'equipo' ? 'Pagos al equipo' : m.cat === 'pro' ? 'Gastos de sus proyectos' : m.sub; tipos[n] = (tipos[n] || 0) - m.v; });
  const ps = S.pro.filter(p => invierte(p) && String(p.cli || 0) === k);
  return { k, l, total: t(() => 1), tuyo: t(m => m.bol), falta: suma(ps.flatMap(p => p.pagos), x => x.v - x.p), tipos: Object.entries(tipos).sort((a, z) => z[1] - a[1]), ps: ps.map(p => ({ p, v: t(m => m.pid === p.id), can: p.can.map(c => [c.n, t(m => m.pid === p.id && m.can === c.id)]).filter(x => x[1]), todo: t(m => m.pid === p.id && !p.can.some(c => c.id === m.can)) })) };
}
function fArtistas() {
  const l = artistas().map(deArtista).sort((a, z) => z.total - a.total), mx = Math.max(1, ...l.map(a => a.total)), sel = l.find(a => a.k === U.fart) || l[0], fil = (t, v, cl = '') => `<div class="${cl}"><dt>${t}</dt><dd>${plata(v)}</dd></div>`;
  if (!l.length) return nada('Todavía no hay artistas de Deities.');
  return seccion('Inversión en artistas', b('dlg', 'gastar|art', svg(I.mas) + 'Agregar inversión'), 'Lo que ya se pagó por los artistas de Deities, de mayor a menor. Toca uno para ver el detalle.', `<div class="grupo">${l.map((a, i) => `<button class="arti" data-a="fart" data-x="${a.k}" aria-pressed="${a === sel}"><span>${i + 1}</span><b>${esc(nomArt(a.k))}</b><b>${plata(a.total)}</b><span class="barrap k2"><i style="width:${100 * a.total / mx}%"></i></span></button>`).join('')}</div>`)
  + seccion(esc(nomArt(sel.k)), +sel.k ? b('ficha', sel.k, 'Abrir ficha', 'enl') : '', '', `<div class="cifras gen"><div><span>Puso el estudio</span><b>${plata(sel.total - sel.tuyo)}</b></div><div><span>Pusiste tú</span><b>${plata(sel.tuyo)}</b></div><div><span>Falta pagar</span><b>${plata(sel.falta)}</b></div></div>
    ${sel.tipos.length ? `<div class="gen"><h3>En qué se fue</h3><dl>${sel.tipos.map(([t, v]) => fil(esc(t), v)).join('')}</dl></div>` : ''}${sel.ps.map(x => `<div class="gen"><div><h3>${esc(x.p.n)}</h3>${b('irmov', `irpagos:${x.p.id}`, 'Ver proyecto', 'enl')}</div><dl>${x.can.map(([n, v]) => fil(esc(n), v)).join('')}${x.todo && x.p.can.length > 1 ? fil('Para todas las canciones', x.todo) : ''}${fil('Total', x.v, 'total')}</dl></div>`).join('')}`)
  + seccion('Historial', '', '', sel.l.length ? `<ul class="lista">${corte(sel.l, 'fha').map(filaMov).join('')}</ul>${masDe(sel.l, 'fha')}` : nada('Todavía no se ha invertido en este artista.'));
}
/* Historial: un solo registro de movimientos que se puede filtrar */
const HFIL = {
  Todo: () => 1, Clientes: m => ['cliente', 'ingreso'].includes(m.tipo), Equipo: m => m.tipo === 'equipo' || m.cat === 'sue', Gastos: m => m.tipo === 'gasto',
  Inversiones: m => ['inv', 'rel'].includes(m.cat) || m.art !== undefined, Deudas: m => m.tipo === 'prestamo' || m.cat === 'deu', Personal: m => m.bol || ['aporte', 'retiro', 'devol'].includes(m.tipo), Ajustes: m => m.tipo === 'ajuste',
};
function fHistorial() {
  const k = HFIL[U.fh] ? U.fh : 'Todo', l = movs().filter(HFIL[k]), v = l.filter(m => !m.nul), ms = [...new Set(l.map(m => ymDe(m.f)))], ver = U.fhm ? ms : ms.slice(0, 3), mas = suma(v.filter(m => m.v > 0), m => m.v), men = -suma(v.filter(m => m.v < 0), m => m.v);
  return `<section><div class="estados" role="group" aria-label="Qué ver">${Object.keys(HFIL).map(x => `<button data-a="fh" data-x="${x}" aria-pressed="${x === k}">${x}</button>`).join('')}</div>
  <div class="cifras gen"><div><span>Entró</span><b>${plata(mas)}</b></div><div><span>Salió</span><b>${plata(men)}</b></div><div><span>Movimientos</span><b>${v.length}</b></div></div>
  ${k === 'Equipo' ? `<div class="acciones hs">${EQUIPO.filter(w => w.id !== 1).map(w => b('verequipo', w.id, `Historial de ${w.n.split(' ')[0]}`)).join('')}</div>` : k === 'Inversiones' ? `<div class="acciones hs">${b('ftab', 'Artistas', 'Comparar artistas')}</div>` : ''}</section>
  ${ver.map(ym => seccion(mayus(mesLargo(ym)), '', '', `<ul class="lista">${l.filter(m => ymDe(m.f) === ym).map(filaMov).join('')}</ul>`)).join('') || nada('Todavía no hay movimientos de este tipo.')}${ver.length < ms.length ? b('vertodo', 'fhm', 'Ver los meses anteriores') : ''}`;
}
// Lo que ve cada persona del equipo de sus propios pagos. No muestra precios, clientes ni de dónde salió el dinero.
function historialEquipo(w) {
  const { l, fijo, ven, hs, recibido, falta } = deTrabajador(w), prox = fijo && porVencer(400).find(o => o.x === fijo);
  return `<section><div class="cifras gen"><div><span>Recibido</span><b>${plata(recibido)}</b></div><div><span>Falta</span><b>${plata(falta)}</b></div></div></section>
  ${fijo ? seccion('Pago fijo', '', '', `<ul class="lista"><li class="tinte c-${ven.length ? 'tarde' : 'ok'}"><b>Cada mes</b><b class="der">${plata(fijo.v)}</b><span class="suave ancho">${prox ? `${plazo(prox.f)}, ${fecha(prox.f)}` : ''}</span></li></ul>`) : ''}
  ${!l.length && fijo ? '' : seccion('Por trabajo', '', '', l.length ? `<ul class="lista">${l.map(x => { const e = x.p >= x.v ? 'ok' : x.p ? 'proc' : 'pend'; return `<li class="tinte c-${e}"><b>${esc(x.pr.n)}</b><b class="der">${plata(x.v)}</b><span class="est c-${e} ancho">${ico(e)}${e === 'ok' ? 'Pagado completo' : x.p ? `Pagado ${plata(x.p)}, falta ${plata(x.v - x.p)}` : 'Sin pagos todavía'}</span></li>`; }).join('')}</ul>` : nada('Todavía no hay pagos acordados.'))}
  ${seccion('Historial de pagos', '', '', hs.length ? `<ul class="lista">${hs.map(h => `<li><b>${plata(h.v)}</b><span class="der">${fecha(h.f)}</span><span class="suave ancho">${esc(h.n)}, ${h.m.toLowerCase()}</span></li>`).join('')}</ul>` : nada('Todavía no hay pagos.'))}`;
}
// Proyectos de un cliente que todavía pueden recibir un pago. Primero los atrasados.
const porAbonar = g => S.pro.filter(p => p.cli === +g && cobra(p) && (!p.precio || saldo(p))).sort((a, z) => !!tarda(z) - !!tarda(a) || saldo(z) - saldo(a));
function pagosCliente(g) {
  const l = movs().filter(m => m.g === g.id && ['cliente', 'ingreso', 'prestamo'].includes(m.tipo) && m.v > 0), d = porCobrar().filter(x => x.p ? x.p.cli === g.id : x.d.g === g.id);
  return `<section><div class="cifras gen"><div><span>Ha pagado</span><b>${plata(pagadoPor(g.id))}</b></div><div><span>Debe</span><b>${plata(debe(g))}</b></div></div></section>
  ${d.length ? seccion('Le falta pagar', '', '', `<ul class="lista">${d.map(x => `<li class="tinte c-${x.e}"><b>${esc(x.n)}</b><b class="der">${plata(x.v)}</b><span class="est ancho c-${x.e}">${ico(x.e)}${esc(x.s)}</span><span class="acciones ancho">${b('dlg', `cobrar|${x.ref}`, 'Escribir por WhatsApp')}${b('dlg', x.p ? `abonocli|${g.id}|${x.p.id}` : `pagodeuda|${x.d.id}`, 'Anotar pago')}</span></li>`).join('')}</ul>`) : ''}
  ${seccion('Historial de pagos', '', '', l.length ? `<ul class="lista">${l.map(m => m.rec ? `<li class="${m.nul ? 'nul' : ''}"><button class="deper" data-a="recibo" data-x="${m.rec}"><b>${esc(m.s)}</b><b class="der">${plata(m.v)}</b><span class="suave">${[mayus(fecha(m.f)), m.m !== 'Sin especificar' && m.m, `recibo ${m.r}`, partesDe(m.r).length > 1 && 'pago repartido', m.nul && 'anulado'].filter(Boolean).join(', ')}</span></button></li>` : `<li><b>${esc(m.s)}</b><b class="der">${plata(m.v)}</b><span class="suave ancho">${mayus(fecha(m.f))}, ${m.m.toLowerCase()}</span></li>`).join('')}</ul>` : nada('Todavía no ha pagado nada.'))}`;
}
function fPrecios() {
  const r = R(), sv = S.serv.filter(s => !s.x), no = S.serv.filter(s => s.x), usan = s => S.pro.filter(p => p.sv?.some(z => z.n === s.n)).length;
  const fila = s => { const c = costoSv(s), sin = (s.de || []).map(Sv).filter(z => z?.x); return `<li><b>${esc(s.n)}</b><b class="der">${s.v ? plata(s.v) : 'Sin precio'}</b><span class="suave ancho">${s.de ? `Paquete: ${esc(juntar(s.de.map(d => Sv(d).n.toLowerCase())))}` : `Fases: ${juntar(s.k.map(min))}`}</span>${r.precio ? `<span class="ancho">${c ? `Te cuesta ${plata(c)}` : 'Sin costo directo'}${s.v ? `, te quedan <b>${conSigno(s.v - c)}</b>` : ''}</span>${sin.length ? `<span class="est c-espera ancho">${ico('espera')}No se aplica: eliminaste ${esc(juntar(sin.map(z => z.n.toLowerCase())))}</span>` : ''}<span class="enls ancho">${b('dlg', `servicio|${s.id}`, 'Editar', 'enl', `aria-label="Editar ${esc(s.n)}"`)}${b('dlg', `quitarserv|${s.id}`, 'Eliminar', 'enl', `aria-label="Eliminar ${esc(s.n)}"`)}</span>` : ''}</li>`; };
  return seccion('Servicios', r.precio ? b('dlg', 'servicio', svg(I.mas) + 'Nuevo servicio') : '', r.precio ? 'Llenan el precio al crear un proyecto. Si cambias uno, los proyectos ya creados conservan el suyo.' : 'Solo el dueño los cambia.', `<ul class="lista">${sv.filter(s => !s.de).map(fila).join('')}</ul>`)
  + seccion('Paquetes', r.precio ? b('dlg', 'servicio||1', svg(I.mas) + 'Nuevo paquete') : '', 'Un precio especial por varios servicios juntos.', sv.some(s => s.de) ? `<ul class="lista">${sv.filter(s => s.de).map(fila).join('')}</ul>` : nada('No hay paquetes.'))
  + (r.precio && no.length ? seccion('Eliminados', '', 'No salen en proyectos nuevos.', `<ul class="lista">${no.map(s => `<li><b>${esc(s.n)}</b>${b('volverserv', s.id, 'Recuperar', 'enl', `aria-label="Recuperar ${esc(s.n)}"`)}<span class="suave ancho">${usan(s) ? `Lo conservan ${cuenta(usan(s), 'proyecto', 'proyectos')}` : 'Ningún proyecto nuevo lo usó'}</span></li>`).join('')}</ul>`) : '');
}

/* De dónde sale el dinero. Solo el dueño puede poner de su bolsillo. */
const origen = (o = CAJA) => (R().caja ? ops('o', '¿De dónde sale?', [[CAJA, 'Caja del estudio'], [BOL, 'Mi bolsillo']], o) : '') + `<div id="z-med">${ops('m', 'Medio', MEDPAGO, 'Transferencia')}</div><label class="w" id="z-dev" hidden style="margin-top:.6rem"><input type="checkbox" name="dev" id="f-dev" value="1"><span>El estudio me lo devuelve después<i>Si no lo marcas, queda como puesto por ti.</i></span></label><p class="nota" id="n-caja"></p>`;
function syncO(f, v) {
  const e = f.elements, bol = e.o?.value === BOL, val = typeof v === 'number' ? v : numero(e.v?.value), ef = e.m?.value === 'Efectivo';
  $('#z-dev', f).hidden = !bol; $('#z-med', f).hidden = bol;
  $('#n-caja', f).textContent = bol || !val || !R().caja ? '' : `Quedarían ${conSigno(caja(ef) - val)} ${ef ? 'en efectivo' : 'en la cuenta'}.`;
}
const leeO = d => { const o = R().caja && d.get('o') === BOL ? BOL : CAJA; return { o, dev: o === BOL && d.get('dev') ? 1 : 0, m: o === BOL ? '' : d.get('m') }; };
const valor = d => { const v = numero(d.get('v')); if (!v) throw 'Escribe el valor.'; return v; };
const dia1 = d => { const f = d.get('f') || iso(); if (f > iso()) throw 'La fecha no puede ser futura.'; return f; };
const cValor = (t = 'Valor', v = '') => campo('v', t, `inputmode="numeric" data-plata required value="${v ? plata(v) : ''}"`), cFecha = (t = 'Fecha') => campo('f', t, `type="date" max="${iso()}" value="${iso()}"`);
const elige = (n, t, l, v) => `<label>${t}<select class="campo" name="${n}" id="f-${n}">${l.map(([k, x]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`;
const cCancion = p => p.can.length > 1 ? elige('c', '¿De cuál canción?', [['', 'De todas'], ...p.can.map(c => [c.id, c.n])], '') : '';
const nuevoId = () => ++S.n, limpia = t => t.trim().replace(/[<>&"'|]/g, '');

Object.assign(DLG, {
  pagar: (id, i) => { const suelto = +id === 0, p = suelto ? { n: F().trab.find(t => t.id === +i).n, can: [] } : P(id), hallar = () => suelto ? F().trab.find(t => t.id === +i) : P(id).pagos[i], x = hallar(); return { t: `Pagar a ${W(x.w).n}`, s: `${p.n}. Le faltan ${plata(x.v - x.p)} de ${plata(x.v)}.`, ok: 'Anotar pago', h: cValor('Valor', cuota(x)) + cCancion(p) + origen() + cFecha(), sync: syncO,
    go(d) { const z = hallar(), v = valor(d), f = dia1(d); if (v > z.v - z.p) throw `Es más de lo que falta (${plata(z.v - z.p)}).`; z.p += v; z.hs.push({ v, f, c: +d.get('c') || 0, ...leeO(d) }); return `Pago de ${plata(v)} anotado`; } }; },
  // Pago desde la ficha del cliente: se marca a qué proyecto va, o a varios.
  abonocli: (g, pid) => { const l = porAbonar(g), uno = l.length === 1; return { t: `Pago de ${nom(G(g))}`, s: uno ? 'Solo tiene este proyecto por pagar.' : '¿A qué proyecto va? Puedes marcar varios y repartir el pago.', ok: 'Guardar pago',
    h: l.map(p => `<div class="regalo"><label class="w"><input type="checkbox" name="p" id="f-p${p.id}" value="${p.id}" ${uno || p.id === +pid ? 'checked' : ''}><span>${esc(p.n)}<i>${p.precio ? `Debe ${plata(saldo(p))}` : 'Precio por definir'}${tarda(p) ? ', atrasado' : ''}</i></span></label><div id="z-v${p.id}" hidden><label>¿Cuánto va a ${esc(p.n)}?<input class="campo" name="v${p.id}" id="f-v${p.id}" autocomplete="off" inputmode="numeric" data-plata></label>${p.precio ? b('ponerv', `${p.id}|${saldo(p)}`, `Todo: ${plata(saldo(p))}`, 'enl') : ''}</div></div>`).join('') + '<p class="nota" id="n-tot"></p>' + ops('m', 'Medio', ['Nequi', 'Transferencia', 'Efectivo'], 'Nequi') + `<div id="z-com">${campo('u', 'Enlace del comprobante (opcional)', 'inputmode="url" placeholder="https://"')}</div>`,
    sync(f) { const si = l.filter(p => $('#f-p' + p.id, f).checked); l.forEach(p => { $('#z-v' + p.id, f).hidden = !si.includes(p); }); $('#n-tot', f).textContent = si.length > 1 ? `En total: ${plata(suma(si, p => numero($('#f-v' + p.id, f).value)))}. Sale un solo recibo con todos los proyectos.` : ''; $('#z-com', f).hidden = f.elements.m.value === 'Efectivo'; },
    go(d) {
      const si = d.getAll('p').map(id => [P(id), numero(d.get('v' + id))]); if (!si.length) throw 'Marca a qué proyecto va el pago.';
      for (const [p, v] of si) { if (!v) throw `Escribe cuánto va a ${p.n}.`; if (p.precio && v > saldo(p)) throw `${p.n} debe ${plata(saldo(p))}, no puede recibir más.`; }
      const m = d.get('m'), u = m === 'Efectivo' ? '' : url(d.get('u')), r = codigo(); si.forEach(([p, v]) => abonar(p, v, m, u, r));
      return `Pago a ${juntar(si.map(([p]) => p.n))} guardado, recibo ${r}`;
    } }; },
  trabajo: w0 => ({ t: 'Acordar un trabajo', s: 'Para algo que no es de un proyecto. Si es de una canción, agrégalo en la sección Pagos de ese proyecto.', ok: 'Guardar', h: elige('w', '¿Quién lo hace?', EQUIPO.filter(w => w.id !== 1).map(w => [w.id, w.n]), w0) + campo('n', '¿Qué trabajo?', 'required placeholder="Diseñar una portada"') + cValor('Valor acordado'),
    go(d) { const n = d.get('n').trim(); if (!n) throw 'Escribe qué trabajo es.'; F().trab.push({ id: nuevoId(), w: +d.get('w'), n, v: valor(d), p: 0, hs: [] }); return 'Trabajo acordado'; } }),
  sueldo: (id, w) => { const x = id && Fx(id), prox = x && (porVencer(400).find(o => o.x === x)?.f || x.base); return { t: `Pago fijo de ${W(x ? x.w : w).n}`, s: 'Se repite cada mes y cuenta como gasto fijo. No calcula prestaciones ni seguridad social.', ok: 'Guardar', h: cValor('Valor al mes', x?.v) + campo('base', 'Próximo pago', `type="date" value="${prox || iso()}"`) + (x ? `<div class="acciones">${b('quitarfijo', x.id, 'Ya no tiene pago fijo', 'btn hueco')}</div>` : ''),
    go(d) { const v = valor(d), q = d.get('base'); if (!q) throw 'Escribe la fecha del próximo pago.'; if (id) { const y = Fx(id); y.v = v; if (q !== prox) y.base = q; } else F().fijos.push({ id: nuevoId(), n: `Sueldo de ${W(w).n}`, tipo: 'Sueldo', w: +w, v, pct: 100, cada: 1, base: q }); return 'Pago fijo guardado'; } }; },
  trabajador: () => ({ t: 'Agregar trabajador', s: 'Los permisos se podrán ajustar en Trabajadores más adelante.', ok: 'Agregar', h: campo('n', 'Nombre', 'required') + campo('d', '¿Qué hace?', 'placeholder="Pistas, diseño, video"') + ops('con', '¿Cómo lo contratas?', [['', 'Por prestación de servicios'], [1, 'Fijo, cada mes']], '') + `<div id="z-sue">${campo('v', 'Valor al mes', 'inputmode="numeric" data-plata')}${campo('base', 'Primer pago', `type="date" value="${iso(30)}"`)}</div>` + ops('rol', '¿Qué puede ver?', [['productor', 'Solo sus fases y sus pagos'], ['admin', 'Clientes, cobros y papeles']], 'productor'),
    sync(f) { $('#z-sue').hidden = !f.elements.con.value; },
    go(d) { const n = limpia(d.get('n')), fijo = d.get('con'), id = nuevoId(); if (!n) throw 'Escribe el nombre.'; if (EQUIPO.some(w => norm(w.n) === norm(n))) throw 'Ya hay alguien con ese nombre.'; const w = { id, n, rol: d.get('rol'), d: limpia(d.get('d')) || 'Equipo' };
      if (fijo) { const v = valor(d); if (!d.get('base')) throw 'Escribe la fecha del primer pago.'; F().fijos.push({ id: nuevoId(), n: `Sueldo de ${n}`, tipo: 'Sueldo', w: id, v, pct: 100, cada: 1, base: d.get('base') }); } S.equipox.push(w); completar(S); return `${n} ya está en el equipo`; } }),
  comprobante: (id, a) => ({ t: 'Agregar comprobante', s: 'Por ahora se guarda el enlace de Drive. Más adelante podrás subir la foto desde aquí.', ok: 'Guardar', h: campo('u', 'Enlace', 'inputmode="url" placeholder="https://" required'), go(d) { const u = url(d.get('u')); partesDe(P(id).abonos.find(z => z.id === +a).r).forEach(([, z]) => { z.u = u; }); return 'Comprobante guardado'; } }),
  gastar: (cat = 'oca', ev) => { const e = ev && Ev(ev), l = R().caja ? [['oca', 'Ocasional'], ['inv', 'Inversión para el estudio'], ['rel', 'Relaciones y promoción'], ['art', 'Un artista de Deities']] : [['oca', 'Ocasional'], ['inv', 'Inversión para el estudio']]; return { t: 'Agregar gasto', s: 'Si es de un proyecto, agrégalo en la sección Pagos de ese proyecto.', ok: 'Guardar gasto',
    h: ops('cat', '¿Qué es?', l, l.some(x => x[0] === cat) ? cat : 'oca') + campo('n', '¿En qué se gastó?', `required value="${e ? 'Reunión' : ''}"`) + `<div id="z-rel">${campo('con', '¿Con quién?', `list="dl" value="${e ? esc(juntar(invitados(e).map(nom))) : ''}"`)}${gente(() => true)}${campo('para', '¿Para qué?', `placeholder="Que conozca el estudio" value="${e ? esc(e.t) : ''}"`)}</div><div id="z-art">${elige('art', '¿Para cuál artista?', artistas().map(k => [k, nomArt(k)]), U.fart)}${ops('sub', 'Tipo', TIPART, TIPART[0])}</div>` + cValor() + origen() + cFecha(),
    sync(f) { const c = f.elements.cat.value; $('#z-rel').hidden = c !== 'rel'; $('#z-art').hidden = c !== 'art'; syncO(f); },
    go(d) { const c = d.get('cat'), n = d.get('n').trim(), v = valor(d), f = dia1(d); if (!n) throw 'Escribe en qué se gastó.'; if (c === 'rel' && !d.get('con').trim()) throw 'Escribe con quién fue.';
      const x = { id: nuevoId(), n, cat: c, v, f, ...leeO(d) }; if (c === 'rel') Object.assign(x, { con: d.get('con').trim(), para: d.get('para').trim(), cli: 0, ev: +ev || 0 }); if (c === 'art') Object.assign(x, { art: d.get('art'), sub: d.get('sub') }); F().gastos.push(x); return 'Gasto guardado'; } }; },
  unircli: id => ({ t: '¿Qué cliente salió de ahí?', s: 'Así ves si la salida valió la pena.', ok: 'Guardar', h: elige('g', 'Cliente', S.gente.filter(g => g.cli || g.pro).map(g => [g.id, nom(g)])), go(d) { F().gastos.find(g => g.id === +id).cli = +d.get('g'); return `Quedó unido a ${nom(G(d.get('g')))}`; } }),
  tope: () => ({ t: 'Tope mensual', s: 'Te avisa si las salidas del mes lo pasan. No impide anotar gastos.', ok: 'Guardar', h: campo('v', 'Tope', `inputmode="numeric" data-plata value="${F().tope ? plata(F().tope) : ''}"`, 'Déjalo vacío para no tener tope.'), go(d) { F().tope = numero(d.get('v')); return F().tope ? 'Tope guardado' : 'Sin tope mensual'; } }),
  fijo: id => { const x = id && Fx(id), prox = x && (porVencer(400).find(o => o.x === x)?.f || x.base); return { t: x ? 'Editar gasto fijo' : 'Nuevo gasto fijo', ok: 'Guardar',
    h: campo('n', 'Nombre', `required placeholder="Luz, internet, programa" value="${x ? esc(x.n) : ''}"`) + ops('tipo', 'Tipo', ['De la casa', 'Suscripción'], x?.tipo || 'De la casa') + cValor('Valor completo del recibo', x?.v) + `<div id="z-pct">${campo('pct', '¿Qué porcentaje usa el estudio?', `inputmode="numeric" maxlength="3" value="${x?.pct ?? 40}"`)}</div><p class="nota" id="n-pct"></p>` + ops('cada', '¿Cada cuánto?', [[1, 'Cada mes'], [12, 'Cada año']], x?.cada || 1) + campo('base', 'Próximo pago', `type="date" value="${prox || iso()}"`, 'Te avisa 3 días antes, o 7 si es anual.') + (x ? `<div class="acciones">${b('quitarfijo', x.id, 'Ya no lo pago', 'btn hueco')}</div>` : ''),
    sync(f) { const s = f.elements.tipo.value === 'Suscripción', q = s ? 100 : Math.min(100, numero(f.elements.pct.value)), v = numero(f.elements.v.value); $('#z-pct').hidden = s; $('#n-pct').textContent = v && !s ? `Al estudio le tocan ${plata(v * q / 100)}. El resto es de la casa y no entra aquí.` : ''; },
    go(d) { const n = d.get('n').trim(), v = valor(d), tipo = d.get('tipo'), pct = tipo === 'Suscripción' ? 100 : numero(d.get('pct')); if (!n) throw 'Escribe el nombre.'; if (!pct || pct > 100) throw 'El porcentaje va de 1 a 100.'; if (!d.get('base')) throw 'Escribe la fecha del próximo pago.';
      const y = { n, tipo, v, pct, cada: +d.get('cada') }; if (!x || d.get('base') !== prox) y.base = d.get('base'); if (id) Object.assign(Fx(id), y); else F().fijos.push({ id: nuevoId(), ...y }); return 'Gasto fijo guardado'; } }; },
  pagarfijo: (id, ym) => { const x = Fx(id); return { t: `Pagar ${bajo(x.n)}`, s: `${mayus(mesLargo(ym))}. ${x.w ? 'Escribe lo que se paga este mes.' : 'Escribe lo que llegó en el recibo.'}`, ok: 'Anotar pago', h: cValor('Valor completo', x.v) + '<p class="nota" id="n-pct"></p>' + origen() + cFecha(),
    sync(f) { const v = Math.round(numero(f.elements.v.value) * x.pct / 100); $('#n-pct').textContent = x.pct < 100 ? `Al estudio le tocan ${plata(v)}, el ${x.pct} %.` : ''; syncO(f, v); },
    go(d) { const tot = valor(d), y = Fx(id); y.v = tot; F().gastos.push({ id: nuevoId(), n: y.n, cat: y.w ? 'sue' : 'fijo', ...(y.w ? { w: y.w } : {}), fijo: y.id, ym, tot, v: parteDe(y), f: dia1(d), ...leeO(d) }); return 'Pago anotado'; } }; },
  movi: tipo => { const T = { ingreso: ['Otro ingreso', 'Dinero de un trabajo que no está en Proyectos.'], aporte: ['Poner dinero en la caja', 'Dinero tuyo que entra a la caja del estudio.'], retiro: ['Tomar dinero para ti', 'Sale de la caja y no cuenta como gasto del estudio.'], devol: ['Devolverme dinero', `El estudio te debe ${plata(teDebeEstudio())}.`] }[tipo], ing = tipo === 'ingreso'; return { t: T[0], s: T[1], ok: 'Guardar',
    h: (ing ? campo('q', '¿Quién pagó?', 'required list="dl"') + gente(() => true) + campo('n', '¿Por qué trabajo?', 'required') : '') + cValor('Valor', tipo === 'devol' ? teDebeEstudio() : 0) + ops('m', 'Medio', MEDPAGO, 'Transferencia') + (tipo === 'aporte' ? '<label class="w" style="margin-top:.6rem"><input type="checkbox" name="dev" id="f-dev" value="1"><span>El estudio me lo devuelve después</span></label>' : '') + (ing || tipo === 'devol' ? '' : campo('n', 'Nota (opcional)')) + '<p class="nota" id="n-caja"></p>' + cFecha(),
    sync(f) { const v = numero(f.elements.v.value), ef = f.elements.m.value === 'Efectivo', s = ['retiro', 'devol'].includes(tipo) ? -1 : 1; if (R().caja) $('#n-caja').textContent = v ? `Quedarían ${conSigno(caja(ef) + s * v)} ${ef ? 'en efectivo' : 'en la cuenta'}.${tipo === 'retiro' && caja() - v < alEquipo() ? ` Ojo: ${plata(alEquipo())} son para pagarle al equipo.` : ''}` : ''; },
    go(d) { const v = valor(d), m = d.get('m'), ef = m === 'Efectivo'; if (['retiro', 'devol'].includes(tipo) && v > caja(ef)) throw `Solo hay ${plata(Math.max(0, caja(ef)))} ${ef ? 'en efectivo' : 'en la cuenta'}.`; if (tipo === 'devol' && v > teDebeEstudio()) throw `Es más de lo que te debe (${plata(teDebeEstudio())}).`;
      const x = { id: nuevoId(), tipo, n: (d.get('n') || '').trim(), v, f: dia1(d), m }; if (d.get('dev')) x.dev = 1; if (ing) { const g = busca(d.get('q')); if (!x.n) throw 'Escribe por qué trabajo.'; Object.assign(x, { g: g?.id || 0, q: d.get('q').trim(), r: codigo() }); if (g) g.h.unshift([iso(), 'Pago', `Pagó ${plata(v)} por ${x.n}.`, 'Automático']); } F().mov.push(x);
      return ing ? `Ingreso guardado, recibo ${x.r}` : { aporte: 'Dinero agregado a la caja', retiro: 'Retiro anotado', devol: 'Devolución anotada' }[tipo]; } }; },
  cuadrar: () => ({ t: 'Cuadrar la caja', s: 'Escribe cuánto hay de verdad. La diferencia queda anotada como un ajuste.', ok: 'Cuadrar', h: campo('c', 'En la cuenta', `inputmode="numeric" data-plata value="${plata(Math.max(0, caja(false)))}"`) + campo('e', 'En efectivo', `inputmode="numeric" data-plata value="${plata(Math.max(0, caja(true)))}"`) + campo('n', '¿A qué se debe la diferencia? (opcional)'),
    go(d) { let n = 0; [['c', false, 'Transferencia'], ['e', true, 'Efectivo']].forEach(([k, ef, m]) => { const v = numero(d.get(k)) - caja(ef); if (v) { n++; F().mov.push({ id: nuevoId(), tipo: 'ajuste', n: d.get('n').trim(), v, f: iso(), m }); } }); return n ? 'Caja cuadrada' : 'La caja ya estaba bien'; } }),
  deuda: dir => { const fa = dir === 'favor'; return { t: fa ? 'Alguien le debe al estudio' : 'El estudio debe', s: fa ? 'Lo que deben por un proyecto ya sale solo. Esto es para lo demás.' : 'Lo que falta pagarle al equipo ya sale solo. Esto es para lo demás.', ok: 'Guardar deuda',
    h: campo('q', fa ? '¿Quién debe?' : '¿A quién se le debe?', 'required list="dl"') + gente(() => true) + campo('n', '¿Por qué?', 'required') + cValor() + ops('caja', '¿Fue dinero prestado?', [['', fa ? 'No, debe por otra cosa' : 'No, fue una compra o servicio'], [1, fa ? 'Sí, salió de la caja' : 'Sí, entró a la caja']], '') + `<div id="z-m">${ops('m', 'Medio', MEDPAGO, 'Transferencia')}</div>` + campo('ven', 'Fecha para pagar (opcional)', 'type="date"', 'Sale en el calendario y te avisa.'),
    sync(f) { $('#z-m').hidden = !f.elements.caja.value; },
    go(d) { const q = d.get('q').trim(), n = d.get('n').trim(), v = valor(d), c = d.get('caja') ? 1 : 0, g = busca(q); if (!q || !n) throw 'Escribe quién y por qué.'; if (g && fa) g.h.unshift([iso(), 'Deuda', `Debe ${plata(v)} por ${n}.`, 'Automático']); F().deudas.push({ id: nuevoId(), dir, q, g: g?.id || 0, n, v, f: iso(), ven: d.get('ven') || '', caja: c, m: c ? d.get('m') : '', pag: [] }); return 'Deuda anotada'; } }; },
  pagodeuda: id => { const x = F().deudas.find(d => d.id === +id), fa = x.dir === 'favor'; return { t: fa ? `Pago de ${quienD(x)}` : `Pagarle a ${quienD(x)}`, s: `${x.n}. Faltan ${plata(saldoD(x))}.`, ok: 'Anotar pago', h: cValor('Valor', saldoD(x)) + (fa ? ops('m', 'Medio', MEDPAGO, 'Transferencia') : origen()) + cFecha(), sync: fa ? undefined : f => syncO(f),
    go(d) { const z = F().deudas.find(d => d.id === +id), v = valor(d); if (v > saldoD(z)) throw `Es más de lo que falta (${plata(saldoD(z))}).`; z.pag.push({ v, f: dia1(d), ...(fa ? { m: d.get('m') } : leeO(d)) }); if (fa) G(z.g)?.h.unshift([iso(), 'Pago', `Pagó ${plata(v)} por ${z.n}.`, 'Automático']); return saldoD(z) ? `Pago anotado. Faltan ${plata(saldoD(z))}` : 'Deuda saldada'; } }; },
  cobrar: (k, id) => { const x = porCobrar().find(x => x.ref === `${k}|${id}`), p = x?.p; return { t: 'Escribir por WhatsApp', s: `${x.q} debe ${plata(x.v)}.`, ok: 'Abrir WhatsApp',
    h: `<label>Mensaje<textarea class="campo" name="t" id="f-t" rows="7">${esc(p ? `Hola, ${x.q}. Te escribo por ${p.n}. ${abonado(p) ? `Has abonado ${plata(abonado(p))} de ${plata(cobro(p))} y quedan ${plata(x.v)}.` : `El valor acordado es ${plata(cobro(p))} y todavía no tengo un abono anotado.`} ¿Cuándo te queda bien hacer el ${abonado(p) ? 'siguiente' : 'primer'} pago? Si ya lo hiciste, envíame el comprobante, por favor.` : `Hola, ${x.q}. Te escribo por ${x.n.toLowerCase()}. Quedan ${plata(x.v)} por pagar. ¿Cuándo te queda bien?`)}</textarea></label><p class="nota">WhatsApp te pregunta a quién enviarlo. Enviarlo no cambia nada en el gestor.</p>`, go(d) { wa(d.get('t')); return ''; } }; },
  servicio: (id, paq) => { const s = id && Sv(id), pq = paq || s?.de; return { t: s ? `Editar ${pq ? 'paquete' : 'servicio'}` : pq ? 'Nuevo paquete' : 'Nuevo servicio', s: s ? 'Los proyectos ya creados conservan su precio y sus fases.' : '', ok: 'Guardar',
    h: campo('n', 'Nombre', `required value="${s ? esc(s.n) : ''}"`) + (pq ? ops('de', '¿Qué incluye?', S.serv.filter(z => !z.de && (!z.x || s?.de.includes(z.id))).map(z => [z.id, esc(z.n)]), s?.de || [], 'checkbox') : ops('k', '¿Qué fases tiene?', ordenFases().filter(k => k !== 'ent').map(k => [k, FASES[k][0]]), s?.k || [], 'checkbox') + campo('nf', 'Agregar una fase nueva (opcional)', 'placeholder="Edición de video"') + `<div id="z-pos">${ops('pos', '¿Cuándo va?', [['antes', 'Antes de la mezcla'], ['final', 'Al final, antes de entregar']], 'final')}</div>`) + campo('v', '¿Cuánto le cobras al cliente?', `inputmode="numeric" data-plata value="${s?.v ? plata(s.v) : ''}"`) + (pq ? '' : campo('c', '¿Cuánto te cuesta a ti? (opcional)', `inputmode="numeric" data-plata value="${s?.c ? plata(s.c) : ''}"`, 'Por ejemplo, lo que le pagas al productor.')) + '<p class="nota" id="n-sv"></p>',
    sync(f) { const de = $$('[name=de]:checked', f).map(i => Sv(i.value)), v = numero(f.elements.v.value), c = pq ? suma(de, z => z.c) : numero(f.elements.c.value), por = suma(de, z => z.v); if (!pq) $('#z-pos').hidden = !f.elements.nf.value.trim(); $('#n-sv').textContent = [pq && de.length > 1 && `Por separado suman ${plata(por)}.`, v && `Te quedan ${conSigno(v - c)}.`].filter(Boolean).join(' '); },
    go(d) { const n = limpia(d.get('n')), v = numero(d.get('v')); if (!n) throw 'Escribe el nombre.'; if (S.serv.some(z => z.id !== id && !z.x && norm(z.n) === norm(n))) throw 'Ya hay un servicio con ese nombre.'; let y;
      if (pq) { const de = d.getAll('de'); if (de.length < 2) throw 'Elige al menos dos servicios.'; if (!v) throw 'Escribe el precio del paquete.'; y = { n, de, v }; }
      else { const k = d.getAll('k'), nf = limpia(d.get('nf')); if (nf) { let q = Object.keys(FASES).find(q => norm(FASES[q][0]) === norm(nf)); if (!q) { q = 'f' + nuevoId(); FASES[q] = S.fasesx[q] = [mayus(nf), 1, '', d.get('pos')]; } if (!k.includes(q)) k.push(q); } if (!k.length) throw 'Elige al menos una fase o escribe una nueva.'; y = { n, k, v, c: numero(d.get('c')) }; }
      if (s) Object.assign(Sv(id), y); else S.serv.push({ id: 's' + nuevoId(), ...y }); return `${pq ? 'Paquete' : 'Servicio'} guardado`; } }; },
  quitarserv: id => { const s = Sv(id), n = S.pro.filter(p => p.sv?.some(z => z.n === s.n)).length; return { t: `Eliminar ${s.n.toLowerCase()}`, s: `No saldrá en proyectos nuevos. ${n ? `${cuenta(n, 'proyecto que ya lo usa conserva', 'proyectos que ya lo usan conservan')} sus datos. ` : ''}Lo puedes recuperar cuando quieras.`, ok: 'Eliminar', h: '', go() { Sv(id).x = 1; return `${s.n} se eliminó`; } }; },
});
const DZ = (t, v) => datoS(t, v);
const bgas = id => F().gastos.find(g => g.id === +id);
Object.assign(A, {
  fin: t => { $('#dlg').close(); menu(false); Object.assign(U, { vista: 'finanzas', sel: 0, per: 0, ftab: t }); pintar(true); },
  ftab: x => { $('#dlg').close(); U.ftab = x; U.fhm = U.fpu = U.frel = U.frec = 0; pintar(true); }, fmes: x => { U.fmes = x; pintar(); }, fmover: x => { U.fmes = masYm(U.fmes || esteMes(), +x); pintar(); },
  fart: x => { U.fart = x; U.fha = 0; pintar(); }, fh: x => { U.fh = x; U.fhm = 0; pintar(); }, hist: x => { U.fh = x; A.ftab('Historial'); }, vertodo: x => { U[x] = 1; pintar(); },
  irmov: x => { const [a, i] = x.split(':'); A[a](i); }, irpagos: x => { $('#dlg').close(); A.abrir(x); A.tab('Pagos'); },
  ponerv: x => { const [id, v] = x.split('|'), e = $('#f-v' + id); e.value = plata(v); e.dispatchEvent(new Event('input', { bubbles: true })); },
  verequipo: w => ventana(`Pagos a ${W(w).n}`, `<p class="suave">${esc(W(w).d)}</p><div class="hoja">${historialEquipo(+w)}</div><div class="acciones col">${b('dlg', `trabajo|${w}`, 'Acordar un trabajo', 'btn hueco')}${deTrabajador(w).fijo ? b('dlg', `sueldo|${deTrabajador(w).fijo.id}`, 'Cambiar el pago fijo', 'btn hueco') : b('dlg', `sueldo||${w}`, 'Poner un pago fijo', 'btn hueco')}</div>`),
  finmas: () => { const o = [['cobro', '', 'Pago de un cliente', 'Con su recibo'], ...(R().caja ? [['dlg', 'movi|ingreso', 'Otro ingreso', 'De un trabajo que no está en Proyectos']] : []), ['dlg', 'gastar|oca', 'Gasto', R().caja ? 'Ocasional, inversión, salida o artista' : 'Ocasional o inversión'], ...(R().caja ? [['dlg', 'deuda|favor', 'Alguien me debe', ''], ['dlg', 'deuda|contra', 'El estudio debe', ''], ['dlg', 'movi|aporte', 'Poner dinero en la caja', ''], ['dlg', 'movi|retiro', 'Tomar dinero para mí', ''], ['dlg', 'cuadrar', 'Cuadrar la caja', 'Si lo que hay no coincide']] : [])]; ventana('Anotar', `<ul class="avisos">${o.map(([a, x, t, s]) => `<li><button type="button" data-a="${a}" data-x="${x}"><span><b>${t}</b>${s ? `<i>${s}</i>` : ''}</span>${svg(I.der)}</button></li>`).join('')}</ul>`); },
  cobro: () => { const l = S.pro.filter(p => cobra(p) && (!p.precio || saldo(p))); ventana('¿De cuál proyecto?', l.length ? `<ul class="avisos">${l.map(p => `<li><button type="button" data-a="dlg" data-x="abono|${p.id}"><span><b>${esc(p.n)}</b><i>${esc(artista(p))}, ${p.precio ? `debe ${plata(saldo(p))}` : 'precio por definir'}</i></span>${svg(I.der)}</button></li>`).join('')}</ul>` : '<p class="suave">Ningún cliente debe nada.</p>'); },
  devo: ref => {
    const [k, a, i, j] = ref.split('|'), antes = JSON.stringify(S), da = () => { const p = P(a); if (k === 'g') { const g = bgas(a); g.dev = g.dev ? 0 : 1; } if (k === 'm') { const m = F().mov.find(m => m.id === +a); m.dev = m.dev ? 0 : 1; } if (k === 'p') p.gastos[i][4] = p.gastos[i][4] ? 0 : 1; if (k === 'h') { const h = p.pagos[i].hs[j]; h.dev = h.dev ? 0 : 1; } if (k === 't') { const h = F().trab.find(t => t.id === +a).hs[i]; h.dev = h.dev ? 0 : 1; } if (k === 'd') { const z = F().deudas.find(d => d.id === +a).pag[i]; z.dev = z.dev ? 0 : 1; } };
    da(); const ya = suma(F().mov.filter(m => m.tipo === 'devol' && !m.x), m => m.v), corto = suma(puestos().filter(m => m.dev), m => Math.abs(m.v)) < ya; S = JSON.parse(antes); if (corto) return avisar('El estudio ya te devolvió ese dinero.'); cambio(() => { da(); return `El estudio te debe ${plata(teDebeEstudio())}`; });
  },
  saltar: x => { const [id, ym] = x.split('|'); cambio(() => { const z = Fx(id); (z.sal = z.sal || []).push(ym); return `${z.n}: sin pago en ${mesLargo(ym)}`; }); },
  quitarfijo: id => { $('#dlg').close(); cambio(() => { Fx(id).x = 1; return `${Fx(id).n} ya no se cobra`; }); }, volverfijo: id => cambio(() => { const x = Fx(id); x.x = 0; const p = venceEn(x, esteMes()); if (x.cada === 1) x.base = p >= iso() ? p : venceEn(x, masYm(esteMes(), 1)); return `${x.n} vuelve a contar`; }),
  volverserv: id => cambio(() => { const s = Sv(id); if (S.serv.some(z => z !== s && !z.x && norm(z.n) === norm(s.n))) s.n += ' (anterior)'; s.x = 0; return `${s.n} vuelve a salir en proyectos nuevos`; }),
  vergasto: id => { const g = bgas(id), c = G(g.cli); ventana(g.n, `<dl>${DZ('Valor', plata(g.v))}${g.tot && g.tot !== g.v ? DZ('Recibo completo', plata(g.tot)) : ''}${DZ('Tipo', CATS[g.cat])}${g.art !== undefined ? DZ('Artista', esc(nomArt(g.art))) + DZ('En qué', g.sub) : ''}${DZ('Con quién', esc(g.con))}${DZ('Para qué', esc(g.para))}${c ? DZ('Salió de ahí', esc(nom(c))) : ''}${DZ('Fecha', mayus(fecha(g.f)))}${DZ('Salió de', g.o === BOL ? (R().caja ? 'Tu bolsillo' : W(1).n) : 'La caja')}${DZ('Medio', g.m)}</dl>${g.x ? '<p class="nota">Este gasto está anulado.</p>' : R().caja ? `<div class="acciones">${b('nulgasto', g.id, 'Anular gasto', 'btn hueco')}</div>` : ''}`); },
  nulgasto: id => { $('#dlg').close(); cambio(() => { bgas(id).x = 1; return 'Gasto anulado'; }); },
  vermov: id => { const m = F().mov.find(m => m.id === +id); if (m.r) return A.recibo(`m|${id}`); ventana({ aporte: 'Pusiste dinero en la caja', retiro: 'Tomaste para ti', devol: 'La caja te devolvió', ajuste: 'Ajuste de caja' }[m.tipo], `<dl>${DZ('Valor', conSigno(m.v))}${DZ('Fecha', mayus(fecha(m.f)))}${DZ('Medio', m.m)}${DZ('Nota', esc(m.n))}</dl>${m.x ? '<p class="nota">Está anulado.</p>' : `<div class="acciones">${b('nulmov', m.id, 'Anular', 'btn hueco')}</div>`}`); },
  nulmov: id => { $('#dlg').close(); cambio(() => { F().mov.find(m => m.id === +id).x = 1; return 'Movimiento anulado'; }); },
  verdeuda: id => { const d = F().deudas.find(d => d.id === +id), s = saldoD(d); ventana(quienD(d), `<dl>${DZ('Por', esc(d.n))}${DZ('Valor', plata(d.v))}${DZ(d.dir === 'favor' ? 'Falta que pague' : 'Falta pagar', plata(s))}${DZ('Desde', fecha(d.f))}${DZ('Fecha para pagar', d.ven && fecha(d.ven))}</dl><h3>Historial de pagos</h3>${d.pag.length ? `<ul class="movs">${d.pag.map(a => `<li>${fecha(a.f)}: ${plata(a.v)}</li>`).join('')}</ul>` : '<p class="suave">Sin pagos.</p>'}${d.x ? '<p class="nota">Está anulada.</p>' : `<div class="acciones">${s ? b('dlg', `pagodeuda|${d.id}`, 'Anotar pago', 'btn lleno') : ''}${b('nuldeuda', d.id, 'Anular deuda', 'btn hueco')}</div>`}`); },
  nuldeuda: id => { $('#dlg').close(); cambio(() => { F().deudas.find(d => d.id === +id).x = 1; return 'Deuda anulada, con sus pagos'; }); },
});

/* Lo que Finanzas pone en el calendario y en la campana */
function pagosDia(f) {
  const r = R(); if (!r.dinero) return [];
  const o = (t, s, tab) => ({ tipo: 'pago', a: -1, z: 0, f, t, s, tab });
  return [...F().fijos.filter(x => !x.x && veFijo(x) && venceEn(x, ymDe(f)) === f && !cubierto(x, ymDe(f))).map(x => o(`Pagar ${bajo(x.n)}`, plata(parteDe(x)), 'Gastos')),
    ...F().deudas.filter(d => !d.x && d.ven === f && saldoD(d) && (r.caja || d.dir === 'favor')).map(d => d.dir === 'favor' ? o(`Paga ${quienD(d)}`, plata(saldoD(d)), 'Cobrar') : o(`Pagarle a ${quienD(d)}`, plata(saldoD(d)), 'Pagar'))];
}
function avisosFin(pon) {
  const r = R(); if (!r.dinero) return;
  const IC = TIPOEV.pago[1];
  porVencer(7).filter(o => veFijo(o.x) && (o.x.cada === 12 || o.f <= iso(3))).forEach(({ x, f }) => pon(f < iso() ? 'tarde' : 'espera', 1, `${f < iso() ? 'Falta pagar' : 'Se acerca el pago de'} ${bajo(x.n)}`, `${plata(parteDe(x))}. ${plazo(f)}`, '$', 'Gastos', IC));
  F().deudas.filter(d => !d.x && d.ven && d.ven <= iso(5) && saldoD(d) && (r.caja || d.dir === 'favor')).forEach(d => pon(d.ven < iso() ? 'tarde' : 'espera', 1, d.dir === 'favor' ? `${quienD(d)} debe ${plata(saldoD(d))}` : `Le debes ${plata(saldoD(d))} a ${quienD(d)}`, `${d.n}. ${plazo(d.ven)}`, '$', d.dir === 'favor' ? 'Cobrar' : 'Pagar', IC));
  if (r.caja) { const t = suma(F().gastos.filter(g => g.cat === 'rel' && !g.x && ymDe(g.f) === esteMes()), g => g.v); if (F().tope && t > F().tope) pon('espera', 0, 'Pasaste el tope de relaciones y promoción', `Van ${plata(t)} de ${plata(F().tope)}`, '$', 'Gastos', IC); if (caja() < 0) pon('tarde', 1, 'La caja quedó en negativo', 'Revisa si falta anotar un ingreso o cuádrala', '$', 'Historial', IC); }
}

/* Recibo: se dibuja como imagen, así lo que se ve es lo mismo que se envía. */
function datosRecibo(ref) {
  const [k, a, i] = ref.split('|');
  if (k === 'm') { const m = F().mov.find(m => m.id === +a); return { r: m.r, v: m.v, f: m.f, m: m.m, x: m.x, q: nom(G(m.g)) || m.q, n: m.n }; }
  const p = P(a), z = p.abonos.find(z => z.id === +i), hasta = suma(p.abonos.slice(0, p.abonos.indexOf(z) + 1).filter(o => !o.x || o === z), o => o.v), tot = z.tot ?? cobro(p);
  const pt = partesDe(z.r).map(([p, a]) => ({ n: p.n, v: a.v, falta: a.tot ? a.falta : null }));
  if (pt.length > 1) return { r: z.r, v: suma(pt, x => x.v), f: z.f, m: z.m, x: z.x, q: artista(p), n: juntar(pt.map(x => x.n)), partes: pt, tot: pt.every(x => x.falta !== null) ? 1 : 0, falta: suma(pt, x => x.falta || 0) };
  return { r: z.r, v: z.v, f: z.f, m: z.m, x: z.x, q: artista(p), n: p.n, sub: p.tipo, tot, falta: z.falta ?? Math.max(0, tot - hasta), sin: !tot };
}
let archivoRecibo = null;
async function dibujaRecibo(o) {
  const c = document.createElement('canvas'), W0 = 1080, H0 = 1500 + 92 * Math.max(0, (o.partes?.length || 0) - 2), g = c.getContext('2d'); c.width = W0; c.height = H0;
  const logo = new Image(); logo.src = 'logo-ds.webp';
  await Promise.all([logo.decode().catch(() => {}), document.fonts.load('600 90px Newsreader'), document.fonts.load('600 40px Inter')].map(x => Promise.resolve(x).catch(() => {})));
  const T = '#1c1814', S1 = '#625a4d', B1 = '#7f5520', L = '#e6dfd3', M = 90, txt = (t, x, y, f, col = T, al = 'left', mx = W0 - 2 * M) => { g.font = f; g.fillStyle = col; g.textAlign = al; let s = String(t); while (s.length > 2 && g.measureText(s).width > mx) s = s.slice(0, -2).trimEnd() + '…'; g.fillText(s, x, y); };
  g.fillStyle = '#fffdf9'; g.fillRect(0, 0, W0, H0); g.fillStyle = B1; g.fillRect(0, 0, W0, 14);
  if (logo.naturalWidth) g.drawImage(logo, M, 80, 110 * logo.naturalWidth / logo.naturalHeight, 110);
  txt('DEITIES', W0 - M, 155, '600 60px Newsreader, serif', T, 'right');
  txt('Recibo de pago', M, 320, '600 88px Newsreader, serif'); txt(o.r, M, 390, '600 44px Inter, sans-serif', B1); txt(fechaRec(o.f), W0 - M, 390, '400 38px Inter, sans-serif', S1, 'right');
  g.fillStyle = '#f3efe7'; g.beginPath(); if (g.roundRect) g.roundRect(M, 450, W0 - 2 * M, 220, 36); else g.rect(M, 450, W0 - 2 * M, 220); g.fill();
  txt('Recibimos', M + 50, 525, '400 38px Inter, sans-serif', S1); txt(plata(o.v), M + 50, 625, '700 92px Inter, sans-serif');
  let y = 770; const fila = (t, v, f = '600') => { txt(t, M, y, '400 38px Inter, sans-serif', S1, 'left', 500); txt(v, W0 - M, y, `${f} 40px Inter, sans-serif`, T, 'right', 600); g.fillStyle = L; g.fillRect(M, y + 32, W0 - 2 * M, 2); y += 92; };
  fila('De', o.q); if (!o.partes) fila('Por', o.n); if (o.sub) fila('Tipo', o.sub); if (o.m && o.m !== 'Sin especificar') fila('Medio', o.m); if (o.partes) { o.partes.forEach(x => fila(x.n, plata(x.v))); if (o.tot) fila(o.falta ? 'Falta entre todos' : 'Estado', o.falta ? plata(o.falta) : 'Pagado completo', '700'); } else if (o.tot) { fila('Valor acordado', plata(o.tot)); fila(o.falta ? 'Falta por pagar' : 'Estado', o.falta ? plata(o.falta) : 'Pagado completo', '700'); } else if (o.sin) fila('Valor acordado', 'Por definir');
  txt('Este recibo no es una factura electrónica.', M, H0 - 130, '400 32px Inter, sans-serif', S1); txt('Ejemplo con datos inventados.', M, H0 - 82, '400 32px Inter, sans-serif', S1);
  if (o.x) { g.save(); g.translate(W0 / 2, 860); g.rotate(-.3); g.globalAlpha = .75; txt('ANULADO', 0, 0, '700 190px Inter, sans-serif', '#a1332a', 'center'); g.restore(); }
  return c;
}
const fechaRec = f => `${deF(f).getDate()} de ${MESES[deF(f).getMonth()]} de ${f.slice(0, 4)}`;
const comparte = () => matchMedia('(pointer: coarse)').matches && archivoRecibo && navigator.canShare?.({ files: [archivoRecibo] });
Object.assign(A, {
  recibo: async ref => {
    const o = datosRecibo(ref), c = await dibujaRecibo(o), url0 = c.toDataURL('image/png'); archivoRecibo = null;
    const bin = atob(url0.split(',')[1]); archivoRecibo = new File([Uint8Array.from(bin, z => z.charCodeAt(0))], `${o.r}.png`, { type: 'image/png' });
    ventana(`Recibo ${o.r}`, `<img class="recibo" src="${url0}" alt="Recibo ${o.r}. ${esc(o.q)} pagó ${plata(o.v)} por ${esc(o.n)}.${o.tot ? o.falta ? ` Faltan ${plata(o.falta)}.` : ' Pagado completo.' : ''}"><div class="acciones col">${o.x ? '' : `${b('compartir', '', comparte() ? 'Compartir recibo' : 'Descargar recibo', 'btn lleno')}${b('warec', ref, 'Escribir por WhatsApp', 'btn hueco')}`}${ref[0] === 'm' && !o.x && R().caja ? b('nulmov', ref.split('|')[1], 'Anular ingreso', 'btn hueco') : ref[0] === 'p' ? b('irpagos', ref.split('|')[1], 'Ver el proyecto', 'btn hueco') : ''}</div>`);
  },
  compartir: async () => { if (comparte()) { try { await navigator.share({ files: [archivoRecibo] }); } catch {} return; } const a = document.createElement('a'); a.href = URL.createObjectURL(archivoRecibo); a.download = archivoRecibo.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); },
  warec: ref => { const o = datosRecibo(ref); wa(`Hola, ${o.q}. Recibí tu pago de ${plata(o.v)} por ${o.n}. Tu recibo es el ${o.r}.${o.tot ? o.falta ? ` Quedan ${plata(o.falta)} por pagar.` : ' Quedó todo pago.' : ''} ¡Gracias!`); },
});

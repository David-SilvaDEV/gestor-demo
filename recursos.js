// Recursos: equipos, préstamos y salidas, reparaciones, espacios, programas y lista de compras. Todo vive en S.recu.
// eq = equipos: ic = icono (clave de ICOE, dice también el tipo), ma = marca, se = serial, lug = dónde se guarda, x = por qué ya no está. rep = fallas y arreglos: abierta mientras fin esté vacío, tal = 1 si lo están arreglando.
// sal = préstamos y salidas: ev = 1 si es para un evento, w = quién responde (equipo) o g y q si es de fuera, vu = cuándo vuelve, it = [{ e: equipo, f: cuándo volvió, no: 1 si no volvió }], fin = cuando ya no falta nada.
// El dinero no se copia: si una compra o un arreglo está en Finanzas, aquí solo queda gid, el número de ese gasto. Las suscripciones son gastos fijos; prog guarda lo demás y las licencias sin renovación.
const ICOE = {
  mic: ['Micrófono', '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M9 21h6"/>', 'Micrófonos', /microf|\bmic\b/],
  aud: ['Audífonos', '<path d="M4 15v-2.500a8 8 0 0 1 16 0V15"/><rect x="3" y="14" width="4.500" height="6.500" rx="1.800"/><rect x="16.500" y="14" width="4.500" height="6.500" rx="1.800"/>', 'Sonido', /audifono|diadema/],
  par: ['Parlante', '<rect x="6" y="3" width="12" height="18" rx="2.500"/><circle cx="12" cy="14.500" r="3.300"/><circle cx="12" cy="7.300" r="1.300"/>', 'Sonido', /parlante|monitor|bafle|cabina activa/],
  int: ['Interfaz', '<rect x="2.500" y="7" width="19" height="10" rx="2.500"/><circle cx="7.500" cy="12" r="1.800"/><circle cx="13" cy="12" r="1.800"/><path d="M18 10.500v3"/>', 'Sonido', /interfaz|interface|tarjeta|preamp/],
  mix: ['Consola', '<path d="M6 4v16M12 4v16M18 4v16"/><path d="M4 9h4M10 15h4M16 7.500h4" stroke-width="3"/>', 'Sonido', /consola|mezclador|controlador/],
  amp: ['Amplificador', '<rect x="3" y="5" width="18" height="15" rx="2.500"/><path d="M3 10h18M7 7.500h.100M10 7.500h.100M13 7.500h.100"/><circle cx="12" cy="15" r="2.800"/>', 'Sonido', /amplificador|\bampli/],
  gui: ['Guitarra', '<path d="m20 4-8 8M18 3l3 3"/><path d="M13.500 13.500c1 2.500-.300 3.500-1.500 4.500-1 .900-.800 3-3.500 3S3 18 3 15.500 5 13 6 12s2-2.500 4.500-1.500"/><circle cx="8.700" cy="15.300" r="1.200"/>', 'Instrumentos', /guitarra|ukelele|tiple|cuatro/],
  baj: ['Bajo', '<path d="m21 3-9.500 9.500M17.500 4l2.500 2.500"/><path d="M13 14.500c.500 3-2 3-2.500 5-.300 1.300-1.600 1.700-3.300 1.200C4.700 20 3.500 18.500 3.200 16.500c-.200-1.500.300-2.700 1.600-3 2-.500 2-3 5-2.500"/><path d="m7 15 2 2"/>', 'Instrumentos', /\bbajo\b/],
  tec: ['Teclado', '<rect x="2.500" y="6" width="19" height="12" rx="2"/><path d="M7.200 12v6M12 12v6M16.800 12v6M5.800 6v6h2.800V6M10.600 6v6h2.800V6M15.400 6v6h2.800V6"/>', 'Instrumentos', /teclado|piano|sintetizador|midi/],
  bat: ['Percusión', '<ellipse cx="12" cy="10" rx="8.500" ry="3.500"/><path d="M3.500 10v6.500c0 2 3.800 3.500 8.500 3.500s8.500-1.500 8.500-3.500V10M9 9 4 3.500M15 9l5-5.500"/>', 'Instrumentos', /bateria|tambor|percusion|caja|cajon|conga|bongo/],
  com: ['Computador', '<rect x="4.500" y="5" width="15" height="10.500" rx="1.800"/><path d="M2.500 19h19"/>', 'Computadores', /computador|portatil|\bmac|laptop/],
  dis: ['Disco', '<rect x="5" y="3" width="14" height="18" rx="2.500"/><circle cx="12" cy="10" r="3.500"/><path d="M8.500 17.500h.100M12 17.500h3.500"/>', 'Computadores', /disco|memoria|usb/],
  cab: ['Cable', '<path d="M4 3.500v4M8 3.500v4M3 7.500h6v3a3 3 0 0 1-6 0zM6 13.500V16a4 4 0 0 0 8 0V9a3.500 3.500 0 0 1 7 0v11.500"/>', 'Cables y accesorios', /cable|conector|extension/],
  bas: ['Base', '<path d="M12 14v6M12 14 7 20.500M12 14l5 6.500M12 14V7l7-4M12 7 7.500 9.500"/>', 'Cables y accesorios', /\bbase|atril|soporte|tripode/],
  cam: ['Cámara', '<path d="M3 8.500h4L8.500 6h7L17 8.500h4V19H3z"/><circle cx="12" cy="13.500" r="3.300"/>', 'Otros', /camara|lente/],
  luz: ['Luz', '<path d="M9 17.500c0-2.500-3-3.800-3-7.500a6 6 0 0 1 12 0c0 3.700-3 5-3 7.500zM9.500 21h5"/>', 'Otros', /\bluz|luces|lampara/],
  mue: ['Mueble', '<path d="M7 3.500v8M17 3.500v8M7 5h10M5 11.500h14V15H5zM6.500 15v5.500M17.500 15v5.500"/>', 'Otros', /silla|mesa|mueble|escritorio|panel/],
  otr: ['Otro', '<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>', 'Otros'],
};
const GRUPOSE = [...new Set(Object.values(ICOE).map(x => x[2]))];
const HERR = '<path d="M14.500 6.500a4.500 4.500 0 0 1 5.700-1l-2.700 2.700.300 2 2 .300 1.200-1.200A4.500 4.500 0 0 1 14.500 13L7.500 20.300a2.100 2.100 0 0 1-3-3L11.800 10a4.500 4.500 0 0 1 2.700-3.500z"/>';
const SALE = O + '<path d="M9 15 15 9M10 9h5v5"/>';
// Estado de un equipo: [nombre, dibujo, color de la lista de estados]
const ESTR = { ok: ['Disponible', EST.ok[1], 'ok'], fuera: ['Fuera', SALE, 'proc'], tarde: ['No ha vuelto', EST.tarde[1], 'tarde'], falla: ['Con una falla', '<path d="M12 4 21 19.500H3zM12 10v4.500M12 17v.100"/>', 'espera'], taller: ['En reparación', HERR, 'aprobar'] };
const LUGE = ['Estudio', 'Estación del productor', 'Otro lugar'];
const NOESTA = ['Vendido', 'Perdido', 'Se dañó', 'Regalado'];

/* Reglas */
const Rc = () => S.recu, Eq = id => Rc().eq.find(e => e.id === +id), Sal = id => Rc().sal.find(s => s.id === +id);
const equipos = () => Rc().eq.filter(e => !e.x);
const faltanS = s => s.it.filter(i => !i.f), salDe = e => Rc().sal.find(s => !s.fin && s.it.some(i => i.e === e.id && !i.f)), repDe = e => e.rep.find(r => !r.fin);
const tardeS = s => !s.fin && s.vu < iso();
const estE = e => { const s = salDe(e), r = repDe(e); return s ? tardeS(s) ? 'tarde' : 'fuera' : r ? r.tal ? 'taller' : 'falla' : 'ok'; };
const saleE = e => !salDe(e) && estE(e) !== 'taller';
const abiertasS = () => Rc().sal.filter(s => !s.fin).sort((a, z) => a.vu.localeCompare(z.vu));
const prestadas = (w = U.yo) => abiertasS().filter(s => s.w === w);
const quienS = s => s.w ? s.w === U.yo ? 'tú' : W(s.w).n : nom(G(s.g)) || s.q, corS = s => s.w && s.w !== U.yo ? quienS(s).split(' ')[0] : quienS(s);
const nomEq = e => e.cant > 1 ? `${e.n} (${e.cant})` : e.n, nomsS = (s, l = s.it) => juntar(l.map(i => nomEq(Eq(i.e))));
const elDia = f => cuando(f).replace(/^(?=\S+ \d)/, 'el ');
const volvia = s => s.vu < iso() ? `volvía ${s.vu === iso(-1) ? 'ayer' : elDia(s.vu)}` : `vuelve ${elDia(s.vu)}`;
// Si el gasto se anuló en Finanzas, el costo deja de contar.
const deGasto = (g, v) => { const x = g && bgas(g); return x ? x.x ? 0 : x.v : v || 0; };
const costoE = e => deGasto(e.gid, e.v), costoR = r => deGasto(r.gid, 0);
const fraseE = e => { const s = salDe(e), r = repDe(e); return s ? `${s.ev ? mayus(s.para) : s.w === U.yo ? 'Contigo' : `Con ${corS(s)}`}, ${volvia(s)}` : r ? `${ESTR[r.tal ? 'taller' : 'falla'][0]}: ${bajo(r.n)}` : ESTR.ok[0]; };
const cierraS = s => { s.fin = faltanS(s).length ? '' : iso(); };
const suscrip = () => F().fijos.filter(x => !x.x && x.tipo === 'Suscripción');
const proximoF = x => { for (let n = -3; n <= 13; n++) { const ym = masYm(esteMes(), n), f = venceEn(x, ym); if (f && !cubierto(x, ym)) return { f, ym }; } return null; };
const deFijo = x => Rc().prog.find(p => p.fijo === x.id);

function completarRecursos(s) {
  if (!s.recu) {
    const r = s.recu = { eq: [], sal: [], prog: [], com: [] }, id = () => ++s.n, el = s.equipo.find(w => w.id === 2 && !w.x), pan = s.fin.gastos.find(g => g.id === 41 && g.n === 'Paneles para la cabina');
    const eq = (n, ic, ma, se, v, o = {}) => { const e = { id: id(), n, ic, ma, se, v, f: '', cant: 1, lug: 'Estudio', nota: '', rep: [], x: '', ...o }; r.eq.push(e); return e; };
    eq('Micrófono de voces', 'mic', 'Aurora', 'AU-20417', 1450000); const din = eq('Micrófono de mano', 'mic', 'Tambo', 'TB-3381', 420000);
    const aud = eq('Audífonos de estudio', 'aud', 'Tambo', '', 300000); eq('Monitores', 'par', 'Cauce', 'CA-771', 1900000, { cant: 2 }); eq('Interfaz de audio', 'int', 'Aurora', 'AU-55102', 980000);
    const gui = eq('Guitarra acústica', 'gui', 'Sauce', '', 850000), tec = eq('Teclado controlador', 'tec', 'Cauce', 'CA-1190', 640000, { lug: 'Estación del productor' });
    eq('Computador del estudio', 'com', '', '', 5200000); eq('Cables de micrófono', 'cab', '', '', 180000, { cant: 6 }); const bas = eq('Bases de micrófono', 'bas', '', '', 160000, { cant: 2 }); eq('Paneles de la cabina', 'mue', '', '', 320000, pan ? { gid: 41, f: pan.f } : {});
    gui.rep.push({ id: id(), n: 'Suena un traste', f: iso(-6), fin: '', tal: 0, q: '' }); tec.rep.push({ id: id(), n: 'Una tecla pegada', f: iso(-70), fin: iso(-62), tal: 1, q: 'Taller del barrio' });
    if (el) r.sal.push({ id: id(), ev: 0, w: el.id, g: 0, q: '', para: 'Terminar una pista en su casa', f: iso(-4), vu: iso(1), it: [{ e: aud.id, f: '' }], fin: '' });
    r.sal.push({ id: id(), ev: 1, w: 1, g: 0, q: '', para: 'Presentación en un café', f: iso(-48), vu: iso(-47), it: [{ e: din.id, f: iso(-47) }, { e: bas.id, f: iso(-47) }], fin: iso(-47) });
    r.prog.push({ id: id(), n: 'Afinador de voces', para: 'Corregir la afinación', lug: 'Computador del estudio', fijo: 0, lic: 'Compra única', v: 390000 });
    r.com.push({ id: id(), n: 'Filtro para el micrófono', v: 90000, pri: 1, nota: 'El de ahora está roto.', u: '', q: 1, f: iso(-5) }, { id: id(), n: 'Disco para copias de seguridad', v: 420000, pri: 0, nota: '', u: '', q: 1, f: iso(-12) });
  }
  return s;
}

/* Pantalla */
const RTABS = ['Equipos', 'Préstamos', 'Reparaciones', 'Espacios', 'Programas', 'Compras'];
function recursos() {
  if (!R().recursos) return misPrestados();
  const t = RTABS.includes(U.rtab) ? U.rtab : RTABS[0], n = { Préstamos: abiertasS().length, Reparaciones: equipos().filter(repDe).length, Compras: Rc().com.length };
  const bt = { Equipos: ['aparato', 'Agregar equipo'], Préstamos: ['sacar', 'Prestar o sacar'], Reparaciones: ['falla', 'Anotar una falla'], Programas: ['programa', 'Agregar programa'], Compras: ['comprar', 'Agregar a la lista'] }[t];
  return cabeza() + `<div class="cab"><h1>Recursos</h1>${bt ? b('dlg', bt[0], svg(I.mas) + bt[1], 'btn lleno') : ''}</div>
  <div class="estados ftabs" role="group" aria-label="Secciones de Recursos">${RTABS.map(x => `<button data-a="rtab" data-x="${x}" aria-pressed="${x === t}">${x}${n[x] ? `<span>${n[x]}</span>` : ''}</button>`).join('')}</div>
  <div class="hoja fin1">${{ Equipos: rEquipos, Préstamos: rPrestamos, Reparaciones: rReparar, Espacios: rEspacios, Programas: rProgramas, Compras: rCompras }[t]()}</div>`;
}
const bolaE = (e, k = estE(e)) => `<span class="bola c-${e.x ? 'pend' : ESTR[k][2]}">${svg(ICOE[e.ic][1])}</span>`;
const estR = (k, t) => `<span class="est c-${ESTR[k][2]}">${svg(ESTR[k][1])}<span>${esc(t || ESTR[k][0])}</span></span>`;
const filaE = e => { const k = estE(e); return `<button class="eqf tinte c-${ESTR[k][2]}" data-a="vereq" data-x="${e.id}">${bolaE(e, k)}<span class="tit"><b>${esc(nomEq(e))}</b><i>${esc([e.ma, e.lug].filter(Boolean).join(', '))}</i></span>${estR(k, fraseE(e))}${svg(I.der)}</button>`; };
function rEquipos() {
  const l = equipos(), q = norm(U.rq), ver = l.filter(e => (!U.rest || estE(e) === U.rest) && (!q || norm([e.n, e.ma, e.se, e.lug, ICOE[e.ic][0], ICOE[e.ic][2]].join(' ')).includes(q))), no = Rc().eq.filter(e => e.x), chip = ([k, v]) => b('rest', k, svg(v[1]) + v[0] + `<small>${l.filter(e => estE(e) === k).length}</small>`, `chip c-${v[2]}`, `aria-pressed="${U.rest === k}"`);
  return `<section><div class="clave"><button class="plegar" data-a="clave" data-x="" aria-expanded="${!U.plegada}"><span>Colores y símbolos</span>${svg(I.der)}</button>${U.plegada ? U.rest ? `<div class="activos">${chip([U.rest, ESTR[U.rest]])}</div>` : '' : `<div class="activos">${Object.entries(ESTR).map(chip).join('')}</div>`}</div>
  <div class="busca">${svg(I.busca)}<input class="campo" data-q="rq" type="search" placeholder="Equipo, marca o serial" aria-label="Buscar equipos" value="${esc(U.rq)}"></div>
  ${R().dinero && l.length ? `<p class="nota">${cuenta(l.length, 'equipo', 'equipos')}. Costaron ${plata(suma(l, costoE))} en total.</p>` : ''}</section>
  ${GRUPOSE.map(g => [g, ver.filter(e => ICOE[e.ic][2] === g)]).filter(x => x[1].length).map(([g, x]) => seccion(g, '', '', `<div class="grupo">${x.map(filaE).join('')}</div>`)).join('') || nada(l.length ? 'Ningún equipo coincide. Prueba con otro nombre o quita el filtro.' : 'Agrega el primer equipo del estudio.')}
  ${no.length ? `<details class="quit"><summary>Ya no están (${no.length})</summary><ul class="lista">${no.map(e => `<li><button class="deper" data-a="vereq" data-x="${e.id}"><b>${esc(nomEq(e))}</b><span class="der">${esc(e.x)}</span></button></li>`).join('')}</ul></details>` : ''}`;
}
const filaS = s => { const k = tardeS(s) ? 'tarde' : 'fuera', f = faltanS(s).length; return `<li class="${s.fin ? '' : `tinte c-${ESTR[k][2]}`}"><button class="deper" data-a="versal" data-x="${s.id}"><b>${s.ev ? esc(mayus(s.para)) : esc(mayus(quienS(s)))}</b><span class="der">${s.fin ? `Volvió ${fecha(s.fin) === 'hoy' ? 'hoy' : `el ${fecha(s.fin)}`}` : `${f} de ${s.it.length} por volver`}</span><span class="suave">${esc(nomsS(s))}${s.ev ? `. A cargo: ${esc(quienS(s))}` : s.para ? `. ${esc(mayus(s.para))}` : ''}</span>${s.fin ? '' : estR(k, mayus(volvia(s)))}</button></li>`; };
function rPrestamos() {
  const l = abiertasS(), h = Rc().sal.filter(s => s.fin).sort((a, z) => z.f.localeCompare(a.f));
  return seccion('Fuera ahora', '', 'Lo prestado y lo que está en un evento. La campana te avisa un día antes y si no vuelve a tiempo.', l.length ? `<ul class="lista">${l.map(filaS).join('')}</ul>` : nada('Todo está en su sitio.')) + (h.length ? seccion('Historial', '', '', `<ul class="lista">${corte(h, 'frs').map(filaS).join('')}</ul>${masDe(h, 'frs')}`) : '');
}
function rReparar() {
  const l = equipos().filter(repDe), h = Rc().eq.flatMap(e => e.rep.filter(r => r.fin).map(r => [e, r])).sort((a, z) => z[1].fin.localeCompare(a[1].fin)), tot = suma(h, x => costoR(x[1]));
  return seccion('Por arreglar', '', '', l.length ? `<ul class="lista">${l.map(e => { const r = repDe(e), k = r.tal ? 'taller' : 'falla'; return `<li class="tinte c-${ESTR[k][2]}"><b>${esc(nomEq(e))}</b><span class="der suave">Desde ${fecha(r.f) === 'hoy' ? 'hoy' : `el ${fecha(r.f)}`}</span><span class="ancho">${esc(r.n)}</span>${estR(k, r.tal && r.q ? `En reparación, ${r.q}` : '')}<span class="acciones ancho">${b('dlg', `arreglo|${e.id}`, 'Ya quedó')}${r.tal ? '' : b('dlg', `falla|${e.id}|1`, 'Mandar a arreglar')}${b('vereq', e.id, 'Ver equipo', 'enl')}</span></li>`; }).join('')}</ul>` : nada('Nada por arreglar.'))
  + (h.length ? seccion('Ya arreglado', R().dinero && tot ? `<b>${plata(tot)}</b>` : '', '', `<ul class="lista">${corte(h, 'frr').map(([e, r]) => `<li><b>${esc(nomEq(e))}</b><span class="der">${fecha(r.fin)}</span><span class="suave ancho">${esc(r.n)}${r.q ? `. ${esc(r.q)}` : ''}${R().dinero && costoR(r) ? `. ${plata(costoR(r))}` : ''}</span></li>`).join('')}</ul>${masDe(h, 'frr')}`) : '');
}
function rEspacios() {
  const h = iso(), m = ahora(), en = l => S.agenda.filter(e => !e.prop && (e.tipo === 'sesion' ? e.lug === l : e.tipo === 'bloqueo' && l === 'Estudio'));
  return LUGE.slice(0, 2).map(l => {
    const o = en(l), a = o.find(e => e.f === h && e.a <= m && m < e.z), p = o.filter(e => !pasada(e) && e.f <= iso(7) && veEv(e)).sort((x, y) => x.f.localeCompare(y.f) || x.a - y.a), q = equipos().filter(e => e.lug === l && !salDe(e)), k = !a ? 'ok' : a.tipo === 'bloqueo' ? 'tarde' : 'proc';
    return seccion(l, '', '', `<div class="gen"><div><b>${l === 'Estudio' ? 'El espacio principal' : 'Donde trabaja el productor'}</b><span class="est c-${k}">${svg(a ? tipoEv(a)[1] : EST.ok[1])}${a ? `${a.tipo === 'bloqueo' ? 'Cerrado' : 'En uso'} hasta las ${hora(a.z)}` : 'Libre ahora'}</span><span class="suave">${q.length ? `Aquí ${q.length === 1 ? 'está' : 'están'}: ${esc(juntar(q.map(e => bajo(nomEq(e)))))}.` : 'Sin equipos anotados aquí.'}</span></div></div>
    <h3 class="tit3">Próximos 7 días</h3>${p.length ? `<div class="evs">${p.map(e => evento(e, 1)).join('')}</div>` : nada('Nada agendado.')}`);
  }).join('') + `<section class="acciones">${b('ir', 'calendario', 'Ver el calendario', 'btn hueco')}${R().agenda ? b('dlg', 'agendar', 'Agendar sesión', 'btn hueco') : ''}</section>`;
}
function rProgramas() {
  const d = R().dinero, l = suscrip(), o = Rc().prog.filter(p => !p.fijo), ex = p => p ? [p.para, p.lug && `En ${bajo(p.lug)}`].filter(Boolean).join('. ') : '';
  const mes = Math.round(suma(l, x => parteDe(x) / x.cada));
  return seccion('Con renovación', d && l.length ? `<b>${plata(mes)} al mes</b>` : '', 'Son las mismas suscripciones de los gastos fijos en Finanzas. La campana avisa antes de cada pago.', l.length ? `<ul class="lista">${l.map(x => { const p = proximoF(x), f = p?.f || '', k = f && f < iso() ? 'tarde' : f && f <= iso(x.cada === 12 ? 7 : 3) ? 'espera' : 'ok', de = ex(deFijo(x)); return `<li class="tinte c-${k}"><b>${esc(x.n)}</b><b class="der">${d ? `${plata(x.v)} ${x.cada === 12 ? 'al año' : 'al mes'}` : ''}</b>${de ? `<span class="suave ancho">${esc(de)}</span>` : ''}<span class="est c-${k} ancho">${ico(k)}${!f ? 'Al día' : k === 'tarde' ? `Se vencía ${elDia(f)}` : `Se renueva ${elDia(f)}`}</span><span class="acciones ancho">${d && k !== 'ok' ? b('dlg', `pagarfijo|${x.id}|${p.ym}`, 'Anotar pago') : ''}${d ? b('dlg', `fijo|${x.id}`, 'Cambiar valor o fecha', 'enl') : ''}${b('dlg', `programa|f|${x.id}`, de ? 'Cambiar detalles' : 'Agregar detalles', 'enl')}</span></li>`; }).join('')}</ul>` : nada('No hay suscripciones.'))
  + seccion('Sin renovación', '', 'Programas y efectos que se compran una vez o son gratis.', o.length ? `<ul class="lista">${o.map(p => `<li><b>${esc(p.n)}</b><b class="der">${p.lic === 'Gratis' ? 'Gratis' : d && p.v ? plata(p.v) : ''}</b>${ex(p) ? `<span class="suave ancho">${esc(ex(p))}</span>` : ''}<span class="enls ancho">${b('dlg', `programa|p|${p.id}`, 'Editar', 'enl', `aria-label="Editar ${esc(p.n)}"`)}${b('quitaprog', p.id, 'Eliminar', 'enl', `aria-label="Eliminar ${esc(p.n)}"`)}</span></li>`).join('')}</ul>` : nada('Nada por ahora.'));
}
function rCompras() {
  const l = [...Rc().com].sort((a, z) => z.pri - a.pri || a.f.localeCompare(z.f)), d = R().dinero, sin = l.filter(c => !c.v).length;
  return seccion('Por comprar', d && l.length ? `<b>${plata(suma(l, c => c.v))}</b>` : '', d && l.length ? `Es lo que costaría todo${sin ? `, sin contar ${cuenta(sin, 'cosa sin precio', 'cosas sin precio')}` : ''}.` : '', l.length ? `<ul class="lista">${l.map(c => `<li class="${c.pri ? 'tinte c-espera' : ''}"><b>${esc(c.n)}</b><b class="der">${d ? c.v ? plata(c.v) : 'Sin precio' : ''}</b>${c.nota ? `<span class="suave ancho">${esc(c.nota)}</span>` : ''}${c.pri ? `<span class="est c-espera ancho">${ico('tarde')}Urgente</span>` : ''}<span class="acciones ancho">${b('dlg', `comprado|${c.id}`, 'Ya lo compré')}<span class="enls">${c.u ? enlace(c.u) : ''}${b('dlg', `comprar|${c.id}`, 'Editar', 'enl', `aria-label="Editar ${esc(c.n)}"`)}${b('quitacom', c.id, 'Quitar', 'enl', `aria-label="Quitar ${esc(c.n)}"`)}</span></span></li>`).join('')}</ul>` : nada('Anota aquí lo que le hace falta al estudio.'));
}
// Quien no maneja los recursos solo ve lo que tiene a su nombre, sin costos.
function misPrestados() {
  const l = prestadas(), h = Rc().sal.filter(s => s.fin && s.w === U.yo).sort((a, z) => z.f.localeCompare(a.f)), uno = s => { const k = tardeS(s) ? 'tarde' : 'fuera'; return `<section><div class="grupo">${s.it.map(i => { const e = Eq(i.e); return `<div class="eqf tinte c-${i.f ? 'ok' : ESTR[k][2]}">${bolaE(e, i.f ? 'ok' : k)}<span class="tit"><b>${esc(nomEq(e))}</b><i>${esc(e.ma)}</i></span>${i.f ? estR('ok', 'Ya lo devolviste') : estR(k, mayus(volvia(s)))}</div>`; }).join('')}</div>${s.para ? `<p class="nota">Para: ${esc(bajo(s.para))}.</p>` : ''}</section>`; };
  return cabeza() + `<div class="cab"><h1>Equipo prestado</h1></div><div class="hoja fin1">${l.map(uno).join('') || nada('No tienes equipos prestados.')}${h.length ? seccion('Antes', '', '', `<ul class="lista">${h.map(s => `<li><b>${esc(nomsS(s, s.it))}</b><span class="der suave">${fecha(s.f)}</span></li>`).join('')}</ul>`) : ''}</div>`;
}
const txtRecursos = () => { if (!R().recursos) return prestadas().length ? cuenta(suma(prestadas(), s => faltanS(s).length), 'equipo por devolver', 'equipos por devolver') : 'No tienes nada prestado'; const l = equipos(), f = l.filter(salDe).length, r = l.filter(repDe).length; return juntar([cuenta(l.length, 'equipo', 'equipos'), f && `${f} fuera`, r && `${r} por arreglar`].filter(Boolean)); };

/* Ventanas */
let abiertoR = null;
function historiaE(e) {
  const d = R().dinero, l = [];
  Rc().sal.forEach(s => { const i = s.it.find(i => i.e === e.id); if (i) l.push([s.f, `${s.ev ? mayus(s.para) : `Prestado a ${s.w === U.yo ? 'ti' : quienS(s)}${s.para ? `, para ${bajo(s.para)}` : ''}`}. ${i.no ? 'No volvió' : i.f ? `Volvió ${fecha(i.f) === 'hoy' ? 'hoy' : `el ${fecha(i.f)}`}` : 'Sigue fuera'}`]); });
  e.rep.forEach(r => l.push([r.f, `Falla: ${bajo(r.n)}. ${r.fin ? `Arreglado ${fecha(r.fin) === 'hoy' ? 'hoy' : `el ${fecha(r.fin)}`}${r.q ? `, ${r.q}` : ''}${d && costoR(r) ? `, ${plata(costoR(r))}` : ''}` : 'Sin arreglar'}`]));
  if (e.f) l.push([e.f, 'Se compró']); if (e.x) l.push([e.fx, `Ya no está: ${bajo(e.x)}${e.nx ? `. ${e.nx}` : ''}`]);
  return l.sort((a, z) => z[0].localeCompare(a[0]));
}
function verEq(id) {
  const e = Eq(id); if (!e || !R().recursos) return; const s = salDe(e), r = repDe(e), k = estE(e), h = historiaE(e);
  ventana(nomEq(e), `<div class="eqv">${bolaE(e, k)}${e.x ? `<span class="est c-pend">${esc(e.x)}</span>` : estR(k, fraseE(e))}</div>${r && s ? `<p class="ojo cruce">Tiene una falla: ${esc(bajo(r.n))}.</p>` : ''}
    <dl>${datoS('Tipo', ICOE[e.ic][0])}${datoS('Marca', esc(e.ma))}${datoS('Serial', esc(e.se))}${datoS('Se guarda en', esc(e.lug))}${R().dinero ? datoS('Costo', costoE(e) && plata(costoE(e))) : ''}${datoS('Nota', esc(e.nota))}</dl>
    <div class="acciones col">${e.x ? b('altaeq', e.id, 'Volver a ponerlo', 'btn hueco') : `${s ? b('versal', s.id, s.ev ? 'Ver la salida' : 'Ver el préstamo', 'btn lleno') : ''}${r ? b('dlg', `arreglo|${e.id}`, 'Ya quedó arreglado', s ? 'btn hueco' : 'btn lleno') : ''}${saleE(e) ? b('dlg', `sacar|${e.id}`, 'Prestar o sacar', r ? 'btn hueco' : 'btn lleno') : ''}${b('dlg', `falla|${e.id}`, r ? 'Cambiar la falla' : 'Anotar una falla', 'btn hueco')}${b('dlg', `aparato|${e.id}`, 'Editar', 'btn hueco')}${b('dlg', `bajaeq|${e.id}`, 'Ya no está', 'btn hueco')}`}</div>
    <h3 class="tit3">Historial</h3>${h.length ? `<ul class="movs his">${h.map(([f, t]) => `<li><b>${mayus(fecha(f))}</b>${esc(t)}</li>`).join('')}</ul>` : '<p class="suave">Todavía no ha salido ni se ha dañado.</p>'}`);
  abiertoR = ['eq', e.id];
}
function verSal(id) {
  const s = Sal(id), man = R().recursos; if (!s || !(man || s.w === U.yo)) return; const k = tardeS(s) ? 'tarde' : 'fuera', f = faltanS(s);
  ventana(s.ev ? mayus(s.para) : s.w === U.yo ? 'Lo que tienes prestado' : `Prestado a ${quienS(s)}`, `<p>${s.fin ? estR('ok', f.length ? '' : 'Todo cerrado') : estR(k, mayus(volvia(s)))}</p><dl>${s.ev ? datoS('A cargo', esc(mayus(quienS(s)))) : datoS('Para qué', esc(s.para))}${datoS('Salió', mayus(fecha(s.f)))}${datoS('Vuelve', s.fin ? '' : mayus(cuando(s.vu)))}</dl>
    <h3 class="tit3">${s.fin || !man ? 'Equipos' : 'Marca lo que va volviendo'}</h3><div class="checks">${s.it.map((i, n) => { const e = Eq(i.e), t = `<span><b>${esc(nomEq(e))}</b><i>${i.no ? 'No volvió' : i.f ? `Volvió ${fecha(i.f) === 'hoy' ? 'hoy' : `el ${fecha(i.f)}`}` : 'Falta que vuelva'}</i></span>`, y = svg(i.f && !i.no ? EST.ok[1] : i.no ? EST.tarde[1] : O); return man && !s.fin && !i.no ? `<button type="button" class="marca1" data-a="volvio" data-x="${s.id}|${n}" aria-pressed="${!!i.f}">${y}${t}</button>` : `<div class="marca1">${y}${t}</div>`; }).join('')}</div>
    ${!man ? '' : s.fin ? '' : `<div class="acciones col">${b('volviotodo', s.id, f.length === s.it.length ? 'Volvió todo' : 'Volvió lo que faltaba', 'btn lleno')}${b('dlg', `plazosal|${s.id}`, 'Cambiar la fecha', 'btn hueco')}${s.w === U.yo ? '' : b('wasal', s.id, 'Escribir por WhatsApp', 'btn hueco')}${b('quitarsal', s.id, 'Lo anoté por error', 'btn hueco')}</div><p class="nota">Si algo volvió dañado, márcalo aquí y después anota la falla en ese equipo.</p>`}`);
  abiertoR = ['sal', s.id];
}
// Si la ventana está abierta, se vuelve a dibujar con el cambio.
const cambioR = fn => { const a = $('#dlg').open && !D && abiertoR, f = document.activeElement?.dataset; cambio(fn); if (a) { (a[0] === 'eq' ? verEq : verSal)(a[1]); if (f?.a) $(`#dlg [data-a="${f.a}"][data-x="${CSS.escape(f.x || '')}"]`)?.focus({ preventScroll: true }); } };

function avisosRec(pon) {
  const man = R().recursos;
  for (const s of abiertasS()) {
    if (!(man || s.w === U.yo) || s.vu > iso(1)) continue; const l = faltanS(s), n = nomsS(s, l), t = s.vu < iso(), mio = s.w === U.yo;
    pon(t ? 'tarde' : 'espera', 1, mio && !man ? `${t ? 'Tenías que devolver' : 'Te toca devolver'} ${bajo(n)}` : `${t ? 'Sin volver' : `Por volver ${cuando(s.vu)}`}: ${bajo(n)}`, `${mio && !man ? '' : s.ev ? `${mayus(s.para)}, ` : mio ? 'A tu cargo, ' : `Prestado a ${corS(s)}, `}${volvia(s)}`.replace(/^./, c => c.toUpperCase()), 'r' + s.id, '', SALE);
  }
}

/* Formularios */
const elegirIco = (v = '') => `<fieldset class="icos"><legend>Icono</legend><div>${Object.entries(ICOE).map(([k, x]) => `<label><input type="radio" name="ic" id="f-ic-${k}" value="${k}" ${k === v ? 'checked' : ''}><span>${svg(x[1])}<i>${x[0]}</i></span></label>`).join('')}</div></fieldset>`;
// Mientras no se toque un icono, se propone según el nombre.
const proponIco = f => { const l = [...f.elements.ic], t = document.activeElement; if (t?.name === 'ic') f.dataset.ic = 1; if (f.dataset.ic) return; const n = norm(f.elements.n.value), k = Object.keys(ICOE).find(k => ICOE[k][3]?.test(n)); l.forEach(i => { i.checked = i.value === k; }); };
const nuevoEq = x => { const e = { id: nuevoId(), n: '', ic: 'otr', ma: '', se: '', v: 0, f: '', cant: 1, lug: 'Estudio', nota: '', rep: [], x: '', ...x }; Rc().eq.push(e); return e; };
const texto = (d, k, mal) => { const t = (d.get(k) || '').trim(); if (!t && mal) throw mal; return t; };
Object.assign(DLG, {
  aparato: id => { const e = id && Eq(id), d$ = R().dinero, val = x => e ? `value="${esc(x)}"` : ''; return { t: e ? 'Editar equipo' : 'Agregar equipo', s: e ? '' : 'Con el nombre basta. Lo demás puede esperar.', ok: 'Guardar',
    h: campo('n', 'Nombre', `required placeholder="Micrófono de voces" ${val(e?.n)}`) + elegirIco(e?.ic) + ops('lug', '¿Dónde se guarda?', LUGE, e?.lug || 'Estudio') + `<details ${e ? 'open' : ''}><summary>Marca, serial y cantidad</summary><div>${campo('ma', 'Marca', val(e?.ma))}${campo('se', 'Serial', val(e?.se))}${campo('cant', '¿Cuántos son?', `inputmode="numeric" maxlength="3" value="${e?.cant || 1}"`, 'Se prestan juntos. Si prestas unos sí y otros no, agrégalos por separado.')}${campo('nota', 'Nota', val(e?.nota))}</div></details>` +
      (!d$ ? '' : e?.gid && bgas(e.gid) ? '<p class="nota">El costo sale del gasto que está en Finanzas.</p>' : `<details><summary>Costo</summary><div>${campo('v', '¿Cuánto costó?', `inputmode="numeric" data-plata value="${e?.v ? plata(e.v) : ''}"`)}${e ? '' : `<label class="w" style="margin-top:.6rem"><input type="checkbox" name="fin" id="f-fin" value="1"><span>Lo acabo de comprar<i>Se anota también como inversión en Finanzas.</i></span></label><div id="z-fin">${origen()}${cFecha()}</div>`}</div></details>`),
    sync(f) { if (!e) proponIco(f); if (f.elements.fin) { $('#z-fin').hidden = !f.elements.fin.checked; syncO(f); } },
    go(d) {
      const y = { n: texto(d, 'n', 'Escribe el nombre.'), ic: d.get('ic') || 'otr', lug: d.get('lug'), ma: texto(d, 'ma'), se: texto(d, 'se'), nota: texto(d, 'nota'), cant: Math.max(1, numero(d.get('cant'))) }; if (d.has('v')) y.v = numero(d.get('v'));
      if (id) { Object.assign(Eq(id), y); return 'Equipo guardado'; }
      if (d.get('fin')) { const v = valor(d), f = dia1(d); y.f = f; y.gid = nuevoId(); F().gastos.push({ id: y.gid, n: y.n, cat: 'inv', v, f, ...leeO(d) }); }
      nuevoEq(y); Object.assign(U, { rq: '', rest: '' }); return y.gid ? 'Equipo agregado, y la compra quedó en Finanzas' : 'Equipo agregado';
    } }; },
  sacar: id => { const l = equipos().filter(e => saleE(e) || e.id === +id), e = id && Eq(id), eqs = casillas('e', l.map(e => [e.id, esc(nomEq(e)), repDe(e) ? `Con una falla: ${esc(bajo(repDe(e).n))}` : esc(e.lug)]), id ? [+id] : []); return { t: e ? `Prestar o sacar ${bajo(e.n)}` : 'Prestar o sacar equipos', s: l.length ? '' : 'No hay equipos disponibles ahora.', ok: l.length ? 'Guardar' : '',
    h: !l.length ? '' : ops('ev', '¿Para qué sale?', [['', 'Se lo presto a alguien'], ['1', 'Es para un evento']], '') + `<label><span id="l-w">¿Quién lo tiene?</span><select class="campo" name="w" id="f-w"><option value="">Elige</option>${activos().map(w => `<option value="${w.id}">${esc(w.id === U.yo ? `${w.n} (tú)` : w.n)}</option>`).join('')}<option value="otra">Otra persona</option></select></label><div id="z-otra">${campo('q', 'Nombre', `required ${R().contactos ? 'list="dl"' : ''}`)}${R().contactos ? gente(() => true) : ''}</div>` +
      `<label><span id="l-para">¿Para qué? (opcional)</span><input class="campo" name="para" id="f-para" autocomplete="off"></label>` + campo('vu', '¿Cuándo vuelve?', `type="date" min="${iso()}" value="${iso(1)}" required`, 'La campana te avisa un día antes y si no ha vuelto.') + (e ? `<details><summary>Llevar más equipos</summary><div class="elegir largo">${eqs}</div></details>` : `<fieldset><legend>¿Qué sale?</legend><div class="elegir largo">${eqs}</div></fieldset>`) + '<p class="nota" id="n-sal"></p>',
    sync(f) { if (!l.length) return; const v = !!f.elements.ev.value, n = $$('[name=e]:checked', f).length; $('#l-w').textContent = v ? '¿Quién queda a cargo?' : '¿Quién lo tiene?'; $('#l-para').textContent = v ? '¿Cuál evento?' : '¿Para qué? (opcional)'; if (v && !f.elements.w.value) f.elements.w.value = U.yo; $('#z-otra').hidden = f.elements.w.value !== 'otra'; $('#n-sal').textContent = n > 1 ? `Salen ${n} equipos juntos. Cuando vuelvan los marcas uno por uno.` : ''; },
    go(d) {
      const ev = d.get('ev') ? 1 : 0, w = d.get('w'), it = d.getAll('e').map(Number), vu = d.get('vu'); if (!w) throw 'Elige quién lo tiene.'; const q = w === 'otra' ? texto(d, 'q', 'Escribe el nombre.') : '', para = texto(d, 'para', ev && 'Escribe cuál evento es.');
      if (!vu) throw 'Elige cuándo vuelve.'; if (vu < iso()) throw 'La fecha para volver ya pasó.'; if (!it.length) throw 'Marca al menos un equipo.';
      Rc().sal.push({ id: nuevoId(), ev, w: +w || 0, g: q && R().contactos ? busca(q)?.id || 0 : 0, q, para, f: iso(), vu, it: it.map(e => ({ e, f: '' })), fin: '' }); return `${cuenta(it.length, 'equipo anotado', 'equipos anotados')}: ${it.length > 1 ? 'vuelven' : 'vuelve'} ${elDia(vu)}`;
    } }; },
  plazosal: id => { const s = Sal(id); return { t: '¿Cuándo vuelve?', s: nomsS(s, faltanS(s)), ok: 'Guardar', h: campo('vu', 'Fecha', `type="date" min="${iso()}" value="${s.vu < iso() ? iso(1) : s.vu}" required`), go(d) { const v = d.get('vu'); if (!v || v < iso()) throw 'Elige una fecha de hoy en adelante.'; Sal(id).vu = v; return `Ahora vuelve ${elDia(v)}`; } }; },
  falla: (id, tal) => { const e = id && Eq(id), r = e && repDe(e), l = equipos().filter(e => !repDe(e)); return { t: tal ? 'Mandar a arreglar' : r ? 'Cambiar la falla' : 'Anotar una falla', s: e ? e.n : l.length ? '' : 'Todos los equipos tienen ya una falla anotada.', ok: e || l.length ? 'Guardar' : '',
    h: !e && !l.length ? '' : (e ? '' : elige('e', '¿Qué equipo?', l.map(e => [e.id, nomEq(e)]))) + campo('n', '¿Qué le pasa?', `required value="${esc(r?.n || '')}"`) + ops('tal', '¿Dónde está?', [['', 'Aquí, todavía se puede usar'], ['1', 'Lo están arreglando']], tal || r?.tal ? '1' : '') + `<div id="z-tal">${campo('q', '¿Quién lo arregla? (opcional)', `value="${esc(r?.q || '')}"`)}</div>`,
    sync(f) { if (f.elements.tal) $('#z-tal').hidden = !f.elements.tal.value; },
    go(d) { const e = Eq(id || d.get('e')), t = d.get('tal') ? 1 : 0, y = { n: texto(d, 'n', 'Escribe qué le pasa.'), tal: t, q: t ? texto(d, 'q') : '' }; if (t && salDe(e)) throw 'Está fuera. Primero marca que volvió.'; const r = repDe(e); if (r) Object.assign(r, y); else e.rep.push({ id: nuevoId(), f: iso(), fin: '', ...y }); return t ? `${e.n}: en reparación` : 'Falla anotada'; } }; },
  arreglo: id => { const e = Eq(id), r = repDe(e), d$ = R().dinero; return { t: 'Ya quedó arreglado', s: `${e.n}. ${r.n}.`, ok: 'Guardar', h: campo('q', '¿Quién lo arregló? (opcional)', `value="${esc(r.q)}"`) + (d$ ? campo('v', '¿Cuánto costó? (opcional)', 'inputmode="numeric" data-plata', 'Se anota también como gasto en Finanzas.') + `<div id="z-pag">${origen()}</div>` : '') + cFecha(),
    sync(f) { if (!d$) return; $('#z-pag').hidden = !numero(f.elements.v.value); syncO(f); },
    go(d) { const e = Eq(id), r = repDe(e), v = numero(d.get('v')), f = dia1(d); if (f < r.f) throw 'Esa fecha es antes de la falla.'; Object.assign(r, { fin: f, q: texto(d, 'q') }); if (v) { r.gid = nuevoId(); F().gastos.push({ id: r.gid, n: `Arreglo: ${bajo(e.n)}`, cat: 'oca', v, f, ...leeO(d) }); } return v ? 'Arreglado, y el gasto quedó en Finanzas' : 'Quedó arreglado'; } }; },
  bajaeq: id => ({ t: 'Ya no está', s: `${Eq(id).n} sale de la lista, pero su historial se conserva.`, ok: 'Guardar', h: ops('x', '¿Qué pasó?', NOESTA, NOESTA[0]) + campo('nx', 'Detalle (opcional)') + '<p class="nota">Si lo vendiste, anota el dinero en Finanzas como otro ingreso.</p>', go(d) { const e = Eq(id), s = salDe(e); if (s) { Object.assign(s.it.find(i => i.e === e.id), { f: iso(), no: 1 }); cierraS(s); } Object.assign(e, { x: d.get('x'), nx: texto(d, 'nx'), fx: iso() }); return `${e.n} ya no está en la lista`; } }),
  programa: (k, id) => { const x = k === 'f' && Fx(id), p = x ? deFijo(x) : k === 'p' && Rc().prog.find(p => p.id === +id), d$ = R().dinero, L = [...(d$ && !p ? ['Suscripción'] : []), 'Compra única', 'Gratis']; return { t: x || p ? 'Detalles del programa' : 'Agregar programa', s: x ? x.n : '', ok: 'Guardar',
    h: (x ? '' : campo('n', 'Nombre', `required value="${esc(p?.n || '')}"`)) + campo('para', '¿Para qué se usa? (opcional)', `value="${esc(p?.para || '')}"`) + campo('lug', '¿En qué computador está? (opcional)', `value="${esc(p?.lug || '')}"`) + (x ? '' : ops('lic', '¿Cómo se paga?', L, p?.lic || L[0]) + (d$ ? `<div id="z-v">${campo('v', 'Valor', `inputmode="numeric" data-plata value="${p?.v ? plata(p.v) : ''}"`)}</div>` : '') + (L[0] === 'Suscripción' ? `<div id="z-sus">${ops('cada', '¿Cada cuánto?', [[1, 'Cada mes'], [12, 'Cada año']], 1)}${campo('base', 'Próximo pago', `type="date" value="${iso()}"`, 'Queda también en los gastos fijos de Finanzas.')}</div>` : '')) + '<p class="nota">No escribas contraseñas ni claves de licencia aquí.</p>',
    sync(f) { const c = f.elements.lic?.value; if ($('#z-v')) $('#z-v').hidden = c === 'Gratis'; if ($('#z-sus')) $('#z-sus').hidden = c !== 'Suscripción'; },
    go(d) {
      const y = { para: texto(d, 'para'), lug: texto(d, 'lug') }; if (x) { const q = deFijo(Fx(id)); if (q) Object.assign(q, y); else Rc().prog.push({ id: nuevoId(), n: '', fijo: x.id, lic: '', v: 0, ...y }); return 'Detalles guardados'; }
      const n = texto(d, 'n', 'Escribe el nombre.'), lic = d.get('lic'), v = lic === 'Gratis' ? 0 : numero(d.get('v'));
      if (lic === 'Suscripción') { if (!v) throw 'Escribe el valor.'; if (!d.get('base')) throw 'Escribe la fecha del próximo pago.'; const fi = nuevoId(); F().fijos.push({ id: fi, n, tipo: 'Suscripción', v, pct: 100, cada: +d.get('cada'), base: d.get('base') }); Rc().prog.push({ id: nuevoId(), n: '', fijo: fi, lic: '', v: 0, ...y }); return 'Programa agregado, también en Finanzas'; }
      if (p) Object.assign(Rc().prog.find(q => q.id === +id), { ...y, n, lic, ...(d$ ? { v } : {}) }); else Rc().prog.push({ id: nuevoId(), n, fijo: 0, lic, v, ...y }); return 'Programa guardado';
    } }; },
  comprar: id => { const c = id && Rc().com.find(c => c.id === +id); return { t: c ? 'Editar compra' : 'Agregar a la lista', ok: 'Guardar', h: campo('n', '¿Qué hace falta?', `required value="${esc(c?.n || '')}"`) + (R().dinero ? campo('v', '¿Cuánto cuesta más o menos? (opcional)', `inputmode="numeric" data-plata value="${c?.v ? plata(c.v) : ''}"`) : '') + ops('pri', '¿Es urgente?', [['', 'Puede esperar'], ['1', 'Urgente']], c?.pri ? '1' : '') + campo('nota', 'Nota (opcional)', `value="${esc(c?.nota || '')}"`) + campo('u', 'Enlace de la tienda (opcional)', `inputmode="url" placeholder="https://" value="${esc(c?.u || '')}"`),
    go(d) { const y = { n: texto(d, 'n', 'Escribe qué hace falta.'), pri: d.get('pri') ? 1 : 0, nota: texto(d, 'nota'), u: url(d.get('u')) }; if (d.has('v')) y.v = numero(d.get('v')); if (id) Object.assign(Rc().com.find(c => c.id === +id), y); else Rc().com.push({ id: nuevoId(), v: 0, q: U.yo, f: iso(), ...y }); return 'Lista guardada'; } }; },
  comprado: id => { const c = Rc().com.find(c => c.id === +id), d$ = R().dinero; return { t: 'Ya lo compré', s: c.n, ok: 'Guardar', h: `<input type="hidden" name="n" value="${esc(c.n)}">` + (d$ ? cValor('¿Cuánto costó?', c.v) + origen() + cFecha() : '') + ops('eq', '¿Qué es?', [['1', 'Un equipo'], ['', 'Algo que se gasta']], '1') + `<div id="z-eq"><p class="nota">Entra al inventario.</p>${elegirIco()}</div>`,
    sync(f) { proponIco(f); $('#z-eq').hidden = !f.elements.eq.value; if (d$) syncO(f); },
    go(d) { const v = d$ ? valor(d) : 0, f = d$ ? dia1(d) : iso(), eq = !!d.get('eq'), gid = d$ ? nuevoId() : 0; if (gid) F().gastos.push({ id: gid, n: c.n, cat: eq ? 'inv' : 'oca', v, f, ...leeO(d) }); if (eq) nuevoEq({ n: c.n, ic: d.get('ic') || 'otr', v, f, ...(gid ? { gid } : {}) }); Rc().com = Rc().com.filter(x => x.id !== +id); return juntar([eq && 'Ya está en el inventario', gid && (eq ? 'la compra en Finanzas' : 'La compra quedó en Finanzas')].filter(Boolean)) || 'Salió de la lista'; } }; },
});
Object.assign(A, {
  rtab: x => { U.rtab = x; U.frs = U.frr = 0; pintar(true); }, rest: x => { U.rest = U.rest === x ? '' : x; pintar(); }, vereq: verEq, versal: verSal,
  volvio: x => { const [id, n] = x.split('|').map(Number); cambioR(() => { const s = Sal(id), i = s.it[n]; i.f = i.f ? '' : iso(); cierraS(s); return s.fin ? 'Volvió todo' : i.f ? `${Eq(i.e).n}: ya volvió` : ''; }); },
  volviotodo: id => { $('#dlg').close(); cambio(() => { const s = Sal(id); faltanS(s).forEach(i => { i.f = iso(); }); cierraS(s); return 'Volvió todo'; }); },
  quitarsal: id => { $('#dlg').close(); cambio(() => { Rc().sal = Rc().sal.filter(s => s.id !== +id); return 'Se quitó, como si no hubiera salido'; }); },
  altaeq: id => cambioR(() => { const e = Eq(id); e.x = e.nx = e.fx = ''; return `${e.n} vuelve a la lista`; }),
  quitaprog: id => cambio(() => { Rc().prog = Rc().prog.filter(p => p.id !== +id); return 'Programa eliminado'; }),
  quitacom: id => cambio(() => { Rc().com = Rc().com.filter(c => c.id !== +id); return 'Salió de la lista'; }),
  wasal: id => { const s = Sal(id), l = faltanS(s); wa(`Hola, ${corS(s)}. Te escribo por lo que tienes del estudio: ${bajo(nomsS(s, l))}. ${s.vu < iso() ? `Quedó en volver ${s.vu === iso(-1) ? 'ayer' : elDia(s.vu)}. ¿Cuándo lo puedes traer?` : `Quedó en volver ${elDia(s.vu)}. ¿Te queda bien?`}`); },
});
completarRecursos(S);

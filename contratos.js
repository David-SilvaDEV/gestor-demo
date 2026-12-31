// Administrativo: plantillas (S.plant), contratos que se llenan con los datos de su proyecto y estado de la firma. Los contratos siguen viviendo en p.docs.
// p.docs = [tipo, nombre, enlace, fecha, estado, quién lo subió, motivo, fecha de la respuesta]. Estado vacío = vale, 'rev' = falta que el dueño lo apruebe, 'no' = devuelto.
// d[8] = lo de la firma: { e: 'borrador' | 'enviado' | 'firmado' (vacío = sin anotar), f: desde cuándo }. Si se hizo con una plantilla lleva también t (plantilla), q (con quién se firma), w (persona del equipo), n (nombre, si no es de un proyecto).
// Un borrador lee siempre el proyecto y la plantilla. Al enviarlo quedan fijos en dat y txt, porque ya es lo que la otra persona leyó.
// S.con = contratos que no son de un proyecto, con la misma forma. Se nombran con proyecto 0.
// Plantilla: { id, n, d, u, f, q, txt }. Sin texto ni enlace es un espacio por llenar. Los textos los da un abogado: aquí no se escribe ninguno.
const QUIEN = { cliente: 'Un cliente', productor: 'Un productor', artista: 'Un artista', manager: 'Un mánager', otro: 'Otra persona' };
const Pl = id => S.plant.find(t => t.id === +id), lista = t => !!(t.txt || t.u);
const Dc = id => +id ? P(id).docs : S.con;
const vale = d => d[0] === 'Contrato' && !d[4];
const fir = d => d[8]?.e || '', delEquipo = d => ['productor', 'manager'].includes(d[8]?.q);
// Un mánager no ve borradores ni lo que se firma con el equipo. Lo que se firma con el equipo por fuera de un proyecto solo lo ve el dueño, igual que los sueldos.
const veCon = (p, d) => d[0] === 'Contrato' && (R().docs ? !!p || !!R().aprueba || !delEquipo(d) : !!p && llevo(p) && !delEquipo(d) && ((!!R().vecon && !d[4] && fir(d) !== 'borrador') || d[5] === U.yo));
const losCon = () => [...visibles(), ...(R().docs ? [null] : [])].flatMap(p => Dc(p ? p.id : 0).map((d, i) => ({ p, d, i })).filter(x => veCon(x.p, x.d))).sort((a, z) => z.d[3].localeCompare(a.d[3]));
const porRevisar = () => losCon().filter(x => x.d[4] === 'rev');
const porFirmar = () => losCon().filter(x => !x.d[4] && ['borrador', 'enviado'].includes(fir(x.d)));
const haceCon = () => !!(R().docs && R().dinero);
const ESTCON = { rev: ['aprobar', 'Por revisar'], no: ['tarde', 'Devuelto'] };
const ESTFIR = { borrador: ['proc', 'Borrador'], enviado: ['espera', 'Enviado'], firmado: ['ok', 'Firmado'] };
const colCon = d => (ESTCON[d[4]] || ESTFIR[fir(d)] || [R().docs ? 'pend' : 'ok'])[0];
const estCon = d => { const [e, t] = ESTCON[d[4]] || ESTFIR[fir(d)] || (R().docs ? ['pend', 'Firma sin anotar'] : ['ok', 'Aprobado']); return `<span class="ancho">${est(e, !d[4] && d[8]?.f && fir(d) !== 'borrador' ? `${t}, ${fecha(d[8].f)}` : t)}${d[4] === 'no' && d[6] ? `<span class="suave">: ${esc(d[6])}</span>` : ''}</span>`; };
const botonesCon = (p, d, i) => {
  const x = `${p ? p.id : 0}|${i}`, l = d[0] !== 'Contrato' ? [] : d[4] === 'rev' && R().aprueba ? [b('okcon', x, 'Aprobar', 'btn ch lleno'), b('dlg', `nocon|${x}`, 'Devolver')]
    : d[4] === 'no' && d[5] === U.yo ? [b('dlg', `subircon|${x}`, 'Subir corregido', 'btn ch lleno')]
    : !d[4] ? [d[8]?.t ? b('vercon', x, 'Ver contrato', 'btn ch hueco', `aria-label="Ver ${esc(d[1])}"`) : '', R().docs ? b('dlg', `firma|${x}`, fir(d) === 'borrador' ? 'Marcar enviado' : fir(d) === 'enviado' ? 'Marcar firmado' : fir(d) ? 'Cambiar estado' : 'Anotar firma', 'btn ch hueco', `aria-label="Estado de la firma de ${esc(d[1])}"`) : ''] : [];
  return l.some(Boolean) ? `<span class="acciones ancho">${l.join('')}</span>` : '';
};
const deCon = (p, d) => p ? `${p.n}, ${d[8]?.w ? W(d[8].w).n : artista(p)}` : [d[8]?.w ? W(d[8].w).n : d[8]?.n, 'sin proyecto'].filter(Boolean).join(', ');
const filaCon = ({ p, d, i }, conP = 1) => `<li class="tinte c-${colCon(d)}"><b>${esc(d[1])}</b><span class="der suave">${fecha(d[3])}</span><span class="suave ancho">${conP ? esc(deCon(p, d)) : ''}${d[5] && d[5] !== U.yo ? `${conP ? '. ' : ''}Lo subió ${esc(W(d[5]).n)}` : ''}</span>${estCon(d)}${d[2] ? `<span class="enls ancho">${abrirEnlace(d[2], d[1])}</span>` : d[8]?.t ? '' : '<span class="enls ancho"><span class="suave">Sin enlace</span></span>'}${botonesCon(p, d, i)}</li>`;

/* Los datos que llenan un contrato. En el texto de la plantilla van entre corchetes: [nombre]. */
const DATOS = { nombre: 'Nombre completo', artista: 'Nombre artístico', documento: 'Cédula o NIT', proyecto: 'Proyecto', tipo: 'Tipo', canciones: 'Canciones', servicios: 'Servicios', valor: 'Valor', entrega: 'Fecha de entrega', hoy: 'Fecha del contrato' };
const RAYA = '____________________';
function serviciosCon(p, c) {
  const l = p.can.map(z => [z.n, c.w ? z.f.filter(f => f.k !== 'ent' && f.enc.includes(c.w)).map(f => FASES[f.k][0]) : z.sv.map(s => s.n)]).filter(z => z[1].length);
  return new Set(l.map(z => z[1].join())).size < 2 && (l.length === p.can.length || !l.length) ? juntar((l[0]?.[1] || []).map((x, i) => i ? bajo(x) : x)) : l.map(([n, s]) => `${n}: ${juntar(s.map(bajo))}`).join('; ');
}
function datosDe(p, c) {
  const g = p && !c.w ? G(p.cli) : 0, w = c.w && W(c.w), gx = !p && !w && busca(c.n || ''), v = !p ? 0 : c.w ? p.pagos.find(z => z.w === c.w)?.v || 0 : cobra(p) ? cobro(p) : 0;
  return { nombre: w ? w.n : g ? g.n : p ? p.asume === 'Propio' ? W(1).n : p.art : gx ? gx.n : c.n || '', artista: w ? '' : p ? artista(p) : gx ? gx.a : '', documento: '',
    proyecto: p ? p.n : '', tipo: p ? p.tipo : '', canciones: p ? p.can.map(z => z.n).join(', ') : '', servicios: p ? serviciosCon(p, c) : '',
    valor: v ? plata(v) : p && !c.w && cobra(p) && p.precio && !cobro(p) ? 'Sin costo, es una cortesía' : '', entrega: p?.due ? fechaRec(p.due) : '', hoy: fechaRec(iso()) };
}
const datosCon = (p, d) => d[8].dat || datosDe(p, d[8]), textoCon = d => d[8].txt ?? Pl(d[8].t)?.txt ?? '';
const MARCA = /\[([^\][\n]{1,30})\]/g;
const llenar = (t, dat) => t.replace(MARCA, (m, k) => DATOS[norm(k)] ? dat[norm(k)] || RAYA : m);
const raras = t => [...new Set([...t.matchAll(MARCA)].filter(m => !DATOS[norm(m[1])]).map(m => m[0]))];
const usa = (t, k) => [...t.matchAll(MARCA)].some(m => norm(m[1]) === k);
// Lo que este contrato necesita y el proyecto todavía no tiene. La cédula o NIT no se guarda en el gestor: siempre se llena a mano.
const sinDato = (p, c, dat, txt) => Object.keys(DATOS).filter(k => k !== 'documento' && !dat[k] && (txt ? usa(txt, k) : k === 'nombre' || (p && (k === 'entrega' || k === 'servicios' || (k === 'valor' && (c.w ? c.q === 'productor' : cobra(p)))))));
const enDatos = dat => Object.keys(DATOS).filter(k => dat[k]).map(k => datoS(DATOS[k], esc(dat[k]))).join('');
const yaCambio = (p, d) => { if (!p || !d[8]?.dat) return []; const hoy = datosDe(p, d[8]); return ['canciones', 'servicios', 'valor', 'entrega'].filter(k => hoy[k] !== d[8].dat[k]); };

function pdfContrato(titulo, txt, dat, marca) {
  const o = hacerPDF(titulo), L = o.M, D = o.AN - o.M, G1 = '0.38 0.35 0.30', B1 = '0.50 0.33 0.13', g = document.createElement('canvas').getContext('2d');
  const ancho = (t, s, bo) => { g.font = `${bo ? 'bold ' : ''}100px Helvetica, Arial, sans-serif`; return g.measureText(t).width * s / 100; };
  const parte = (t, s, mx, bo) => { const l = ['']; for (let w of t.split(' ')) { while (ancho(w, s, bo) > mx) { let n = w.length; while (ancho(w.slice(0, n), s, bo) > mx) n--; if (l.at(-1)) l.push(''); l[l.length - 1] = w.slice(0, n); l.push(''); w = w.slice(n); } const j = l.at(-1) ? l.at(-1) + ' ' + w : w; if (ancho(j, s, bo) > mx) l.push(w); else l[l.length - 1] = j; } return l; };
  const mx = D - L - 2;
  o.caja(0, 0, o.AN, 8, B1); o.txt('DEITIES', L, { s: 11, bo: 1, c: B1 }); if (marca) o.txt(marca, D, { s: 9.5, c: G1, al: 'right' });
  o.y += 16; parte(titulo, 19, mx, 1).forEach(l => { o.y += 24; o.txt(l, L, { s: 19, bo: 1 }); }); o.y += 14;
  if (txt) txt.replace(/\r/g, '').replace(/\t/g, '    ').split('\n').forEach(q => { if (!q.trim()) { o.y += 9; return; } parte(q.trimEnd(), 10.5, mx).forEach(l => { o.cabe(16); o.y += 15.5; o.txt(l, L); }); o.y += 3; });
  else {
    o.y += 8; o.txt('Estos son los datos para llenar el contrato. Todavía falta el texto.', L, { c: G1 }); o.y += 8;
    Object.keys(DATOS).filter(k => dat[k] || k === 'documento').forEach(k => { const l = parte(dat[k] || RAYA, 10.5, mx - 150); o.cabe(12 + l.length * 15); o.y += 6; l.forEach((t, i) => { o.y += 15; if (!i) o.txt(DATOS[k], L, { c: G1 }); o.txt(t, L + 150); }); });
  }
  o.pie((i, n) => { o.txt('Gestor de demostración con datos inventados.', L, { s: 8.5, c: G1, y: 760 }); o.txt(`Página ${i} de ${n}`, D, { s: 8.5, c: G1, al: 'right', y: 760 }); });
  return o.bytes();
}
const archivoCon = (n, bytes) => { archivoRecibo = new File([bytes], `${norm(n).replace(/[^a-z0-9]+/g, '-')}.pdf`, { type: 'application/pdf' }); };

/* Pantalla. El mánager entra a esta misma y la ve con el nombre "Contratos". */
const vePl = t => !R().artistas || t.q !== 'productor';
const filaPl = t => { const r = R(), si = lista(t); return `<li class="tinte c-${si ? 'ok' : 'espera'}"><b>${esc(t.n)}</b><span></span>${t.d ? `<span class="suave ancho">${esc(t.d)}</span>` : ''}<span class="ancho">${est(si ? 'ok' : 'espera', si ? 'Lista para usar' : 'Falta el texto')}${t.u && !t.txt ? '<span class="suave">, en un enlace</span>' : ''}</span><span class="enls ancho">${t.txt ? b('bajarpl', t.id, 'Descargar', 'enl', `aria-label="Descargar ${esc(t.n)}"`) : ''}${t.u ? abrirEnlace(t.u, t.n) : ''}${r.crea ? b('dlg', `plantilla|${t.id}`, si ? 'Editar' : 'Agregar el texto', 'enl', `aria-label="${si ? 'Editar' : 'Agregar el texto de'} ${esc(t.n)}"`) : ''}</span></li>`; };
function administrativo() {
  const r = R(), ve = r.docs || r.contratos || r.vecon, sube = r.contratos || r.docs, pls = S.plant.filter(vePl), faltan = pls.filter(t => !lista(t)).length;
  const tabs = [...(ve ? ['Contratos'] : []), ...(r.plantillas ? ['Plantillas'] : [])], t = tabs.includes(U.adtab) ? U.adtab : tabs[0], pend = porRevisar().length + (r.docs ? porFirmar().length : 0);
  const bt = t === 'Plantillas' ? (r.crea ? b('dlg', 'plantilla', svg(I.mas) + 'Agregar espacio', 'btn lleno') : '') : `${haceCon() ? b('dlg', 'hacercon', svg(I.mas) + 'Hacer contrato', 'btn lleno') : ''}${sube && visibles().length ? b('dlg', 'subircon', r.docs ? 'Agregar uno que ya existe' : svg(I.mas) + 'Subir contrato', haceCon() ? 'btn hueco' : 'btn lleno') : ''}`;
  return cabeza() + `<div class="cab"><h1>${nomMod(MODULOS.find(m => m[0] === 'administrativo'))}</h1>${bt ? `<div class="acciones">${bt}</div>` : ''}</div>
  ${tabs.length > 1 ? `<div class="estados ftabs" role="group" aria-label="Secciones">${tabs.map(x => { const n = x === 'Contratos' ? pend : r.crea ? faltan : 0; return `<button data-a="adtab" data-x="${x}" aria-pressed="${x === t}">${x}${n ? `<span>${n}</span>` : ''}</button>`; }).join('')}</div>` : ''}
  <div class="hoja fin1">${t === 'Plantillas' ? hojaPl(pls, faltan) : hojaCon()}</div>`;
}
function hojaPl(l, faltan) {
  const r = R();
  return `${r.crea && faltan ? `<p class="ojo">${faltan === 1 ? 'Falta 1 texto' : `Faltan ${faltan} textos`}. Cuando los tengas revisados por un abogado, pégalos aquí y cada contrato se llenará solo con los datos de su proyecto.</p>` : ''}
  ${seccion('Plantillas de contratos', '', r.crea ? 'Cambia el nombre, agrega o quita las que necesites.' : 'Para llenar y firmar. No son de ningún cliente.', l.length ? `<ul class="lista">${l.map(filaPl).join('')}</ul>` : nada('Todavía no hay plantillas.'))}`;
}
function hojaCon() {
  const r = R(), l = losCon(), de = f => l.filter(f), ul = l => `<ul class="lista">${l.map(x => filaCon(x)).join('')}</ul>`;
  const rev = de(x => x.d[4] === 'rev'), no = de(x => x.d[4] === 'no'), pf = porFirmar(), si = de(x => !x.d[4] && fir(x.d) === 'firmado'), otros = de(x => !x.d[4] && !fir(x.d));
  const falta1 = r.docs ? visibles().filter(p => !entregadoP(p) && !p.docs.some(d => vale(d) && !delEquipo(d))) : [];
  return `${rev.length ? seccion('Por revisar', '', r.aprueba ? 'No valen hasta que los apruebes.' : 'Falta que el dueño los apruebe.', ul(rev)) : ''}
  ${no.length ? seccion('Devueltos', '', 'Hay que corregirlos y volver a subirlos.', ul(no)) : ''}
  ${pf.length ? seccion('Por firmar', '', r.docs ? 'Un borrador toma los cambios del proyecto. Al enviarlo queda fijo.' : '', ul(pf)) : ''}
  ${falta1.length ? seccion('Proyectos sin contrato', '', '', `<ul class="lista">${falta1.map(p => `<li><b>${esc(p.n)}</b>${haceCon() ? b('dlg', `hacercon|${p.id}`, 'Hacer contrato', 'enl', `aria-label="Hacer el contrato de ${esc(p.n)}"`) : b('dlg', `subircon|${p.id}`, 'Agregar', 'enl', `aria-label="Agregar contrato a ${esc(p.n)}"`)}<span class="suave ancho">${esc(artista(p))}</span></li>`).join('')}</ul>`) : ''}
  ${otros.length ? seccion(r.docs ? 'Firma sin anotar' : 'Aprobados', '', r.docs ? 'Dinos si ya se firmaron.' : '', ul(otros)) : ''}
  ${si.length ? seccion('Firmados', '', '', ul(si)) : ''}
  ${l.length || falta1.length ? '' : nada(r.artistas && !yo().art.length ? 'El dueño todavía no te ha asignado artistas.' : 'Todavía no hay contratos.')}`;
}
// Pestaña "Contratos" dentro de un proyecto, para el mánager de ese artista.
const tContratos = p => seccion('Contratos', R().contratos ? b('dlg', `subircon|${p.id}`, 'Subir contrato') : '', '', p.docs.some(d => veCon(p, d)) ? `<ul class="lista">${p.docs.map((d, i) => veCon(p, d) ? filaCon({ p, d, i }, 0) : '').join('')}</ul>` : nada('Este proyecto todavía no tiene contratos.'));
const contratosInicio = () => { const l = R().aprueba ? porRevisar() : []; return l.length ? `<section class="atender"><h2>Contratos por revisar</h2><ul class="lista">${l.map(x => filaCon(x)).join('')}</ul></section>` : ''; };
function avisosCon(pon) {
  const IC = MODULOS.find(m => m[0] === 'administrativo')[2];
  losCon().forEach(({ p, d }) => {
    if (R().docs && !d[4] && fir(d) === 'enviado' && d[8].f <= iso(-7)) pon('espera', 1, 'Contrato sin firmar', `${d[1]}, ${deCon(p, d)}. Se envió el ${fecha(d[8].f)}`, 'k', '', IC);
    if (!p) return;
    if (R().aprueba && d[4] === 'rev') pon('aprobar', 1, 'Contrato por revisar', `${d[1]}, ${p.n}. Lo subió ${W(d[5]).n}`, 'k', '', IC);
    if (!R().aprueba && d[5] === U.yo && d[4] === 'no') pon('tarde', 1, `Te devolvieron ${d[1]}`, d[6] || p.n, 'k', '', IC);
    if (!R().aprueba && d[5] === U.yo && !d[4] && reciente(d[7])) pon('ok', 0, `Aprobaron ${d[1]}`, p.n, 'k', '', IC);
  });
}

Object.assign(DLG, {
  // Con la posición i se corrige uno devuelto.
  subircon: (id, i) => { const l = R().artistas ? visibles().filter(p => llevo(p)) : visibles(), x = i !== undefined && P(id).docs[i], dir = !!R().docs; return { t: x ? 'Subir corregido' : dir ? 'Agregar contrato' : 'Subir contrato', s: `${dir ? '' : 'Le llega un aviso al dueño y no vale hasta que lo apruebe. '}Por ahora se guarda el enlace de Drive.`, ok: dir ? 'Guardar' : 'Enviar a revisión',
    h: (x ? '' : elige('p', '¿De cuál proyecto?', l.map(p => [p.id, `${p.n}, ${artista(p)}`]), id)) + campo('n', 'Nombre', `required placeholder="Acuerdo de lanzamiento" value="${x ? esc(x[1]) : ''}"`) + campo('u', 'Enlace', 'inputmode="url" placeholder="https://" required') + ops('e', '¿Cómo va la firma?', [['borrador', 'Borrador'], ['enviado', 'Enviado'], ['firmado', 'Firmado']], x ? fir(x) || 'firmado' : 'firmado'),
    go(d) { const n = d.get('n').trim(), u = url(d.get('u')), p = P(x ? id : d.get('p')); if (!p) throw 'Elige el proyecto.'; if (!n) throw 'Escribe el nombre.'; const y = ['Contrato', n, u, iso(), ...(dir ? ['', 0] : ['rev', U.yo]), '', '', { e: d.get('e'), f: iso() }]; if (x) p.docs[i] = y; else p.docs.push(y); return dir ? 'Contrato guardado' : 'Contrato enviado. Falta que el dueño lo apruebe'; } }; },
  nocon: (id, i) => ({ t: 'Devolver contrato', s: P(id).docs[i][1], ok: 'Devolver', h: '<label>¿Qué hay que corregir?<textarea class="campo" name="t" id="f-t" rows="3" required></textarea></label>', go(d) { const y = P(id).docs[i]; y[4] = 'no'; y[6] = d.get('t').trim(); y[7] = iso(); return `Devuelto. ${W(y[5]).n} verá el motivo`; } }),
  plantilla: id => { const t = id && Pl(id); return { t: t ? lista(t) ? 'Editar plantilla' : 'Agregar el texto' : 'Agregar espacio', s: t ? 'Que un abogado revise el texto antes de usarlo.' : 'Puedes dejar el espacio listo y agregar el texto después.', ok: 'Guardar',
    h: campo('n', 'Nombre', `required placeholder="Contrato de edición" value="${t ? esc(t.n) : ''}"`) + ops('q', '¿Con quién se firma?', Object.entries(QUIEN), t ? t.q : 'cliente') + campo('d', '¿Para qué sirve? (opcional)', `value="${t ? esc(t.d) : ''}"`) +
      `<label>Texto (opcional por ahora)<textarea class="campo" name="txt" id="f-txt" rows="8" placeholder="Pega aquí el texto">${t ? esc(t.txt) : ''}</textarea></label><p class="nota">Pon el cursor donde va cada dato y tócalo aquí. El contrato lo cambia por el del proyecto.</p><div class="acciones grupos">${Object.entries(DATOS).map(([k, n]) => b('metedato', k, n)).join('')}</div><p class="nota" id="n-txt"></p>` +
      campo('u', 'O el enlace de Drive (opcional)', `inputmode="url" placeholder="https://" value="${t ? esc(t.u) : ''}"`, 'Con el enlace no se llena solo: tendrás los datos listos para copiar.') + (t ? `<p style="margin-top:.5rem">${b('quitarpl', t.id, 'Quitar este espacio', 'enl')}</p>` : ''),
    sync(f) { const l = raras(f.elements.txt.value); $('#n-txt').textContent = l.length ? `Esto queda tal cual, porque no es un dato del gestor: ${l.join(', ')}` : ''; },
    go(d) { const n = d.get('n').trim(), y = { n, q: d.get('q'), d: d.get('d').trim(), txt: d.get('txt').trim(), u: url(d.get('u')), f: iso() }; if (!n) throw 'Escribe el nombre.'; if (t) Object.assign(Pl(id), y); else S.plant.push({ id: ++S.n, ...y }); return lista(y) ? 'Plantilla lista para usar' : 'Espacio guardado. Falta el texto'; } }; },
  hacercon: pid => { const l = visibles(), eq = q => activos().filter(w => w.id !== 1 && esRol(w, q === 'manager' ? 'manager' : 'productor'));
    const lee = f => { const v = n => f.elements[n]?.value || '', t = Pl(v('t')), p = +v('p') ? P(v('p')) : null, w = ['productor', 'manager'].includes(t?.q); return { t, p, c: { t: t?.id, q: t?.q, w: w ? +v('w') : 0, n: w || p ? '' : v('n').trim() } }; };
    return { t: 'Hacer contrato', s: S.plant.length ? 'Queda como borrador. Todavía no se le envía a nadie.' : 'Primero agrega un espacio en Plantillas.', ok: S.plant.length ? 'Crear borrador' : '',
      h: S.plant.length ? elige('t', '¿Cuál contrato?', S.plant.map(t => [t.id, t.n + (lista(t) ? '' : ' (falta el texto)')])) + elige('p', '¿De cuál proyecto?', [...l.map(p => [p.id, `${p.n}, ${artista(p)}`]), ...(R().aprueba || !l.length ? [[0, 'No es de un proyecto']] : [])], pid) + `<div id="z-w">${elige('w', '¿Con quién?', [])}</div><div id="z-n">${campo('n', '¿Con quién?', 'list="dl"')}${gente(() => true)}</div><h3 class="tit3">Se llena con esto</h3><dl id="z-dat"></dl><p class="nota" id="n-dat"></p>` : '',
      sync(f) { if (!S.plant.length) return; let { t, p, c } = lee(f); const z = $('#z-w'), k = `${t.q}|${p?.id || 0}`, eqq = ['productor', 'manager'].includes(t.q);
        if (z.dataset.k !== k) { z.dataset.k = k; const l = eqq ? eq(t.q) : [], ya = p && l.find(w => t.q === 'manager' ? llevo(p, w) : p.can.some(c => c.f.some(f => f.enc.includes(w.id)))); f.elements.w.innerHTML = l.map(w => `<option value="${w.id}" ${w === ya ? 'selected' : ''}>${esc(w.n)}</option>`).join(''); c = lee(f).c; }
        z.hidden = !eqq; $('#z-n').hidden = eqq || !!p;
        const dat = datosDe(p, c), sin = sinDato(p, c, dat, t.txt); $('#z-dat').innerHTML = enDatos(dat);
        $('#n-dat').textContent = `${sin.length ? `Falta: ${juntar(sin.map(k => bajo(DATOS[k])))}. Queda una raya para llenarlo. ` : ''}${lista(t) ? '' : 'Esta plantilla todavía no tiene texto. Puedes crear el borrador y se completará cuando lo agregues.'}`; },
      go() { const { t, p, c } = lee($('#dlg form')); if (['productor', 'manager'].includes(t.q) && !c.w) throw `No hay nadie con el rol de ${t.q === 'manager' ? 'mánager' : 'productor'} en Trabajadores.`; if (!p && !c.w && !c.n) throw 'Escribe con quién se firma.';
        Dc(p ? p.id : 0).push(['Contrato', t.n, '', iso(), '', 0, '', '', { e: 'borrador', f: iso(), ...c }]); U.adtab = 'Contratos'; return 'Borrador creado'; } }; },
  firma: (id, i) => { const d = Dc(id)[i], e = fir(d); return { t: 'Estado de la firma', s: `${d[1]}, ${deCon(+id ? P(id) : null, d)}`, ok: 'Guardar',
    h: ops('e', '¿En qué va?', [['borrador', 'Borrador'], ['enviado', 'Enviado'], ['firmado', 'Firmado']], { borrador: 'enviado', enviado: 'firmado' }[e] || e || 'firmado') + `<div id="z-f">${campo('f', '¿Cuándo?', `type="date" max="${iso()}" value="${iso()}"`)}</div>` + campo('u', 'Enlace del archivo (opcional)', `inputmode="url" placeholder="https://" value="${esc(d[2])}"`) + '<p class="nota" id="n-f"></p>',
    sync(f) { const v = f.elements.e.value, c = d[8]; $('#z-f').hidden = v === 'borrador'; $('#n-f').textContent = !c?.t ? '' : v === 'borrador' ? c.dat ? 'Vuelve a tomar los datos de hoy del proyecto y de la plantilla.' : '' : c.dat ? '' : 'Los datos quedan fijos: si el proyecto cambia después, este contrato no.'; },
    go(q) { const v = q.get('e'), u = url(q.get('u')), f = v === 'borrador' ? iso() : q.get('f') || iso(), p = +id ? P(id) : null, d = Dc(id)[i], c = d[8] = d[8] || {}; if (f > iso()) throw 'La fecha no puede ser después de hoy.';
      if (c.t && v !== 'borrador' && !textoCon(d) && !u) throw 'Este contrato todavía no tiene texto. Agrégalo en Plantillas o pon el enlace del archivo que enviaste.';
      if (v === e && u === d[2] && f === c.f) return '';
      if (c.t) { if (v === 'borrador') { delete c.dat; if (Pl(c.t)) delete c.txt; } else if (!c.dat) { c.txt = textoCon(d); c.dat = datosDe(p, c); } }
      d[2] = u; c.e = v; c.f = f; if (p && !delEquipo(d) && v !== e && v !== 'borrador') anota(p, 'Contrato', `${v === 'firmado' ? 'Se firmó' : 'Se envió'} ${d[1]}, de ${p.n}.`); return { borrador: 'Quedó como borrador', enviado: 'Anotado como enviado', firmado: 'Contrato firmado' }[v]; } }; },
});
Object.assign(A, {
  okcon: x => { const [p, i] = x.split('|'); $('#dlg').close(); cambio(() => { const d = P(p).docs[i]; d[4] = ''; d[7] = iso(); anota(P(p), 'Contrato', `Se aprobó ${d[1]}.`); return `Contrato aprobado. ${W(d[5]).n} verá el aviso`; }); },
  adtab: x => { U.adtab = x; pintar(); },
  // Un borrador hecho con esta plantilla se queda con el texto que tenía.
  quitarpl: id => { $('#dlg').close(); cambio(() => { const t = Pl(id); [S.con, ...S.pro.map(p => p.docs)].flat().forEach(d => { if (d[8]?.t === t.id && d[8].txt === undefined) d[8].txt = t.txt; }); S.plant = S.plant.filter(z => z !== t); return 'Espacio quitado'; }); },
  metedato: k => { const e = $('#f-txt'), v = `[${k}]`; e.setRangeText(v, e.selectionStart, e.selectionEnd, 'end'); e.focus(); e.dispatchEvent(new Event('input', { bubbles: true })); },
  bajarpl: id => { const t = Pl(id); archivoCon(t.n, pdfContrato(t.n, llenar(t.txt, {}), {}, 'Plantilla')); A.compartir(); },
  vercon: x => {
    const [id, i] = x.split('|'), p = +id ? P(id) : null, d = Dc(id)[i], c = d[8], dat = datosCon(p, d), txt = textoCon(d), pl = Pl(c.t), r = R(), bor = fir(d) === 'borrador', sin = bor ? sinDato(p, c, dat, txt) : [], ca = r.docs ? yaCambio(p, d) : [], lleno = txt && llenar(txt, dat);
    archivoCon(`${d[1]} ${p ? p.n : dat.nombre}`, pdfContrato(d[1], lleno, dat, bor ? 'Borrador' : ''));
    ventana(d[1], `<p class="suave">${esc(deCon(p, d))}</p>${estCon(d)}${ca.length ? `<p class="ojo cruce">En el proyecto ya cambió: ${juntar(ca.map(k => bajo(DATOS[k])))}. Este contrato sigue como se envió.</p>` : ''}${sin.length ? `<p class="ojo cruce">Falta en el proyecto: ${juntar(sin.map(k => bajo(DATOS[k])))}.</p>` : ''}${txt ? `<div class="textoc" tabindex="0" role="region" aria-label="Texto del contrato">${esc(lleno)}</div>` : `<p class="ojo cruce">Falta el texto de este contrato.${pl?.u ? ' La plantilla está en un enlace: llénala con estos datos.' : ''}</p><dl>${enDatos(dat)}</dl>`}
    <div class="acciones col">${b('compartir', '', `${comparte() ? 'Guardar o compartir' : 'Descargar'} ${txt ? 'PDF' : 'los datos en PDF'}`, 'btn lleno')}${r.docs ? b('dlg', `firma|${x}`, 'Cambiar estado', 'btn hueco') : ''}${pl?.u && !txt ? `<span class="enls">${abrirEnlace(pl.u, pl.n).replace('>Abrir<', '>Abrir la plantilla<')}</span>` : ''}${!lista(pl || {}) && pl && r.crea && bor ? b('dlg', `plantilla|${pl.id}`, 'Agregar el texto', 'btn hueco') : ''}${bor && haceCon() ? b('quitacon', x, 'Quitar borrador', 'btn hueco') : ''}</div>`);
  },
  quitacon: x => { const [id, i] = x.split('|'); $('#dlg').close(); cambio(() => { Dc(id).splice(i, 1); return 'Borrador quitado'; }); },
});

// Los espacios para cada tipo de contrato y ejemplos del estado de la firma, también en datos guardados antes de que existieran.
function completarContratos(s) {
  if (!s.con) {
    s.con = [];
    const ej = s.plant.find(t => t.id === 1 && t.n === 'Contrato de producción'); if (ej) { ej.q = 'cliente'; if (!ej.u) ej.n = 'Contrato con el cliente'; }
    [['artista', 'Contrato con el artista', 'Para artistas del sello'], ['productor', 'Contrato con el productor', 'Para quien produce las pistas'], ['manager', 'Contrato con el mánager', 'Para quien representa a los artistas']].forEach(([q, n, d]) => s.plant.push({ id: ++s.n, n, d, u: '', f: iso(), q }));
    const doc = (id, n) => s.pro.find(p => p.id === id)?.docs.find(d => d[1] === n && !d[4] && !d[8] && d[0] === 'Contrato' && !d[2]), pon = (d, e, f) => { if (d) { while (d.length < 8) d.push(d.length === 5 ? 0 : ''); d[8] = { e, f: iso(f) }; } };
    pon(doc(1, 'Contrato de producción'), 'firmado', -9); pon(doc(2, 'Acuerdo con el artista'), 'firmado', -28); pon(doc(9, 'Acuerdo de grabación'), 'firmado', -12); pon(doc(10, 'Acuerdo del EP'), 'enviado', -8);
    const p = s.pro.find(p => p.id === 4 && p.n === 'Nadie contesta'); if (p && !p.docs.length && ej) p.docs.push(['Contrato', ej.n, '', iso(-1), '', 0, '', '', { e: 'borrador', f: iso(-1), t: ej.id, q: 'cliente', w: 0, n: '' }]);
  }
  s.plant.forEach(t => { t.q = t.q || 'otro'; t.txt = t.txt || ''; });
}
completarContratos(S);

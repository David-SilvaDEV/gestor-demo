// Contratos: plantillas (S.plant) y contratos de cada proyecto, que siguen viviendo en p.docs.
// p.docs = [tipo, nombre, enlace, fecha, estado, quién lo subió, motivo, fecha de la respuesta]. Estado vacío = vale, 'rev' = falta que el dueño lo apruebe, 'no' = devuelto.
const vale = d => d[0] === 'Contrato' && !d[4];
const veCon = (p, d) => d[0] === 'Contrato' && (!!R().docs || (llevo(p) && ((R().vecon && !d[4]) || d[5] === U.yo)));
const losCon = () => visibles().flatMap(p => p.docs.map((d, i) => ({ p, d, i })).filter(x => veCon(x.p, x.d))).sort((a, z) => z.d[3].localeCompare(a.d[3]));
const porRevisar = () => losCon().filter(x => x.d[4] === 'rev');
const ESTCON = { rev: ['aprobar', 'Por revisar'], no: ['tarde', 'Devuelto'] };
const estCon = d => { const [e, t] = ESTCON[d[4]] || ['ok', 'Aprobado']; return `<span class="ancho">${est(e, t)}${d[4] === 'no' && d[6] ? `<span class="suave">: ${esc(d[6])}</span>` : ''}</span>`; };
const botonesCon = (p, d, i) => { const x = `${p.id}|${i}`; return d[4] === 'rev' && R().aprueba ? `<span class="acciones ancho">${b('okcon', x, 'Aprobar', 'btn ch lleno')}${b('dlg', `nocon|${x}`, 'Devolver')}</span>` : d[4] === 'no' && d[5] === U.yo ? `<span class="acciones ancho">${b('dlg', `subircon|${x}`, 'Subir corregido', 'btn ch lleno')}</span>` : ''; };
const filaCon = ({ p, d, i }, conP = 1) => `<li class="tinte c-${(ESTCON[d[4]] || ['ok'])[0]}"><b>${esc(d[1])}</b><span class="der suave">${fecha(d[3])}</span><span class="suave ancho">${conP ? `${esc(p.n)}, ${esc(artista(p))}` : ''}${d[5] && d[5] !== U.yo ? `${conP ? '. ' : ''}Lo subió ${esc(W(d[5]).n)}` : ''}</span>${estCon(d)}<span class="enls ancho">${d[2] ? abrirEnlace(d[2], d[1]) : '<span class="suave">Sin enlace</span>'}</span>${botonesCon(p, d, i)}</li>`;

function contratos() {
  const r = R(), l = losCon(), rev = l.filter(x => x.d[4] === 'rev'), no = l.filter(x => x.d[4] === 'no'), ok = l.filter(x => !x.d[4]), sube = r.contratos || r.docs, ve = sube || r.vecon;
  const falta1 = r.docs ? visibles().filter(p => !entregadoP(p) && !p.docs.some(vale)) : [];
  return cabeza() + `<div class="cab"><h1>Contratos</h1>${sube && visibles().length ? b('dlg', 'subircon', svg(I.mas) + (r.docs ? 'Agregar contrato' : 'Subir contrato'), 'btn lleno') : ''}</div><div class="hoja fin1">
  ${rev.length ? seccion('Por revisar', '', r.aprueba ? 'No valen hasta que los apruebes.' : 'Falta que el dueño los apruebe.', `<ul class="lista">${rev.map(x => filaCon(x)).join('')}</ul>`) : ''}
  ${no.length ? seccion('Devueltos', '', 'Hay que corregirlos y volver a subirlos.', `<ul class="lista">${no.map(x => filaCon(x)).join('')}</ul>`) : ''}
  ${r.plantillas ? seccion('Plantillas', r.crea ? b('dlg', 'plantilla', svg(I.mas) + 'Agregar') : '', 'Para llenar y firmar. No son de ningún cliente.', S.plant.length ? `<ul class="lista">${S.plant.map(t => `<li><b>${esc(t.n)}</b><span></span><span class="suave ancho">${esc(t.d)}</span><span class="enls ancho">${t.u ? abrirEnlace(t.u, t.n) : b('bajarpl', t.id, 'Descargar ejemplo', 'enl', `aria-label="Descargar ${esc(t.n)}"`)}${r.crea ? b('dlg', `plantilla|${t.id}`, 'Editar', 'enl', `aria-label="Editar ${esc(t.n)}"`) : ''}</span></li>`).join('')}</ul>` : nada('Todavía no hay plantillas.')) : ''}
  ${ve ? seccion(r.artistas ? 'Contratos de tus artistas' : 'Contratos aprobados', '', '', ok.length ? `<ul class="lista">${ok.map(x => filaCon(x)).join('')}</ul>` : nada(r.artistas && !yo().art.length ? 'El dueño todavía no te ha asignado artistas.' : 'Todavía no hay contratos.')) : ''}
  ${falta1.length ? seccion('Proyectos sin contrato', '', '', `<ul class="lista">${falta1.map(p => `<li><b>${esc(p.n)}</b>${b('dlg', `subircon|${p.id}`, 'Agregar', 'enl', `aria-label="Agregar contrato a ${esc(p.n)}"`)}<span class="suave ancho">${esc(artista(p))}</span></li>`).join('')}</ul>`) : ''}</div>`;
}
// Pestaña "Contratos" dentro de un proyecto, para el mánager de ese artista.
const tContratos = p => seccion('Contratos', R().contratos ? b('dlg', `subircon|${p.id}`, 'Subir contrato') : '', '', p.docs.some(d => veCon(p, d)) ? `<ul class="lista">${p.docs.map((d, i) => veCon(p, d) ? filaCon({ p, d, i }, 0) : '').join('')}</ul>` : nada('Este proyecto todavía no tiene contratos.'));
const contratosInicio = () => { const l = R().aprueba ? porRevisar() : []; return l.length ? `<section class="atender"><h2>Contratos por revisar</h2><ul class="lista">${l.map(x => filaCon(x)).join('')}</ul></section>` : ''; };
function avisosCon(pon) {
  const IC = MODULOS.find(m => m[0] === 'contratos')[2];
  losCon().forEach(({ p, d }) => {
    if (R().aprueba && d[4] === 'rev') pon('aprobar', 1, 'Contrato por revisar', `${d[1]}, ${p.n}. Lo subió ${W(d[5]).n}`, 'k', '', IC);
    if (!R().aprueba && d[5] === U.yo && d[4] === 'no') pon('tarde', 1, `Te devolvieron ${d[1]}`, d[6] || p.n, 'k', '', IC);
    if (!R().aprueba && d[5] === U.yo && !d[4] && reciente(d[7])) pon('ok', 0, `Aprobaron ${d[1]}`, p.n, 'k', '', IC);
  });
}

Object.assign(DLG, {
  // Con la posición i se corrige uno devuelto.
  subircon: (id, i) => { const l = R().artistas ? visibles().filter(p => llevo(p)) : visibles(), x = i !== undefined && P(id).docs[i], dir = !!R().docs; return { t: x ? 'Subir corregido' : dir ? 'Agregar contrato' : 'Subir contrato', s: `${dir ? '' : 'Le llega un aviso al dueño y no vale hasta que lo apruebe. '}Por ahora se guarda el enlace de Drive.`, ok: dir ? 'Guardar' : 'Enviar a revisión',
    h: (x ? '' : elige('p', '¿De cuál proyecto?', l.map(p => [p.id, `${p.n}, ${artista(p)}`]), id)) + campo('n', 'Nombre', `required placeholder="Acuerdo de lanzamiento" value="${x ? esc(x[1]) : ''}"`) + campo('u', 'Enlace', 'inputmode="url" placeholder="https://" required'),
    go(d) { const n = d.get('n').trim(), u = url(d.get('u')), p = P(x ? id : d.get('p')); if (!p) throw 'Elige el proyecto.'; if (!n) throw 'Escribe el nombre.'; const y = ['Contrato', n, u, iso(), ...(dir ? [] : ['rev', U.yo])]; if (x) p.docs[i] = y; else p.docs.push(y); return dir ? 'Contrato guardado' : 'Contrato enviado. Falta que el dueño lo apruebe'; } }; },
  nocon: (id, i) => ({ t: 'Devolver contrato', s: P(id).docs[i][1], ok: 'Devolver', h: '<label>¿Qué hay que corregir?<textarea class="campo" name="t" id="f-t" rows="3" required></textarea></label>', go(d) { const y = P(id).docs[i]; y[4] = 'no'; y[6] = d.get('t').trim(); y[7] = iso(); return `Devuelto. ${W(y[5]).n} verá el motivo`; } }),
  plantilla: id => { const t = id && S.plant.find(t => t.id === +id); return { t: t ? 'Editar plantilla' : 'Agregar plantilla', s: 'Por ahora se guarda el enlace de Drive. Que un abogado la revise antes de usarla.', ok: 'Guardar', h: campo('n', 'Nombre', `required value="${t ? esc(t.n) : ''}"`) + campo('d', '¿Para qué sirve? (opcional)', `value="${t ? esc(t.d) : ''}"`) + campo('u', 'Enlace', `inputmode="url" placeholder="https://" value="${t ? esc(t.u) : ''}" ${t ? '' : 'required'}`) + (t ? `<p style="margin-top:.5rem">${b('quitarpl', t.id, 'Quitar plantilla', 'enl')}</p>` : ''),
    go(d) { const n = d.get('n').trim(), y = { n, d: d.get('d').trim(), u: url(d.get('u')), f: iso() }; if (!n) throw 'Escribe el nombre.'; if (id) Object.assign(S.plant.find(t => t.id === +id), y); else S.plant.push({ id: ++S.n, ...y }); return 'Plantilla guardada'; } }; },
});
Object.assign(A, {
  okcon: x => { const [p, i] = x.split('|'); $('#dlg').close(); cambio(() => { const d = P(p).docs[i]; d[4] = ''; d[7] = iso(); anota(P(p), 'Contrato', `Se aprobó ${d[1]}.`); return `Contrato aprobado. ${W(d[5]).n} verá el aviso`; }); },
  quitarpl: id => { $('#dlg').close(); cambio(() => { S.plant = S.plant.filter(t => t.id !== +id); return 'Plantilla quitada'; }); },
  bajarpl: id => { const t = S.plant.find(t => t.id === +id), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([`${t.n}\n\nEjemplo de la demostración con datos inventados. No es un contrato real ni sirve para firmar.\n`], { type: 'text/plain' })); a.download = `${t.n}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); },
});

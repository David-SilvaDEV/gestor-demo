// Lo que cada trabajador hace por su cuenta: crear un proyecto con sus fases, sin precios, y descargar su propio historial en PDF.

/* Fases que hace alguien: las que marcó el dueño o, si no ha marcado, las que tiene de siempre y las que ya ha hecho. */
const fasesDe = w => (w.fas || [...new Set([...Object.keys(FASES).filter(k => FASES[k][1] === w.id), ...S.pro.flatMap(p => p.can.flatMap(c => c.f.filter(f => f.enc.includes(w.id)).map(f => f.k)))])]).filter(k => FASES[k] && k !== 'ent');
const cFases = v => ops('fas', '¿Qué fases hace?', ordenFases().filter(k => k !== 'ent').map(k => [k, esc(FASES[k][0])]), v, 'checkbox');
// p.crea = { w: quién lo creó, f: cuándo, ok: 1 cuando el dueño lo completó }.
const porCompletar = p => !!p.crea && !p.crea.ok;
const sinEmpezar = p => !p.abonos.length && !p.pagos.length && !p.gastos.length && !S.agenda.some(e => e.p === p.id) && p.can.every(c => !c.aud.length && !c.mez.length && c.f.every(f => f.st === 'pend'));
const avisoCreado = p => !porCompletar(p) ? '' : R().aprueba ? `<div class="entp nuevop"><span>Lo creó ${esc(W(p.crea.w).n)}, ${fecha(p.crea.f)}. Falta confirmar el cliente y el precio.</span><span class="acciones">${b('dlg', `completar|${p.id}`, 'Completar', 'btn ch lleno')}${sinEmpezar(p) ? b('dlg', `descartar|${p.id}`, 'Descartar') : ''}</span></div>` : p.crea.w === U.yo ? '<p class="nota nuevop">Lo creaste tú. El dueño ya recibió el aviso para completar lo que falta.</p>' : '';
function avisosCreados(pon) { if (R().aprueba) S.pro.filter(porCompletar).forEach(p => pon('aprobar', 1, `Completa ${p.n}`, `Lo creó ${W(p.crea.w).n}. Falta el cliente y el precio`, p.id, 'Avance', I.mas)); }
// Un servicio por cada fase elegida. Si una fase no tiene servicio propio, se anota con el nombre de la fase.
const svDeFases = ks => ks.map(k => { const s = serviciosVivos().find(s => s.k.join() === k); return s ? foto1(s) : { id: 'v' + k, n: FASES[k][0], k: [k], v: 0, c: 0 }; });

Object.assign(DLG, {
  nuevop: () => { const l = fasesDe(yo()); return { t: 'Nuevo proyecto', s: l.length ? `Se crea con tus fases. A ${W(1).n} le llega un aviso para completar lo demás.` : 'El dueño todavía no ha marcado qué fases haces. Pídele que lo haga en tu ficha.', ok: l.length ? 'Crear proyecto' : '',
    h: !l.length ? '' : campo('n', 'Nombre', 'required') + campo('art', 'Artista', 'required') + ops('tipo', 'Tipo', ['Sencillo', 'EP', 'Álbum', 'Pieza comercial'], 'Sencillo') + `<div id="z-can"><label>Canciones, una por línea<textarea class="campo" name="can" id="f-can" rows="3" placeholder="Puedes dejarlo vacío y se numeran"></textarea></label></div>` + ops('k', '¿Qué vas a hacer?', l.map(k => [k, esc(FASES[k][0])]), l.length > 1 ? [] : l, 'checkbox') + campo('due', 'Fecha de entrega (opcional)', `type="date" min="${iso()}"`),
    sync(f) { $('#z-can').hidden = !['EP', 'Álbum'].includes(f.elements.tipo.value); },
    go(d) {
      const n = d.get('n').trim(), art = d.get('art').trim(), tipo = d.get('tipo'), ks = ordenFases().filter(k => d.getAll('k').includes(k) && l.includes(k)), g = ['EP', 'Álbum'].includes(tipo);
      if (!R().creap) throw 'No tienes permiso para crear proyectos.'; if (!n) throw 'Escribe el nombre del proyecto.'; if (!art) throw 'Escribe el nombre del artista.'; if (!ks.length) throw 'Elige al menos una fase.';
      let ns = g ? d.get('can').split('\n').map(x => x.trim()).filter(Boolean) : [n]; if (!ns.length) ns = Array.from({ length: tipo === 'EP' ? 4 : 8 }, (_, i) => 'Canción ' + (i + 1));
      const p = { id: ++S.n, n, tipo, de: 'Estudio', asume: 'Cliente', cli: 0, art, precio: 0, regalos: [], motivo: '', due: d.get('due') || '', uso: '', col: [], can: [], abonos: [], pagos: [], gastos: [], docs: [], trab: [], crea: { w: U.yo, f: iso(), ok: 0 } };
      p.can = ns.map(x => { const c = armarCancion(++S.n, x, ks, listaDe(ks, tipo)); c.f.forEach(f => { if (f.k !== 'ent') f.enc = [U.yo]; }); return Object.assign(c, { sv: svDeFases(ks), v: 0 }); });
      S.pro.unshift(p); Object.assign(U, { vista: 'proyectos', sel: p.id, tab: 'Avance', can: p.can[0].id, est: '', pago: '', asume: 'Todos', q: '' }); return [`Proyecto creado. ${W(1).n} recibió el aviso`, 1];
    } }; },
  // El dueño confirma cliente, servicios y precio de lo que creó un productor.
  completar: id => {
    const p = P(id), g = grupo(p), de = [...new Set(p.can.flatMap(c => c.sv.map(s => s.id)))], fijos = [...new Set(p.can.flatMap(c => c.sv.filter(s => porQueNo(p, c, s)).map(s => s.id)))], mas = p.can.flatMap(c => c.sv).filter((s, i, l) => !serviciosVivos().some(z => z.id === s.id) && l.findIndex(z => z.id === s.id) === i), ids = () => [...new Set([...leeServ('u'), ...fijos])];
    return { t: `Completar ${p.n}`, s: `Lo creó ${W(p.crea.w).n} para ${p.art}.`, ok: 'Guardar',
      h: ops('asume', '¿Quién lo asume?', ASUME, p.asume) + ops('de', '¿De quién es?', ['Estudio', 'Sello'], p.de) + `<div id="z-art">${campo('art', '<span id="l-art">Cliente</span>', `list="dl" value="${esc(p.art)}"`)}<p class="nota" id="n-art"></p></div>${gente(() => true)}` + selServ('u', de, g ? 'Servicios de cada canción' : 'Servicios', { fijos, mas }) + `<div id="z-precio">${campo('precio', g ? 'Precio de todo el proyecto' : 'Precio en pesos', `inputmode="numeric" data-plata value="${p.precio ? plata(p.precio) : ''}"`)}<p class="nota" id="n-precio"></p></div>` + campo('due', 'Fecha de entrega', `type="date" value="${p.due}"`),
      sync(f) {
        const E = f.elements, cl = E.asume.value === 'Cliente', q = busca(E.art.value), z = sugerido(ids().filter(Sv)), v = z.v * p.can.length;
        $('#z-precio').hidden = !cl; $('#z-art').hidden = E.asume.value === 'Propio'; $('#l-art').textContent = cl ? 'Cliente' : 'Artista';
        $('#n-art').textContent = q ? q.e === 'suspendido' ? 'Ojo: este cliente está suspendido.' : q.cli ? 'Ya está en tus clientes.' : cl ? 'Pasará a la lista de clientes.' : '' : cl && E.art.value.trim() ? 'No está en tus listas. Se creará como cliente.' : '';
        if (!E.precio.dataset.mano && !p.precio) E.precio.value = v && !z.sin.length ? plata(v) : ''; $('#n-precio').textContent = `${notaPz({ ...z, v, c: z.c * p.can.length })} Si lo dejas vacío, queda por definir.`;
      },
      go(d) {
        const p = P(id), asume = d.get('asume'), cl = asume === 'Cliente', q = d.get('art').trim(), l = ids(), precio = cl ? numero(d.get('precio')) : 0; if (asume !== 'Propio' && !q) throw 'Escribe el nombre.'; if (!l.length) throw 'Elige al menos un servicio.';
        if (!cl && abonado(p)) throw 'Este proyecto ya tiene abonos de un cliente.'; if (cl) { if (!precio && p.precio) throw 'Escribe el precio.'; if (precio && precio < abonado(p) + regalado(p)) throw `Entre abonos y cortesía ya van ${plata(abonado(p) + regalado(p))}.`; }
        const cs = p.can.map(c => { const a = c.sv.map(s => s.id); return a.length === l.length && l.every(i => a.includes(i)) ? c : conServicios(p, c, l); }), z = sugerido(l.filter(Sv)), m = busca(q), x = asume === 'Propio' ? 0 : cl ? m ? enLista(m, 'cli') : persona(q, 'cli', 'Artista') : m;
        Object.assign(p, { asume, de: d.get('de'), cli: x ? x.id : 0, art: asume === 'Propio' ? PROPIO : x ? nom(x) : q, precio, due: d.get('due') || '', can: cs }); p.crea.ok = 1; if (g) cs.forEach(c => { c.v = cl && precio && !z.sin.length ? z.v : 0; });
        if (x && ['nuevo', 'reactivar', 'inactivo'].includes(x.e)) x.e = 'activo'; anota(p, 'Proyecto', `Se creó ${p.n}.`); return 'Proyecto completo';
      } };
  },
  descartar: id => ({ t: `Descartar ${P(id).n}`, s: 'Se quita de la lista. Todavía no tiene trabajo ni pagos.', ok: 'Descartar', no: 'Volver', h: '', go() { if (!sinEmpezar(P(id))) throw 'Ya tiene trabajo o pagos.'; S.pro = S.pro.filter(p => p.id !== +id); U.sel = 0; return 'Proyecto descartado'; } }),
  // Cada quien descarga solo lo suyo; el dueño, lo de cualquiera.
  historial: w0 => { const w = R().crea && w0 ? W(w0) : yo(), pl = vePagosDe(w), pr = S.pro.some(p => trabajoEn(p, w).length); return { t: 'Descargar historial', s: w.id === U.yo ? 'Un PDF solo con lo tuyo.' : `Un PDF de ${w.n}.`, ok: 'Crear PDF',
    h: (pl && pr ? ops('q', '¿Qué incluye?', [['todo', 'Pagos y proyectos'], ['pagos', 'Solo pagos'], ['pro', 'Solo proyectos']], 'todo') : '') + ops('per', '¿De cuándo?', Object.entries(PERIODOS()).map(([k, x]) => [k, x[0]]), 'todo') + '<p class="nota">Lo que falta por recibir sale siempre al día de hoy.</p>',
    go(d) { const q = d.get('q') || (pl ? 'todo' : 'pro'), k = d.get('per'); setTimeout(() => mostrarHistorial(w, q, k)); return ''; } }; },
});

/* Datos del historial. No lleva precios del cliente, contactos, estrellas ni notas de corrección. */
const vePagosDe = w => w.id !== 1 && (!!R().crea || (w.id === U.yo && !!R().mispagos));
const PERIODOS = () => { const m = esteMes(), a = masYm(m, -1), y = iso().slice(0, 4); return { todo: ['Todo', '', '9999'], mes: [mayus(mesLargo(m)), `${m}-01`, `${m}-31`], ant: [mayus(mesLargo(a)), `${a}-01`, `${a}-31`], ano: [y, `${y}-01-01`, `${y}-12-31`] }; };
const trabajoEn = (p, w) => p.can.flatMap(c => c.f.filter(f => f.k !== 'ent' && f.enc.includes(w.id)).map(f => ({ c, f })));
function datosHistorial(w, per) {
  const [, a, z] = PERIODOS()[per], en = f => f >= a && f <= z, t = deTrabajador(w.id);
  // Con un periodo elegido salen las fases aprobadas en esas fechas y las que siguen abiertas, si el periodo llega hasta hoy.
  const sale = ({ f }) => per === 'todo' || (f.st === 'ok' ? !!(f.f || f.env) && en(f.f || f.env) : z >= iso());
  return { hs: t.hs.filter(h => en(h.f)), debe: t.l.filter(x => x.v > x.p), ven: t.ven, fijo: t.fijo, falta: t.falta, pro: S.pro.map(p => ({ p, l: trabajoEn(p, w).filter(sale) })).filter(x => x.l.length) };
}

/* PDF escrito a mano, con las letras que ya trae todo lector: pesa poco y no necesita librerías. */
function hacerPDF(titulo) {
  const AN = 612, AL = 792, M = 54, pags = [], g = document.createElement('canvas').getContext('2d'), n2 = x => (Math.round(x * 100) / 100).toString();
  const lat = t => String(t ?? '').normalize('NFC').replace(/[–—]/g, '-').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, '...').replace(/♭/g, 'b').replace(/[^\n\x20-\x7e\xa0-\xff]/gu, '?');
  const ancho = (t, s, bo) => { g.font = `${bo ? 'bold ' : ''}100px Helvetica, Arial, sans-serif`; return g.measureText(t).width * s / 100; };
  const corta = (t, s, bo, mx) => { if (ancho(t, s, bo) <= mx) return t; while (t.length > 1 && ancho(t + '...', s, bo) > mx) t = t.slice(0, -1); return t.trimEnd() + '...'; };
  const o = { y: 0, M, AN,
    nueva() { pags.push([]); o.y = M + 6; }, cabe(h) { if (o.y + h > AL - 62) o.nueva(); },
    txt(t, x, { s = 10.5, bo = 0, c = '0.11 0.09 0.08', al = 'left', mx = al === 'right' ? x - M : AN - M - x, y = o.y } = {}) { t = corta(lat(t), s, bo, mx); if (al === 'right') x -= ancho(t, s, bo); pags.at(-1).push(`BT /F${bo ? 2 : 1} ${s} Tf ${c} rg ${n2(x)} ${n2(AL - y)} Td (${t.replace(/[\\()]/g, '\\$&')}) Tj ET`); },
    caja(x, y, w, h, c) { pags.at(-1).push(`${c} rg ${n2(x)} ${n2(AL - y - h)} ${n2(w)} ${n2(h)} re f`); },
    bytes() {
      const ob = [], pon = s => ob.push(s), N = pags.length;
      pon('<< /Type /Catalog /Pages 2 0 R /Lang (es-CO) >>'); pon(`<< /Type /Pages /Count ${N} /Kids [${pags.map((_, i) => `${6 + 2 * i} 0 R`).join(' ')}] >>`);
      ['Helvetica', 'Helvetica-Bold'].forEach(f => pon(`<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`)); pon(`<< /Title (${lat(titulo).replace(/[\\()]/g, '\\$&')}) /Producer (Gestor Deities) >>`);
      pags.forEach((l, i) => { const s = l.join('\n'); pon(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${AN} ${AL}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${7 + 2 * i} 0 R >>`); pon(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`); });
      let t = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const pos = ob.map((s, i) => { const p = t.length; t += `${i + 1} 0 obj\n${s}\nendobj\n`; return p; }), x = t.length;
      t += `xref\n0 ${ob.length + 1}\n0000000000 65535 f \n${pos.map(p => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${ob.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${x}\n%%EOF\n`;
      return Uint8Array.from(t, c => c.charCodeAt(0));
    }, pags, pie(f) { pags.forEach((l, i) => { const v = pags.splice(i + 1); f(i + 1, i + 1 + v.length); pags.push(...v); }); } };
  o.nueva(); return o;
}
function pdfHistorial(w, q, per) {
  const h = datosHistorial(w, per), conP = q !== 'pro' && vePagosDe(w), conT = q !== 'pagos', o = hacerPDF(`Historial de ${w.n}`), G1 = '0.38 0.35 0.30', B1 = '0.50 0.33 0.13', D = o.AN - o.M, L = o.M;
  const linea = () => { o.caja(L, o.y + 7, D - L, .6, '0.90 0.87 0.83'); };
  const tit = t => { o.cabe(80); o.y += 30; o.txt(t, L, { s: 15, bo: 1 }); o.y += 8; }, vacio = t => { o.y += 16; o.txt(t, L, { c: G1 }); };
  // cols = [texto, x, opciones]
  const fila = (cols, e = {}) => { o.cabe(22); o.y += 19; cols.forEach(([t, x, a]) => o.txt(t, x, { ...a, ...e })); linea(); };
  const cab = cols => { o.cabe(44); fila(cols, { s: 9, c: G1 }); };
  o.caja(0, 0, o.AN, 8, B1); o.txt('DEITIES', L, { s: 11, bo: 1, c: B1 }); o.txt(`Creado el ${fechaRec(iso())}`, D, { s: 9.5, c: G1, al: 'right' });
  o.y += 34; o.txt(`Historial de ${w.n}`, L, { s: 23, bo: 1 }); o.y += 19; o.txt(`${nomRol(w)}. ${per === 'todo' ? 'Todo el historial' : `Periodo: ${PERIODOS()[per][0].toLowerCase()}`}.`, L, { s: 11, c: G1 });
  if (conP) {
    o.y += 20; const an = (D - L - 12) / 2; [['Recibido', plata(suma(h.hs, x => x.v))], ['Falta por recibir, a hoy', plata(h.falta)]].forEach(([t, v], i) => { const x = L + i * (an + 12); o.caja(x, o.y, an, 54, '0.96 0.94 0.90'); o.txt(t, x + 14, { s: 9.5, c: G1, y: o.y + 19 }); o.txt(v, x + 14, { s: 18, bo: 1, y: o.y + 41 }); }); o.y += 54;
    tit('Pagos recibidos'); const X = [L, L + 100, L + 340];
    if (h.hs.length) { cab([['Fecha', X[0]], ['Trabajo', X[1]], ['Medio', X[2]], ['Valor', D, { al: 'right' }]]); h.hs.forEach(p => fila([[fechaCorta(p.f), X[0]], [p.n, X[1], { mx: 230 }], [p.m === 'Sin especificar' ? '' : p.m, X[2]], [plata(p.v), D, { al: 'right', bo: 1 }]])); } else vacio('Sin pagos en este periodo.');
    tit('Falta por recibir'); if (h.debe.length || h.ven.length) { cab([['Trabajo', L], ['Acordado', L + 320, { al: 'right' }], ['Recibido', L + 410, { al: 'right' }], ['Falta', D, { al: 'right' }]]); h.debe.forEach(x => fila([[x.pr.n, L, { mx: 230 }], [plata(x.v), L + 320, { al: 'right' }], [plata(x.p), L + 410, { al: 'right' }], [plata(x.v - x.p), D, { al: 'right', bo: 1 }]])); h.ven.forEach(v => fila([[`Pago fijo de ${mesLargo(v.ym)}`, L, { mx: 230 }], [plata(v.x.v), L + 320, { al: 'right' }], [plata(0), L + 410, { al: 'right' }], [plata(v.x.v), D, { al: 'right', bo: 1 }]])); } else vacio('Está al día.');
  }
  if (conT) {
    tit(`Proyectos (${h.pro.length})`); if (!h.pro.length) vacio('Sin proyectos en este periodo.');
    h.pro.forEach(({ p, l }) => {
      o.cabe(66); o.y += 24; o.txt(p.n, L, { s: 12, bo: 1, mx: 300 }); o.txt(entregadoP(p) ? `Entregado el ${fechaCorta(fechaEnt(p))}` : p.due ? `Entrega: ${fechaCorta(p.due)}` : 'Sin fecha de entrega', D, { s: 9.5, c: G1, al: 'right' }); o.y += 13; o.txt(`${artista(p)}, ${p.tipo === 'EP' ? 'EP' : p.tipo.toLowerCase()}`, L, { s: 9.5, c: G1 }); linea();
      l.forEach(({ c, f }) => fila([[multi(p) ? `${FASES[f.k][0]} de ${c.n}` : FASES[f.k][0], L, { mx: 270 }], [f.st === 'ok' ? 'Aprobada' : EST[f.st][0], L + 300], [f.st === 'ok' && (f.f || f.env) ? fechaCorta(f.f || f.env) : '', D, { al: 'right', c: G1 }]]));
    });
  }
  o.pie((i, n) => { o.txt('Ejemplo con datos inventados.', L, { s: 8.5, c: G1, y: 760 }); o.txt(`Página ${i} de ${n}`, D, { s: 8.5, c: G1, al: 'right', y: 760 }); });
  return o.bytes();
}
const fechaCorta = f => `${deF(f).getDate()} ${MES[deF(f).getMonth()]} ${f.slice(0, 4)}`;
function mostrarHistorial(w, q, per) {
  const h = datosHistorial(w, per), pl = q !== 'pro' && vePagosDe(w), nombre = `historial-${norm(w.n).replace(/[^a-z0-9]+/g, '-')}-${iso()}.pdf`;
  archivoRecibo = new File([pdfHistorial(w, q, per)], nombre, { type: 'application/pdf' });
  ventana('Tu PDF está listo'.replace('Tu', w.id === U.yo ? 'Tu' : 'El'), `<dl>${datoS('Periodo', PERIODOS()[per][0])}${pl ? datoS('Pagos recibidos', `${h.hs.length}, por ${plata(suma(h.hs, x => x.v))}`) + datoS('Falta por recibir', plata(h.falta)) : ''}${q !== 'pagos' ? datoS('Proyectos', String(h.pro.length)) : ''}</dl><div class="acciones col">${b('compartir', '', comparte() ? 'Guardar o compartir PDF' : 'Descargar PDF', 'btn lleno')}</div>`);
}

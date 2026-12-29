# Demostración del Gestor Deities

Maqueta navegable con datos inventados. Funcionan Clientes, Proyectos, Calendario y Finanzas, conectados entre sí. No tiene servidor ni base de datos: lo que se cambia queda solo en el navegador de quien la usa, y se reinicia desde "Ver como otra persona".

Verla: https://david-silvadev.github.io/gestor-demo/

- `datos.js`: datos de ejemplo, fases, servicios y permisos de cada rol.
- `app.js`: estado, navegación, Inicio y Proyectos.
- `clientes.js`: Clientes, Prospectos y Colaboradores. Una sola ficha por persona.
- `calendario.js`: sesiones, reuniones, espacios abiertos, compromisos y días cerrados.
- `finanzas.js`: caja, cobros, pagos, gastos, historial, servicios y precios, y el comprobante con código.
- `entregas.js`: entrega de cada canción, mezclas, constancias, documentos, audios, tonalidad y portada, todo dentro de Proyectos.
- `canciones.js`: servicios, precio y pagos de cada canción de un EP o álbum.
- `estilo.css`: apariencia.

Al publicar, sube el número `?v=` en `index.html`.

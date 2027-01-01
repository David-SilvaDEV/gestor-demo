# Demostración del Gestor Deities

Maqueta navegable con datos inventados. Funcionan Clientes, Proyectos, Tareas, Calendario, Finanzas, Recursos, Trabajadores y Administrativo, conectados entre sí. No tiene servidor ni base de datos: lo que se cambia queda solo en el navegador de quien la usa, y el dueño lo reinicia con "Reiniciar los datos", al final del menú.

Verla: https://david-silvadev.github.io/gestor-demo/

- `datos.js`: datos de ejemplo, fases, servicios y permisos de cada rol.
- `app.js`: estado, navegación, Inicio y Proyectos.
- `clientes.js`: Clientes, Prospectos y Colaboradores. Una sola ficha por persona.
- `calendario.js`: sesiones, reuniones, espacios abiertos, compromisos y días cerrados.
- `finanzas.js`: caja, cobros, pagos, gastos, historial, servicios y precios, y el comprobante con código.
- `entregas.js`: entrega de cada canción, mezclas, constancias, documentos, audios, tonalidad y portada, todo dentro de Proyectos.
- `canciones.js`: servicios, precio y pagos de cada canción de un EP o álbum.
- `trabajadores.js`: equipo, roles, permisos, áreas, mánagers con sus artistas y estrellas de rendimiento. Los permisos solo se simulan con "Ver como": sin servidor no protegen nada.
- `contratos.js`: Administrativo. Espacios para las plantillas, contratos que se llenan con los datos de su proyecto, estado de la firma, y los que un mánager sube y el dueño aprueba. No trae ningún texto legal.
- `productor.js`: proyectos que crea un productor con sus fases y sin precios, y el historial propio en PDF.
- `tareas.js`: calendario y árbol de proyecto, meta, tarea y paso, reunión de equipo semanal, tiempos, repeticiones, registro de lo no completado y revisión semanal con estrellas. Las fases de una canción no se copian aquí.
- `recursos.js`: inventario de equipos con iconos, préstamos y salidas a eventos, reparaciones, espacios, programas y lista de compras. Lo que cuesta dinero vive en Finanzas.
- `apertura.js` y `apertura.mp4`: video del logo al abrir o recargar. Se puede saltar, y si falla se retira solo.
- `estilo.css`: apariencia.

Al publicar, sube el número `?v=` en `index.html`.

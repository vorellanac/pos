# FerrePOS — Prototipo PWA accesible para ferreterías

**Versión:** 0.2, demostración funcional local  
**Moneda:** CLP, español de Chile.  
**Advertencia:** no instalar como sistema productivo ni introducir datos reales; no emite documentos tributarios, cobra pagos, autentica usuarios o sincroniza dispositivos.

## Cómo probarlo

1. Descomprimir el ZIP completo.
2. Para una vista rápida, abrir `index.html` en el navegador. La operación local depende de que el navegador permita almacenamiento en archivos locales.
3. Para probar la PWA, abrir una terminal en la carpeta `ferre-pos`, ejecutar:

   ```bash
   python3 -m http.server 8000
   ```

   Abrir http://localhost:8000 en un navegador moderno. Una vez cargados los archivos, puede instalarse si el navegador lo permite (menú de instalación o botón de la aplicación). Para desplegar en una red, usar HTTPS y configuración de seguridad adecuada.
4. Simular una venta, revisar el stock y la pestaña Documentos SII. Registrar una compra para incrementar la existencia.
5. Exportar un respaldo de prueba desde Configuración. No hay función de reimportación ni respaldo automático.

## Novedades 0.2

- Selector de apariencia visible en la barra superior y en Configuración: claro, oscuro y alto contraste (negro con texto blanco, amarillo y foco cian).
- Preferencia visual persistente, independiente del tamaño del texto y aplicada a todos los módulos.
- 12 fotografías ilustrativas generadas para el catálogo de demostración, empaquetadas localmente y disponibles en la caché de la PWA.
- Para agregar una fotografía real: Bodega → Nuevo producto → Fotografía opcional. Para un producto existente: Bodega → Foto → Seleccionar fotografía → Guardar.
- Se admiten archivos JPG, PNG y WebP de hasta 10 MB; la interfaz intenta reducir cada fotografía a 480 × 480 píxeles y a un tamaño adecuado para el almacenamiento local. El límite total depende del navegador; en producción debe usarse almacenamiento de objetos con miniaturas.
- Los productos sin fotografía muestran su nombre y un marcador de ausencia de imagen; no se depende de la foto para identificar ni vender.
- Si probaste 0.1 en la misma URL, cierra sus pestañas y vuelve a abrir para permitir que el service worker actualizado sustituya la caché. El catálogo local puede conservarse.

Las imágenes incluidas son referencias ilustrativas, no fotografías verificadas de marcas o modelos comerciales.

## Qué funciona localmente

- Caja: búsqueda por nombre/código, categorías, carrito, cantidades, cálculo del total CLP, selección de medio de pago y registro simulado.
- Ventas: historial y detalle de ventas.
- Compras: registro de una recepción de mercadería, actualización de existencias y último costo unitario.
- Bodega: catálogo, stock mínimo, productos nuevos, ajustes con motivo y movimientos.
- Finanzas: ventas, compras y egresos con un resumen operativo; no constituye contabilidad.
- RR.HH.: directorio y estado básico de colaboradores; no es un módulo de nómina.
- SII: historial interno de boletas y facturas simuladas, inequívocamente no enviadas.
- PWA: manifiesto, iconos, service worker para caché de la interfaz, instalación según el navegador, persistencia local.
- Accesibilidad: controles principales de 48 px o más, texto ampliable, foco visible, etiquetas, estados textuales, HTML semántico, salto a contenido, interfaz ajustable en pantallas pequeñas, reducción de movimiento.

La interfaz se diseñó con WCAG 2.2 AA como objetivo, **sin afirmar conformidad certificada**. Falta validar de extremo a extremo con tecnologías de asistencia, contraste completo, reflow a 320 CSS px, ampliación al 200/400%, navegación por teclado y usuarios reales. La prueba de lógica incluida utiliza un DOM simulado; no sustituye pruebas de navegador. La instalación PWA y persistencia offline no fueron verificadas en vivo en este entorno.

## Arquitectura objetivo (producción)

- **Frontend:** PWA con TypeScript, React o Vue, interfaz adaptada a caja táctil de 10–15 pulgadas y backoffice responsivo; IndexedDB para catálogo/cache/outbox offline; misma identidad y componentes accesibles.
- **Backend:** Django + Django REST Framework, API versionada REST, HTTPS, validaciones de negocio centralizadas, transacciones atómicas y reglas de permisos.
- **Persistencia:** PostgreSQL; Redis y Celery para trabajos asíncronos, reintentos y conciliación. Guardado seguro de XML y representaciones DTE, copias de seguridad y pruebas de restauración.
- **Seguridad:** roles y permisos por empresa, sucursal y caja; cuentas individuales; MFA para administradores, auditoría inmutable, cifrado y gestión segura de secretos. Nunca exponer certificados digitales, CAF ni claves a la PWA.
- **Offline:** outbox local con identificadores únicos y reintentos idempotentes. Ventas sin conexión diferenciadas de documentos tributarios emitidos; aplicar contingencia autorizada y validada con SII/proveedor. Gestionar conflictos de stock, reconexión, pagos y duplicados. No garantizar emisión tributaria offline sin habilitación formal.
- **Equipamiento:** lector de código de barras USB/Bluetooth (modo teclado), impresora térmica 80 mm mediante solución compatible y cajón de dinero; evaluar terminal de pago y balanza si se requiere.

## Módulos y alcance esperado

| Módulo | Versión productiva |
|---|---|
| POS | Apertura/cierre/arqueo de caja, venta por unidades o medidas, lector, cotizaciones, devolución/NC, pago mixto, descuentos autorizados, impresión y envío |
| Ventas | Clientes y RUT, cotizaciones, pedidos, despacho, historial, cuentas por cobrar, devoluciones, exportaciones |
| Compras | Proveedores, órdenes de compra, recepción parcial, facturas recibidas y cuentas por pagar, diferencias de costo |
| Bodega | SKU/código de barras, ubicaciones, kardex, unidades y conversiones, inventario físico, transferencias, mínimo y reposición |
| Finanzas | Caja, bancos, conciliación, cuentas por cobrar/pagar, impuestos, plan de cuentas, reportes y exportación al contador |
| RR.HH. | Fichas, roles, turnos, asistencia, vacaciones, permisos, contratos y remuneraciones con controles de acceso |
| SII | DTE aplicables, recepción, validación, emisión, estado, resguardo y conciliación |
| Administración | Empresa/RUT, sucursales, usuarios, permisos, catálogo de impuestos, auditoría y respaldos |

## Integración tributaria chilena

Hay dos opciones: adaptador de un proveedor DTE habilitado o motor propio. Para la primera salida a producción se recomienda evaluar proveedor con ambiente de pruebas, API documentada, soporte y cobertura de documentos, y evitar acoplar el sistema a un único proveedor.

Motor propio: registrar contribuyente como emisor, gestionar certificado digital, habilitar perfiles y certificar los tipos DTE a emitir, con el proceso que corresponda. El SII certifica los documentos emitidos, no el software en abstracto.

Tipos a evaluar según giro y habilitación: boleta electrónica afecta/exenta, factura electrónica afecta/exenta, guía de despacho, notas de crédito y débito y, si corresponde, factura de compra. El motor manejará folios, CAF según aplique, XML según esquemas oficiales, firma, envío, respuesta, representación, recepción y resguardo.

Estados internos sugeridos: borrador → validado → firmado → en envío → aceptado / observado / rechazado. Mantener trazabilidad y evitar duplicidades con claves idempotentes. Conciliar Registro de Compras y Ventas (RCV), no asumir que existe una API pública universal para todos los servicios. Validar canal, permisos y soporte de cada operación con SII y contador.

Fuentes oficiales:
- SII, inscripción y certificación: https://www.sii.cl/portales/facturaelectronica_inf/inscripcion_fe016.html
- SII, proveedores de mercado: https://www.sii.cl/destacados/factura_electronica/emp_prov_fe.htm
- SII, conservación DTE: https://www.sii.cl/preguntas_frecuentes/factura_electronica/001_003_1455.htm
- SII, RCV: https://www.sii.cl/preguntas_frecuentes/factura_electronica/001_003_6971.htm
- W3C, WCAG 2.2: https://www.w3.org/TR/WCAG22/

## Entidades iniciales

Empresa, sucursal, usuario, rol, caja, sesión de caja, producto, código de barras, categoría, unidad, conversión, almacén, ubicación, movimiento, proveedor, cliente, orden de compra, recepción, venta, detalle de venta, pago, egreso, cuenta por cobrar, cuenta por pagar, documento tributario, respuesta tributaria, empleado, turno, auditoría y operación de sincronización.

## Plan de evolución

1. Validación con operadores mayores: tareas reales de buscar, agregar, cobrar, corregir, navegar y ajustar; medir errores, tiempo y satisfacción.
2. API/modelos y catálogo real; inventario transaccional, usuarios, permisos, caja y ventas.
3. Integrar proveedor DTE en ambiente de pruebas, recepción y conciliación; certificar/habilitar lo pertinente.
4. Compras, pagos, devoluciones, equipos físicos, offline seguro y sincronización.
5. Finanzas y RR.HH. completos; indicadores, exportaciones y auditoría.
6. Pruebas WCAG 2.2 AA, seguridad, respaldo y recuperación; piloto antes del despliegue.

# Don Cuchuflí — maqueta de e-commerce

Propuesta académica de una tienda en línea para **Don Cuchuflí**. Está hecha con HTML, CSS y JavaScript, sin backend ni pagos reales. Los datos de la simulación se guardan en `localStorage` del navegador.

Eslogan: **El sabor de la tradición**.  
Instagram: https://www.instagram.com/doncuchufli/

## Cómo abrirla

Desde esta carpeta (`don-cuchufli`):

```bash
python -m http.server 8080
```

Luego entra a http://localhost:8080

También puedes abrir `index.html` directo en el navegador. El carro, el checkout y el panel funcionan igual, porque no dependen de un servidor.

## Recorrido para la presentación

1. Inicio: problema actual y qué ordena la tienda.
2. Productos: buscar, filtrar y agregar al carro.
3. Carro: cambiar cantidades y ver el subtotal.
4. Checkout: confirmar un pedido de demostración. No hay cobro. Anota el código `DC-…`.
5. Seguimiento: consulta ese código o uno ya cargado (`DC-2401` a `DC-2405`).
6. Panel (`admin/index.html`): el pedido nuevo está en Pedidos y el stock bajó en Inventario.
7. Cambia el estado del pedido y vuelve a Seguimiento con el mismo código.
8. **Restaurar datos de demostración** devuelve el catálogo, los pedidos y el carro al inicio. El botón está en el pie de la tienda y en el panel.

Si dejas la tienda y el panel abiertos en dos ventanas, al guardar en una la otra se recarga para leer el mismo `localStorage`.

## Qué es real y qué es demostración

Se usó solo lo publicado por el propio Instagram, consultado para esta maqueta:

- Nombre, eslogan y cuenta @doncuchufli.
- Se presentan como barquillos y cuchuflís en Santiago.
- En la biografía escriben: «3 generaciones y más de 70 años de tradición», cajas de regalo y regalos corporativos.
- El enlace de WhatsApp que publican es https://wa.link/ta39pp.
- También tienen perfil en Threads.

No se inventaron año de fundación, fundadores, premios, dirección, horario ni teléfono. El número de WhatsApp se puede guardar desde Contacto; si queda vacío, el botón abre el enlace de Instagram.

El catálogo, los precios en pesos chilenos, el stock, los clientes y los pedidos iniciales son ficticios. Las fotografías de producto son provisionales y están marcadas como tales. No son archivos oficiales del emprendimiento y no llevan coco rallado.

## Logo

`assets/img/logo.jpg` debe ser el logo original, sin retoques. Si el archivo maestro no está en el proyecto, reemplaza ese archivo por el original y conserva el nombre. La maqueta no lo reinterpreta.

## Datos que todavía hay que incorporar

- Historia contada por el emprendimiento y hitos con fechas reales.
- Fotografías históricas y de producto, con autorización.
- Logo en alta resolución, si el archivo actual es el de baja resolución del perfil.
- Catálogo y precios oficiales.
- Número de WhatsApp, si quieren uno distinto del enlace ya publicado.
- Dirección y horario, solo cuando los confirmen.
- Cobertura y valor real de despacho. Los $3.490 y el tramo sin costo desde $25.000 son reglas de la maqueta.

## Restaurar la demo

En el pie de página o en el panel, usa **Restaurar datos de demostración**. También puedes borrar la clave `don-cuchufli-demo-v1` en el almacenamiento local del navegador.

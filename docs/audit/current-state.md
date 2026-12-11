# Estado de partida de G01

Los cinco repositorios remotos tenían una rama `main` y una etiqueta `v1.0.0` al iniciar la auditoría. El repositorio central declaraba `1.1.0` en su paquete npm. Los informes anteriores tienen su propio alcance y su propia revisión. Por ejemplo, el informe del gate histórico G1 declara `a74c374c71f0d99c2fe928c0a6fd3ba97e495799` y cubre un upstream de Next Base UI.

| Repositorio | Revisión inicial | Hallazgo |
|---|---|---|
| Studio Design System | `eb8ff30e9587a4f1764759b91941069139e314d1` | Motor, editor, patrones y registry. Showcase aún no existe. |
| Next | `8b62f96f1e4514f18eee2f5af6fefdb481cc0cec` | App Router con rutas canónicas y legacy. |
| TanStack | `98130d039f9e05d9054e2951e5819c680129a9fc` | Cuatro fallos de tipos y CI que esperaba exactamente cuatro. |
| Laravel Go | `bca0f863e19b59370a4c7a702ad9c3341ed77d1c` | Inertia, demos y CRUD de clientes con persistencia. Prueba inicial apuntaba a la página del scaffold. |
| Laravel Rust | `109ccd3d4dce13c1b622687fbf2d39758c520e5f` | Inertia y demos. La prueba inicial esperaba HTTP 200 en una ruta que redirige. |

Se compararon las copias del motor por ruta y por contenido. Las cuatro partían con seis archivos desfasados respecto del motor central. Los cuatro estilos también carecían de la sección de tokens de gráfica, tipografía y movimiento que ya existía en el repositorio central.

El editor duplicaba sólo el modo activo de los presets. El bootstrap tenía un filtro independiente del validador en runtime. El registry inicial buscaba shadcn en un checkout vecino o en PATH. El script histórico del gate aceptaba la presencia de un log como prueba de tipos.

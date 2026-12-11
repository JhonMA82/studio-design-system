# Inventario canónico de G01

La fuente generada es `reports/stage-01/current/canonical-inventory.json`. Cada registro contiene la revisión exacta, el enlace inmutable, los archivos de rutas y componentes, los workflows, el catálogo de skills y las versiones efectivas de sus dependencias directas. Incluye los cinco repositorios y las cuatro variantes de Studio Admin fijadas en [Procedencia](upstream-provenance.md).

- Next y TanStack conservan dashboards, aplicaciones, recursos, autenticación e interfaces legacy. Las rutas agrupadas se resuelven con el código de App Router y del árbol generado de TanStack.
- Go y Rust conservan su subconjunto de dashboard, CRM, finanzas, usuarios, perfil, autenticación de referencia, galería, editor y clientes. La definición Inertia del backend complementa el listado de páginas.
- Las referencias de React Aria y Radix permanecen en sus commits de origen. El port de Laravel todavía mezcla primitivas de las dos familias según el componente.

Cada captura de la ejecución se registra por ruta, modo, stack y navegador en `browser.json`. Las capturas históricas de `tests/visual/baselines` conservan sus metadatos originales. La migración del inventario al Showcase corresponde a G05.

# Reproducir G01

1. Clona este repositorio y los cuatro repositorios de Studio Admin como directorios hermanos. Para usar otra ubicación, define `STUDIO_NEXT_DIR`, `STUDIO_TANSTACK_DIR`, `STUDIO_GO_DIR` y `STUDIO_RUST_DIR`.
2. Prepara los cuatro clones upstream bajo `../upstream` o indica su directorio mediante `STUDIO_UPSTREAM_DIR`. Usa los commits exactos de `docs/audit/upstream.json`.
3. Utiliza Node 24, Go 1.27, Rust 1.99 o compatible, y Python con Pillow para medir diferencias de capturas. Instala dependencias con `npm ci`. Desde el núcleo, instala Chromium con `node node_modules/playwright-core/cli.js install --only-shell chromium`. Puedes utilizar la misma revisión instalada en otro lugar mediante `CHROME_BIN`.
4. Verifica que los árboles Git estén limpios. Ejecuta `npm run verify:g01`. El comando instala los lockfiles, ejecuta las verificaciones y escribe los resultados en `reports/stage-01/current`. `STUDIO_G01_OUTPUT` permite elegir otro directorio de trabajo.
5. Consulta `g01.json`, `canonical-inventory.json`, `browser.json` y los logs de la misma ejecución. Cada fallo de ejecución impide aprobar el gate. Las capturas identifican el modo y viewport para comparar cambios deliberados con el upstream.

El informe apunta a los commits de código probados. Un commit posterior puede incorporar sólo evidencia para evitar la autorreferencia.

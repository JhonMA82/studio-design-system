# Resolución y validación de tokens

`validateTokenOverrides` comprueba mapas portables de tokens y devuelve los valores normalizados. Reconoce los valores concretos soportados por el motor, comprueba canales de los colores funcionales y rechaza colores que hacen referencia a tokens de otro tipo. Detecta ciclos en las referencias explícitas y en los alias del CSS común.

El registry lee los mapas claro y oscuro de TypeScript con Node. Esto conserva las declaraciones contiguas del objeto sin extracción mediante expresiones regulares. En ejecución, cada framework sigue suministrando sus fuentes y las variables locales de sus layouts.

La validación se comparte entre `validateTokenOverrides`, la definición de temas (importación JSON/CSS, persistencia y bootstrap) y el editor: las referencias de color fuera del contrato y los ciclos entre `shared`/`light`/`dark` se descartan con un issue. Los presets builtin tienen definiciones de override en `contracts/presets.ts` (paridad con los CSS de las apps verificada por tests); la herencia `extends` se resuelve contra presets builtin y temas custom en runtime, boot, editor y export, y la exportación de temas/perfiles produce mapas autónomos completos. La cobertura se ejecuta con `npm run test:tokens` y `npm run test:unit`.

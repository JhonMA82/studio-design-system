# Resolución y validación de tokens

`validateTokenOverrides` comprueba mapas portables de tokens y devuelve los valores normalizados. Reconoce los valores concretos soportados por el motor, comprueba canales de los colores funcionales y rechaza colores que hacen referencia a tokens de otro tipo. Detecta ciclos en las referencias explícitas y en los alias del CSS común.

El registry lee los mapas claro y oscuro de TypeScript con Node. Esto conserva las declaraciones contiguas del objeto sin extracción mediante expresiones regulares. En ejecución, cada framework sigue suministrando sus fuentes y las variables locales de sus layouts.

La cobertura de este avance se ejecuta con `npm run test:tokens`. G02 requiere completar el contrato de perfiles, validar todas las combinaciones de los presets y comprobar la paridad visual. La conexión de esta API a las entradas de importación y el orden completo de herencia siguen pendientes.

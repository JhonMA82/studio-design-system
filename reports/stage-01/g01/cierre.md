# Cierre de la Etapa 01

## Objetivo y estado de partida

Verificar la base de Studio Design System en el repositorio central y las cuatro apps.
La auditoría inicial reprodujo cuatro errores de TypeScript de TanStack, seis archivos del motor desfasados en cada app y validaciones históricas que podían aceptar evidencia obsoleta.

## Cambios

- Se unificaron el arranque y runtime de validación, los archivos del motor y los tokens usados por los cuatro stacks.
- Se corrigieron la generación de rutas y la hidratación de TanStack, la duplicación de presets y el ámbito visual de los portales.
- Se agregaron nombres accesibles a controles, se corrigió contraste y se actualizaron los enlaces de instalación e instrucciones de los repositorios.
- Se fijó shadcn 4.24.1 para el registry central y Geist 1.10.0 para las fuentes antes ausentes de los ports Laravel.
- Se corrigieron las pruebas Laravel que todavía esperaban las rutas del scaffold y se ejecutaron con SQLite.

## Commits, verificaciones y archivos inventariados

| Repositorio | Commit | Archivos de entrada | Componentes | Tipos | Build | Pruebas nativas |
|---|---|---:|---:|---|---|---|
| studio-design-system | `f49fb8481215fac54c9b411254262e74d249f740` | 0 | 41 | PASSED | PASSED (registry) | — |
| studio-admin-next | `1802a4b7bd37e137d2c0768463f5d4a6c4e213a3` | 47 | 312 | PASSED | PASSED | — |
| studio-admin-tanstack | `e070072d6294ccd3551506cac79d8ccf39372e9f` | 45 | 318 | PASSED | PASSED | — |
| studio-admin-go | `e99d0aab6045bc5c5324e39257ee6f438fc71d50` | 16 | 316 | PASSED | PASSED | PASSED |
| studio-admin-rust | `8be01652ac706b96f8eaf4df6ff5442bd229f0c9` | 18 | 316 | PASSED | PASSED | PASSED |

## Ejecución y resultados

- Comando principal `npm run verify:g01`. Los logs registran los argumentos de cada subcomando y su salida.
- Pruebas contabilizadas por el runner. 29 exitosas, 0 fallidas y 0 omitidas.
- Chromium 159.0.8154.6. next 80, tanstack 80, go 20, rust 20 capturas exitosas registradas por stack.
- Se midieron 64 comparaciones con las capturas preservadas. `visual-differences.json` contiene el porcentaje por imagen.

## Quality gate y bloqueos

**G01 PASSED.** G02 queda habilitada por el verificador.


El acceso de lectura a GitHub permitió clonar los cinco repositorios y verificar upstream. El intento de crear objetos de Git en GitHub devolvió HTTP 403. Los commits locales se pueden recuperar mediante los bundles adjuntos.

La comparativa registra diferencias por pantalla contra las referencias disponibles. Los resultados de navegador y los detalles de accesibilidad se conservan en `browser.json`. La cobertura de CI remota y un release corresponden a verificaciones posteriores.

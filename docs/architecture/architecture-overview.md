# Arquitectura de Studio Design System

El repositorio central mantiene los contratos de tokens, el Theme Engine, Theme Studio, los patrones y el registry. Cada aplicación conserva su punto de entrada nativo y copias locales del motor. La verificación de sincronía compara todos sus archivos por SHA-256.

| Responsabilidad | Fuente actual | Dirección de evolución |
|---|---|---|
| Apariencia | `packages/theme-engine` y CSS de cada app | Contrato portable y CSS común, con bootstrap específico del host. |
| Editor | `packages/theme-editor` | Herramienta opcional y laboratorio visual en Showcase. |
| Primitivas | `components/ui` de cada aplicación | Base UI como objetivo de convergencia. Los ports actuales requieren revisar las diferencias de Radix. |
| Patrones | `packages/patterns` | Composición independiente del framework y sus rutas. |
| Datos y routing | App Router, TanStack Router o backend Laravel con Inertia | Convenciones nativas del stack, con integración visual acotada. |
| Distribución | Registry estático shadcn | Instalación por capacidad y versiones reproducibles. |
| Referencias canónicas | Rutas en apps existentes y upstream fijado | Showcase único. Las aplicaciones pueden ejecutar el código que ya tienen instalado. |

El bootstrap y runtime comparten la validación de temas almacenados. El editor monta el diálogo y el tooltip dentro del ámbito visual de cada vista previa. Next y TanStack usan el contrato de portales de Base UI. Go y Rust usan el contrato de Radix en esos dos componentes.

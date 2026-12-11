# Studio Design System

**One design system. Multiple stacks.**

Evolución de Studio Admin hacia un sistema de diseño portable para Next.js, TanStack Start, Laravel Go + Inertia y Laravel Rust + Inertia. Núcleo visual de referencia: variante Base UI (ADR-0001). Este repositorio **no** vendoriza upstream: los clones viven fuera de git y están fijados por commit en `docs/audit/upstream-provenance.md` (ADR-0002).

## Estado de la consolidación

G01 audita las revisiones actuales de los cinco repositorios. El [procedimiento de verificación](docs/audit/g01-runbook.md) explica cómo reproducir el inventario, las compilaciones, las pruebas y las capturas.

Los informes G1–G5 de `reports/` documentan el ciclo anterior y conservan sus commits y criterios originales. El programa actual de doce etapas empieza en G01. G02 requiere que G01 obtenga `PASSED` en la ejecución nueva.

## Referencias de auditoría

- [Estado de partida](docs/audit/current-state.md)
- [Matriz de repositorios](docs/audit/repository-matrix.md)
- [Inventario canónico](docs/audit/canonical-inventory.md)
- [Arquitectura](docs/architecture/architecture-overview.md)

Las capturas de referencia conservan sus metadatos en `tests/visual/baselines/`.

# AGENTS.md — Studio Design System

Lee primero `docs/audit/upstream-audit.md`, `docs/architecture/design-token-contract.md` y el ADR aplicable. Protocolo de etapas y gates: el encargo maestro §0.5/§7 (secuencial, evidencia ejecutada, commit por etapa, `PASSED` único estado que desbloquea la siguiente etapa).

Reglas vigentes desde Etapa 1:
- Inspecciona componentes existentes antes de crear nuevos; no dupliques primitivas (`src/components/ui` upstream es intocable como referencia).
- Consume tokens semánticos; prohibido color arbitrario si existe token.
- No importes frameworks ajenos en el núcleo (Next/TanStack/Inertia fuera de adapters).
- No declares PASSED sin ejecutar la verificación real; no edites `report.json` a mano.
- Upstream fijado por commit en `docs/audit/upstream-provenance.md`; cualquier diferencia visual deliberada requiere ADR.
- Las skills especializadas y el catálogo completo de componentes son Etapa 4: no inventes APIs de skills todavía.

# Dependency matrix - Etapa 1
Fuente package.json de clones fijados. CORE=next-baseui.

| Paquete | next-radix | next-baseui CORE | next-aria | tanstack | Rol |
|---|---|---|---|---|---|
| `react` | ^19.3.1 | ^19.3.1 | ^19.3.1 | ^19.3.1 | runtime UI |
| `next` | 16.5.1 | ^16.5.1 | ^16.5.1 | - | framework |
| `@tanstack/react-router` | - | - | - | latest | framework |
| `@tanstack/react-start` | - | - | - | ^1.170.1 | framework |
| `@base-ui/react` | ^1.9.0 | ^1.9.0 | ^1.9.0 | ^1.9.0 | primitivas CORE |
| `radix-ui` | ^1.8.3 | - | - | - | primitivas Radix |
| `react-aria-components` | - | - | ^1.23.0 | - | primitivas Aria |
| `tailwindcss` | ^4.1.5 | ^4.1.5 | ^4.1.5 | ^4.1.18 | CSS v4 |
| `typescript` | ^6.0.3 | ^6.0.3 | ^6.0.3 | ^6.0.3 | tipos dev |
| `zustand` | ^5.1.0 | ^5.1.0 | ^5.1.0 | ^5.1.0 | store preferencias |
| `next-themes` | ^0.4.6 | - | ^0.4.6 | - | SOLO radix/aria doble tema (deuda G-05) |
| `recharts` | ^3.8.0 | ^3.8.0 | ^3.8.0 | ^3.8.0 | graficas |
| `@tanstack/react-table` | ^9.3.1 | ^9.3.1 | ^9.3.1 | ^9.3.1 | tablas (no Start) |
| `@inertiajs/react` | - | - | - | - | solo Laravel Etapa2, ausente=correcto |

Conteos prod/dev: next-shadcn-admin-dashboard: 35/15, next-shadcn-admin-dashboard-baseui: 31/15, next-shadcn-admin-dashboard-aria: 34/15, tanstack-shadcn-admin-dashboard: 39/14

# Compatibility matrix - Etapa 1
| Eje | next-radix | next-baseui CORE | next-aria | tanstack | Conclusion |
|---|---|---|---|---|---|
| React | ^19.3.1 | ^19.3.1 | ^19.3.1 | ^19.3.1 | Homogeneo |
| Framework | next 16.5.1 | next ^16.5.1 | next ^16.5.1 | tanstack-start ^1.170.1+vite | 2 motores 1 diseno |
| Primitiva | radix-ui ^1.8.3 (+baseui en deps) | @base-ui/react ^1.9.0 | react-aria-components ^1.23.0 (+baseui en deps) | @base-ui/react ^1.9.0 | BaseUI comun limpio |
| shadcn style | components.json c/u | base-nova neutral cssVariables | familia idem | familia idem | Ver provenance |
| Tailwind | ^4.1.5 devDep | ^4.1.5 devDep | ^4.1.5 devDep | ^4.1.18 dep | v4 homogeneo, ubicacion inconsistente |
| TS | ^6.0.3 strict | ^6.0.3 strict | ^6.0.3 strict | ^6.0.3 strict | Homogeneo |
| Tema | next-themes SI (doble sistema) | NO next-themes, solo REGISTRY+boot | next-themes SI | sin next-themes | CORE unica Next extraible |
| Store | zustand vanilla | zustand vanilla | idem | idem | Portable Etapa 2 |
| Charts/tablas | recharts 3.8 + table 9.3.1 | idem | idem | idem | Table != Start |
| Diff vs baseui | 180 ficheros | - | 162 | 44 | TanStack port mas fiel |

Decision ADR-0001: nucleo = next-baseui. Radix/Aria = referencias compatibilidad; contrato temas independiente de primitivas, no migrarlas a la fuerza.

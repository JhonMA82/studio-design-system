# Nombres y alcance de tokens

- Usa kebab-case. La API recibe `primary-foreground` y el CSS aplica `--primary-foreground`.
- Reserva las parejas `rol` y `rol-foreground` para color de superficie y color de contenido. Conserva `card`, `popover` y sus parejas por compatibilidad con shadcn.
- Emplea `chart-N` para categorías y `chart-seq-N` para secuencias.
- Conserva los alias vigentes del CSS. `error` resuelve `destructive`, `focus` resuelve `ring`, `selected` resuelve `accent` y `pending` resuelve `info`.
- Introduce una variable de componente o layout únicamente cuando tiene un consumidor concreto y una responsabilidad estable.

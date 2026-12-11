# Contrato portable de tokens v1

El contrato tipado se expone desde `packages/tokens/src/index.ts`. La identidad de los cuatro presets existentes y los nombres CSS de shadcn conservan sus fuentes actuales.

| Nivel | Responsabilidad | Ejemplos |
|---|---|---|
| Primitivo | Valores comunes empleados por la apariencia | Radio base, sombras, fuentes, escala de texto, duración y opacidad |
| Semántico | Colores por intención, independientes del componente | Surface mediante card y popover, primary, destructive, estados, sidebar y gráficas |
| Componente | Variables controladas por una composición existente | card-spacing en el ajuste de densidad |
| Layout | Variables que la aplicación aplica a la geometría del shell | sidebar-width, sidebar-width-icon, header-height y dashboard-header-height |

Los componentes de Studio consumen variables semánticas con los nombres de shadcn. Los niveles locales de componente y layout están registrados como parte de la arquitectura CSS. Su configuración y activación siguen sus consumidores del shell y densidad.

La implementación actual ofrece color categórico con chart-1 a chart-5, color secuencial con chart-seq-1 a chart-seq-5 y tokens para eje y grid. El color de estado conserva una intención independiente de su uso en gráficas.

DTCG sirve como referencia para separar nombres, tipos y valores. La API actual utiliza mapas tipados y variables CSS. La interoperabilidad inicial con herramientas shadcn utiliza su CSS y el formato JSON del editor.

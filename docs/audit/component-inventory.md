# Component inventory - Etapa 1 (nucleo next-baseui)
Clasificacion ruta+imports (audit.py). framework-independent=TS/CSS/datos puros.

## Resumen por variante
| Variante | ficheros src | ui | imports primitivas | page.tsx |
|---|---|---|---|---|
| next-shadcn-admin-dashboard | 356 | 63 | {'radix-ui': 36, '@base-ui/react': 1} | 38 |
| next-shadcn-admin-dashboard-baseui | 346 | 63 | {'@base-ui/react': 49} | 38 |
| next-shadcn-admin-dashboard-aria | 345 | 61 | {'react-aria-components': 38, '@base-ui/react': 1} | 38 |
| tanstack-shadcn-admin-dashboard | 344 | 63 | {'@base-ui/react': 49} | 0 |

Diff ficheros src vs baseui: {'next-shadcn-admin-dashboard': 180, 'next-shadcn-admin-dashboard-aria': 162, 'tanstack-shadcn-admin-dashboard': 44}

## components/ui nucleo (63)
`accordion.tsx`, `alert-dialog.tsx`, `alert.tsx`, `aspect-ratio.tsx`, `attachment.tsx`, `avatar.tsx`, `badge.tsx`, `breadcrumb.tsx`, `bubble.tsx`, `button-group.tsx`, `button.tsx`, `calendar.tsx`, `card.tsx`, `carousel.tsx`, `chart.tsx`, `checkbox.tsx`, `code-block.tsx`, `collapsible.tsx`, `combobox.tsx`, `command.tsx`, `context-menu.tsx`, `dialog.tsx`, `direction.tsx`, `drawer.tsx`, `dropdown-menu.tsx`, `empty.tsx`, `field.tsx`, `hover-card.tsx`, `input-group.tsx`, `input-otp.tsx`, `input.tsx`, `item.tsx`, `kbd.tsx`, `label.tsx`, `marker.tsx`, `menubar.tsx`, `message-scroller.tsx`, `message.tsx`, `native-select.tsx`, `navigation-menu.tsx`, `pagination.tsx`, `popover.tsx`, `progress.tsx`, `questionnaire.tsx`, `radio-group.tsx`, `resizable.tsx`, `scroll-area.tsx`, `select.tsx`, `separator.tsx`, `sheet.tsx`, `sidebar.tsx`, `skeleton.tsx`, `slider.tsx`, `spinner.tsx`, `switch.tsx`, `table.tsx`, `tabs.tsx`, `textarea.tsx`, `toast.tsx`, `toggle-group.tsx`, `toggle.tsx`, `tooltip.tsx`, `trace.tsx`

## Inventario completo nucleo
| Ruta | Clasificacion | LOC |
|---|---|---|
| `src/app/(external)/page.tsx` | app-framework-dependent, react-dependent, example-landing | 7 |
| `src/app/(main)/auth/_components/login-form.tsx` | react-dependent | 103 |
| `src/app/(main)/auth/_components/register-form.tsx` | react-dependent | 104 |
| `src/app/(main)/auth/_components/social-auth/google-button.tsx` | react-dependent | 15 |
| `src/app/(main)/auth/v1/login/page.tsx` | app-framework-dependent, react-dependent | 46 |
| `src/app/(main)/auth/v1/register/page.tsx` | app-framework-dependent, react-dependent | 46 |
| `src/app/(main)/auth/v2/layout.tsx` | react-dependent | 38 |
| `src/app/(main)/auth/v2/login/page.tsx` | app-framework-dependent, react-dependent | 46 |
| `src/app/(main)/auth/v2/register/page.tsx` | app-framework-dependent, react-dependent | 46 |
| `src/app/(main)/chat/_components/chat-conversation-list.tsx` | react-dependent | 170 |
| `src/app/(main)/chat/_components/chat-header.tsx` | react-dependent | 34 |
| `src/app/(main)/chat/_components/chat-profile-details.tsx` | react-dependent | 153 |
| `src/app/(main)/chat/_components/chat-sidebar.tsx` | react-dependent | 157 |
| `src/app/(main)/chat/_components/chat-thread.tsx` | react-dependent | 256 |
| `src/app/(main)/chat/_components/chat.tsx` | react-dependent | 90 |
| `src/app/(main)/chat/_components/data.ts` | framework-independent | 1263 |
| `src/app/(main)/chat/_components/use-chat.ts` | framework-independent | 27 |
| `src/app/(main)/chat/layout.tsx` | react-dependent | 21 |
| `src/app/(main)/chat/page.tsx` | react-dependent | 7 |
| `src/app/(main)/dashboard/(legacy)/analytics-v1/_components/analytics-actions-manager-queue.tsx` | react-dependent, example-screen | 140 |
| `src/app/(main)/dashboard/(legacy)/analytics-v1/_components/analytics-actions-risk-ledger.tsx` | react-dependent, example-screen | 326 |
| `src/app/(main)/dashboard/(legacy)/analytics-v1/_components/analytics-drivers-coverage-triage.tsx` | react-dependent, example-screen | 92 |
| `src/app/(main)/dashboard/(legacy)/analytics-v1/_components/analytics-drivers-forecast-target.tsx` | react-dependent, example-screen | 143 |
| `src/app/(main)/dashboard/(legacy)/analytics-v1/_components/analytics-overview.tsx` | react-dependent, example-screen | 350 |
| `src/app/(main)/dashboard/(legacy)/analytics-v1/page.tsx` | react-dependent, example-screen | 24 |
| `src/app/(main)/dashboard/(legacy)/crm-v1/_components/crm.config.ts` | example-screen | 332 |
| `src/app/(main)/dashboard/(legacy)/crm-v1/_components/insight-cards.tsx` | react-dependent, example-screen | 151 |
| `src/app/(main)/dashboard/(legacy)/crm-v1/_components/operational-cards.tsx` | react-dependent, example-screen | 117 |
| `src/app/(main)/dashboard/(legacy)/crm-v1/_components/overview-cards.tsx` | react-dependent, example-screen | 152 |
| `src/app/(main)/dashboard/(legacy)/crm-v1/_components/recent-leads-table/columns.tsx` | react-dependent, example-screen | 112 |
| `src/app/(main)/dashboard/(legacy)/crm-v1/_components/recent-leads-table/schema.ts` | example-screen | 13 |
| `src/app/(main)/dashboard/(legacy)/crm-v1/_components/recent-leads-table/table.tsx` | react-dependent, example-screen | 234 |
| `src/app/(main)/dashboard/(legacy)/crm-v1/page.tsx` | react-dependent, example-screen | 17 |
| `src/app/(main)/dashboard/(legacy)/default-v1/_components/chart-area-interactive.tsx` | react-dependent, example-screen | 252 |
| `src/app/(main)/dashboard/(legacy)/default-v1/_components/data.json` | example-screen | 615 |
| `src/app/(main)/dashboard/(legacy)/default-v1/_components/proposal-sections-table/columns.tsx` | react-dependent, example-screen | 470 |
| `src/app/(main)/dashboard/(legacy)/default-v1/_components/proposal-sections-table/schema.ts` | example-screen | 14 |
| `src/app/(main)/dashboard/(legacy)/default-v1/_components/proposal-sections-table/table.tsx` | react-dependent, example-screen | 307 |
| `src/app/(main)/dashboard/(legacy)/default-v1/_components/section-cards.tsx` | react-dependent, example-screen | 84 |
| `src/app/(main)/dashboard/(legacy)/default-v1/page.tsx` | react-dependent, example-screen | 15 |
| `src/app/(main)/dashboard/(legacy)/finance-v1/_components/card-overview.tsx` | react-dependent, example-screen | 153 |
| `src/app/(main)/dashboard/(legacy)/finance-v1/_components/cash-flow-overview.tsx` | react-dependent, example-screen | 116 |
| `src/app/(main)/dashboard/(legacy)/finance-v1/_components/income-reliability.tsx` | react-dependent, example-screen | 44 |
| `src/app/(main)/dashboard/(legacy)/finance-v1/_components/kpis/monthly-cash-flow.tsx` | react-dependent, example-screen | 37 |
| `src/app/(main)/dashboard/(legacy)/finance-v1/_components/kpis/net-worth.tsx` | react-dependent, example-screen | 38 |
| `src/app/(main)/dashboard/(legacy)/finance-v1/_components/kpis/primary-account.tsx` | react-dependent, example-screen | 41 |
| `src/app/(main)/dashboard/(legacy)/finance-v1/_components/kpis/savings-rate.tsx` | react-dependent, example-screen | 37 |
| `src/app/(main)/dashboard/(legacy)/finance-v1/_components/spending-breakdown.tsx` | react-dependent, example-screen | 101 |
| `src/app/(main)/dashboard/(legacy)/finance-v1/page.tsx` | react-dependent, example-screen | 56 |
| `src/app/(main)/dashboard/[...not-found]/page.tsx` | react-dependent, example-screen | 11 |
| `src/app/(main)/dashboard/_components/header/account-switcher.tsx` | react-dependent | 94 |
| `src/app/(main)/dashboard/_components/header/github-repositories-menu.tsx` | app-framework-dependent, react-dependent | 59 |
| `src/app/(main)/dashboard/_components/header/layout-controls.tsx` | react-dependent | 255 |
| `src/app/(main)/dashboard/_components/header/search-dialog.tsx` | app-framework-dependent, react-dependent | 158 |
| `src/app/(main)/dashboard/_components/header/theme-switcher.tsx` | react-dependent | 39 |
| `src/app/(main)/dashboard/_components/sidebar/app-sidebar.tsx` | app-framework-dependent, react-dependent | 60 |
| `src/app/(main)/dashboard/_components/sidebar/nav-main.tsx` | app-framework-dependent, react-dependent | 331 |
| `src/app/(main)/dashboard/_components/sidebar/nav-user.tsx` | react-dependent | 92 |
| `src/app/(main)/dashboard/_components/sidebar/support-card.tsx` | app-framework-dependent, react-dependent | 39 |
| `src/app/(main)/dashboard/academy/_components/assignment-status.tsx` | react-dependent, example-screen | 115 |
| `src/app/(main)/dashboard/academy/_components/class-schedule.tsx` | react-dependent, example-screen | 134 |
| `src/app/(main)/dashboard/academy/_components/kpi-cards.tsx` | react-dependent, example-screen | 79 |
| `src/app/(main)/dashboard/academy/_components/performance-highlights.tsx` | react-dependent, example-screen | 202 |
| `src/app/(main)/dashboard/academy/_components/upcoming-events.tsx` | react-dependent, example-screen | 80 |
| `src/app/(main)/dashboard/academy/page.tsx` | react-dependent, example-screen | 60 |
| `src/app/(main)/dashboard/analytics/_components/analytics-kpi-strip.tsx` | react-dependent, example-screen | 143 |
| `src/app/(main)/dashboard/analytics/_components/analytics-toolbar.tsx` | react-dependent, example-screen | 64 |
| `src/app/(main)/dashboard/analytics/_components/realtime-visitors.tsx` | react-dependent, example-screen | 149 |
| `src/app/(main)/dashboard/analytics/_components/top-pages.tsx` | react-dependent, example-screen | 49 |
| `src/app/(main)/dashboard/analytics/_components/top-traffic-sources.tsx` | react-dependent, example-screen | 129 |
| `src/app/(main)/dashboard/analytics/_components/traffic-quality.tsx` | react-dependent, example-screen | 180 |
| `src/app/(main)/dashboard/analytics/page.tsx` | react-dependent, example-screen | 85 |
| `src/app/(main)/dashboard/calendar/_components/calendar.tsx` | react-dependent, example-screen | 146 |
| `src/app/(main)/dashboard/calendar/_components/events-data.ts` | example-screen | 23 |
| `src/app/(main)/dashboard/calendar/page.tsx` | react-dependent, example-screen | 6 |
| `src/app/(main)/dashboard/chat/page.tsx` | app-framework-dependent, react-dependent, example-screen | 33 |
| `src/app/(main)/dashboard/coming-soon/page.tsx` | react-dependent, example-screen | 9 |
| `src/app/(main)/dashboard/crm/_components/kpi-cards.tsx` | react-dependent, example-screen | 121 |
| `src/app/(main)/dashboard/crm/_components/opportunities-section.tsx` | react-dependent, example-screen | 254 |
| `src/app/(main)/dashboard/crm/_components/opportunities-table/columns.tsx` | react-dependent, example-screen | 131 |
| `src/app/(main)/dashboard/crm/_components/opportunities-table/data.json` | example-screen | 1059 |
| `src/app/(main)/dashboard/crm/_components/opportunities-table/schema.ts` | example-screen | 15 |
| `src/app/(main)/dashboard/crm/_components/pipeline-activity.tsx` | react-dependent, example-screen | 160 |
| `src/app/(main)/dashboard/crm/_components/task-reminders.tsx` | react-dependent, example-screen | 104 |
| `src/app/(main)/dashboard/crm/page.tsx` | react-dependent, example-screen | 16 |
| `src/app/(main)/dashboard/crypto/_components/account-activity.tsx` | react-dependent, example-screen | 224 |
| `src/app/(main)/dashboard/crypto/_components/activity-columns.tsx` | react-dependent, example-screen | 108 |
| `src/app/(main)/dashboard/crypto/_components/exchange-allocation.tsx` | react-dependent, example-screen | 96 |
| `src/app/(main)/dashboard/crypto/_components/exchange-card.tsx` | react-dependent, example-screen | 216 |
| `src/app/(main)/dashboard/crypto/_components/monthly-pnl.tsx` | react-dependent, example-screen | 78 |
| `src/app/(main)/dashboard/crypto/_components/portfolio-holdings.tsx` | react-dependent, example-screen | 78 |
| `src/app/(main)/dashboard/crypto/_components/price-chart.tsx` | react-dependent, example-screen | 289 |
| `src/app/(main)/dashboard/crypto/_data/data.ts` | example-screen | 584 |
| `src/app/(main)/dashboard/crypto/page.tsx` | react-dependent, example-screen | 66 |
| `src/app/(main)/dashboard/default/_components/data.json` | example-screen | 543 |
| `src/app/(main)/dashboard/default/_components/metric-cards.tsx` | react-dependent, example-screen | 95 |
| `src/app/(main)/dashboard/default/_components/performance-overview.tsx` | react-dependent, example-screen | 354 |
| `src/app/(main)/dashboard/default/_components/recent-customers-table/columns.tsx` | react-dependent, example-screen | 141 |
| `src/app/(main)/dashboard/default/_components/recent-customers-table/schema.ts` | example-screen | 14 |
| `src/app/(main)/dashboard/default/_components/recent-customers-table/table.tsx` | react-dependent, example-screen | 350 |
| `src/app/(main)/dashboard/default/_components/subscriber-overview.tsx` | react-dependent, example-screen | 34 |
| `src/app/(main)/dashboard/default/page.tsx` | react-dependent, example-screen | 14 |
| `src/app/(main)/dashboard/ecommerce/_components/customer-reviews.tsx` | react-dependent, example-screen | 72 |
| `src/app/(main)/dashboard/ecommerce/_components/inventory.tsx` | react-dependent, example-screen | 143 |
| `src/app/(main)/dashboard/ecommerce/_components/kpi-strip.tsx` | react-dependent, example-screen | 306 |
| `src/app/(main)/dashboard/ecommerce/_components/recent-orders-table/columns.tsx` | react-dependent, example-screen | 204 |
| `src/app/(main)/dashboard/ecommerce/_components/recent-orders-table/data.json` | example-screen | 309 |
| `src/app/(main)/dashboard/ecommerce/_components/recent-orders-table/formatters.ts` | react-dependent, example-screen | 32 |
| `src/app/(main)/dashboard/ecommerce/_components/recent-orders-table/schema.ts` | example-screen | 14 |
| `src/app/(main)/dashboard/ecommerce/_components/recent-orders.tsx` | react-dependent, example-screen | 223 |
| `src/app/(main)/dashboard/ecommerce/_components/store-traffic.tsx` | react-dependent, example-screen | 218 |
| `src/app/(main)/dashboard/ecommerce/_components/top-products.tsx` | react-dependent, example-screen | 106 |
| `src/app/(main)/dashboard/ecommerce/_components/traffic-sources.tsx` | react-dependent, example-screen | 225 |
| `src/app/(main)/dashboard/ecommerce/page.tsx` | react-dependent, example-screen | 89 |
| `src/app/(main)/dashboard/file-manager/_components/data.ts` | example-screen | 174 |
| `src/app/(main)/dashboard/file-manager/_components/file-actions.tsx` | react-dependent, example-screen | 52 |
| `src/app/(main)/dashboard/file-manager/_components/file-grid-view.tsx` | react-dependent, example-screen | 61 |
| `src/app/(main)/dashboard/file-manager/_components/file-list-view.tsx` | react-dependent, example-screen | 82 |
| `src/app/(main)/dashboard/file-manager/_components/file-manager-toolbar.tsx` | react-dependent, example-screen | 85 |
| `src/app/(main)/dashboard/file-manager/_components/folders-section.tsx` | react-dependent, example-screen | 80 |
| `src/app/(main)/dashboard/file-manager/page.tsx` | app-framework-dependent, react-dependent, example-screen | 69 |
| `src/app/(main)/dashboard/finance/_components/balance-distribution-card.tsx` | react-dependent, example-screen | 183 |
| `src/app/(main)/dashboard/finance/_components/finance-notification.tsx` | react-dependent, example-screen | 24 |
| `src/app/(main)/dashboard/finance/_components/income-breakdown.tsx` | react-dependent, example-screen | 57 |
| `src/app/(main)/dashboard/finance/_components/overview-kpis.tsx` | react-dependent, example-screen | 65 |
| `src/app/(main)/dashboard/finance/_components/quick-actions.tsx` | react-dependent, example-screen | 95 |
| `src/app/(main)/dashboard/finance/_components/transactions-overview-card.tsx` | react-dependent, example-screen | 150 |
| `src/app/(main)/dashboard/finance/_components/upcoming-transactions.tsx` | react-dependent, example-screen | 79 |
| `src/app/(main)/dashboard/finance/_components/wallet.tsx` | react-dependent, example-screen | 116 |
| `src/app/(main)/dashboard/finance/page.tsx` | react-dependent, example-screen | 99 |
| `src/app/(main)/dashboard/hr/_components/attendance-overview.tsx` | react-dependent, example-screen | 126 |
| `src/app/(main)/dashboard/hr/_components/employee-tenure.tsx` | react-dependent, example-screen | 54 |
| `src/app/(main)/dashboard/hr/_components/gender-distribution.tsx` | react-dependent, example-screen | 78 |
| `src/app/(main)/dashboard/hr/_components/hiring-pipeline.tsx` | react-dependent, example-screen | 75 |
| `src/app/(main)/dashboard/hr/_components/kpi-cards.tsx` | react-dependent, example-screen | 30 |
| `src/app/(main)/dashboard/hr/_components/overtime-overview.tsx` | react-dependent, example-screen | 152 |
| `src/app/(main)/dashboard/hr/_data/data.ts` | example-screen | 113 |
| `src/app/(main)/dashboard/hr/page.tsx` | react-dependent, example-screen | 72 |
| `src/app/(main)/dashboard/infrastructure/_components/infrastructure-data.ts` | example-screen | 115 |
| `src/app/(main)/dashboard/infrastructure/_components/infrastructure-header.tsx` | react-dependent, example-screen | 94 |
| `src/app/(main)/dashboard/infrastructure/_components/project-environments.tsx` | react-dependent, example-screen | 295 |
| `src/app/(main)/dashboard/infrastructure/page.tsx` | react-dependent, example-screen | 21 |
| `src/app/(main)/dashboard/invoice/_components/client-selector.tsx` | react-dependent, example-screen | 77 |
| `src/app/(main)/dashboard/invoice/_components/data.ts` | example-screen | 182 |
| `src/app/(main)/dashboard/invoice/_components/invoice-adjustments.tsx` | react-dependent, example-screen | 80 |
| `src/app/(main)/dashboard/invoice/_components/invoice-details.tsx` | react-dependent, example-screen | 114 |
| `src/app/(main)/dashboard/invoice/_components/invoice-form.tsx` | react-dependent, example-screen | 36 |
| `src/app/(main)/dashboard/invoice/_components/invoice-items.tsx` | react-dependent, example-screen | 159 |
| `src/app/(main)/dashboard/invoice/_components/invoice-paper.tsx` | react-dependent, example-screen | 141 |
| `src/app/(main)/dashboard/invoice/_components/invoice-preview.tsx` | react-dependent, example-screen | 78 |
| `src/app/(main)/dashboard/invoice/_components/invoice.tsx` | react-dependent, example-screen | 24 |
| `src/app/(main)/dashboard/invoice/_components/print-invoice.tsx` | react-dependent, example-screen | 26 |
| `src/app/(main)/dashboard/invoice/_components/use-visible-center-position.ts` | react-dependent, example-screen | 70 |
| `src/app/(main)/dashboard/invoice/page.tsx` | react-dependent, example-screen | 34 |
| `src/app/(main)/dashboard/kanban/_components/data.ts` | example-screen | 308 |
| `src/app/(main)/dashboard/kanban/_components/kanban-column.tsx` | react-dependent, example-screen | 85 |
| `src/app/(main)/dashboard/kanban/_components/kanban-list-dnd.tsx` | react-dependent, example-screen | 90 |
| `src/app/(main)/dashboard/kanban/_components/kanban-list.tsx` | react-dependent, example-screen | 137 |
| `src/app/(main)/dashboard/kanban/_components/kanban-table-columns.tsx` | react-dependent, example-screen | 156 |
| `src/app/(main)/dashboard/kanban/_components/kanban-table-dnd.tsx` | react-dependent, example-screen | 93 |
| `src/app/(main)/dashboard/kanban/_components/kanban-table.tsx` | react-dependent, example-screen | 188 |
| `src/app/(main)/dashboard/kanban/_components/kanban.tsx` | app-framework-dependent, react-dependent, example-screen | 236 |
| `src/app/(main)/dashboard/kanban/_components/sortable-task-card.tsx` | react-dependent, example-screen | 25 |
| `src/app/(main)/dashboard/kanban/_components/task-card.tsx` | react-dependent, example-screen | 146 |
| `src/app/(main)/dashboard/kanban/_components/task-priority.ts` | example-screen | 25 |
| `src/app/(main)/dashboard/kanban/_components/task-status.ts` | example-screen | 12 |
| `src/app/(main)/dashboard/kanban/_components/types.ts` | example-screen | 46 |
| `src/app/(main)/dashboard/kanban/_components/utils.ts` | example-screen | 20 |
| `src/app/(main)/dashboard/kanban/page.tsx` | react-dependent, example-screen | 15 |
| `src/app/(main)/dashboard/layout.tsx` | app-framework-dependent, react-dependent, PORTABILITY-VIOLATION imports server | 79 |
| `src/app/(main)/dashboard/logistics/_components/logistics.tsx` | react-dependent, example-screen | 57 |
| `src/app/(main)/dashboard/logistics/_components/shipment-data.ts` | example-screen | 982 |
| `src/app/(main)/dashboard/logistics/_components/shipment-details.tsx` | react-dependent, example-screen | 274 |
| `src/app/(main)/dashboard/logistics/_components/shipment-list.tsx` | react-dependent, example-screen | 186 |
| `src/app/(main)/dashboard/logistics/_components/shipment-route-map.tsx` | react-dependent, example-screen | 223 |
| `src/app/(main)/dashboard/logistics/page.tsx` | react-dependent, example-screen | 9 |
| `src/app/(main)/dashboard/mail/page.tsx` | app-framework-dependent, react-dependent, example-screen | 33 |
| `src/app/(main)/dashboard/page.tsx` | react-dependent | 4 |
| `src/app/(main)/dashboard/patient-monitoring/_components/chart-grid.ts` | example-screen | 16 |
| `src/app/(main)/dashboard/patient-monitoring/_components/data.ts` | example-screen | 311 |
| `src/app/(main)/dashboard/patient-monitoring/_components/patient-card.tsx` | react-dependent, example-screen | 73 |
| `src/app/(main)/dashboard/patient-monitoring/_components/patient-detail.tsx` | react-dependent, example-screen | 124 |
| `src/app/(main)/dashboard/patient-monitoring/_components/patient-monitoring.tsx` | react-dependent, example-screen | 146 |
| `src/app/(main)/dashboard/patient-monitoring/_components/patient-trends.tsx` | react-dependent, example-screen | 144 |
| `src/app/(main)/dashboard/patient-monitoring/_components/realtime-utils.ts` | example-screen | 33 |
| `src/app/(main)/dashboard/patient-monitoring/_components/use-patient-vital-series.ts` | react-dependent, example-screen | 202 |
| `src/app/(main)/dashboard/patient-monitoring/_components/use-realtime-tick.ts` | react-dependent, example-screen | 24 |
| `src/app/(main)/dashboard/patient-monitoring/_components/vital-waveform.tsx` | react-dependent, example-screen | 73 |
| `src/app/(main)/dashboard/patient-monitoring/_components/waveform-data.ts` | example-screen | 66 |
| `src/app/(main)/dashboard/patient-monitoring/page.tsx` | react-dependent, example-screen | 72 |
| `src/app/(main)/dashboard/productivity/_components/calendar-panel.tsx` | react-dependent, example-screen | 33 |
| `src/app/(main)/dashboard/productivity/_components/focus-card.tsx` | react-dependent, example-screen | 28 |
| `src/app/(main)/dashboard/productivity/_components/projects-section.tsx` | react-dependent, example-screen | 104 |
| `src/app/(main)/dashboard/productivity/_components/quick-actions.tsx` | react-dependent, example-screen | 28 |
| `src/app/(main)/dashboard/productivity/_components/quote-card.tsx` | react-dependent, example-screen | 18 |
| `src/app/(main)/dashboard/productivity/_components/recent-notes-card.tsx` | react-dependent, example-screen | 47 |
| `src/app/(main)/dashboard/productivity/_components/summary-cards.tsx` | react-dependent, example-screen | 40 |
| `src/app/(main)/dashboard/productivity/_components/tasks-section.tsx` | react-dependent, example-screen | 96 |
| `src/app/(main)/dashboard/productivity/_components/weekly-summary-card.tsx` | react-dependent, example-screen | 26 |
| `src/app/(main)/dashboard/productivity/page.tsx` | react-dependent, example-screen | 39 |
| `src/app/(main)/dashboard/products/_components/add-product-drawer.tsx` | react-dependent, example-screen | 269 |
| `src/app/(main)/dashboard/products/_components/product-form.tsx` | react-dependent, example-screen | 167 |
| `src/app/(main)/dashboard/products/_components/product-images-field.tsx` | app-framework-dependent, react-dependent, example-screen | 144 |
| `src/app/(main)/dashboard/products/_components/products-columns.tsx` | react-dependent, example-screen | 181 |
| `src/app/(main)/dashboard/products/_components/products-table.tsx` | react-dependent, example-screen | 201 |
| `src/app/(main)/dashboard/products/_components/products.tsx` | react-dependent, example-screen | 151 |
| `src/app/(main)/dashboard/products/_data/data.ts` | example-screen | 262 |
| `src/app/(main)/dashboard/products/page.tsx` | react-dependent, example-screen | 30 |
| `src/app/(main)/dashboard/profile/_components/profile-data.ts` | example-screen | 138 |
| `src/app/(main)/dashboard/profile/_components/profile-documents.tsx` | react-dependent, example-screen | 63 |
| `src/app/(main)/dashboard/profile/_components/profile-employment-details.tsx` | react-dependent, example-screen | 124 |
| `src/app/(main)/dashboard/profile/_components/profile-header.tsx` | react-dependent, example-screen | 111 |
| `src/app/(main)/dashboard/profile/_components/profile-overview.tsx` | react-dependent, example-screen | 95 |
| `src/app/(main)/dashboard/profile/_components/profile-personal-details.tsx` | react-dependent, example-screen | 91 |
| `src/app/(main)/dashboard/profile/_components/profile-status-sidebar.tsx` | react-dependent, example-screen | 49 |
| `src/app/(main)/dashboard/profile/_components/profile-time-off-details.tsx` | react-dependent, example-screen | 80 |
| `src/app/(main)/dashboard/profile/page.tsx` | react-dependent, example-screen | 110 |
| `src/app/(main)/dashboard/roles/_components/roles-table/columns.tsx` | react-dependent, example-screen | 142 |
| `src/app/(main)/dashboard/roles/_components/roles-table/data.ts` | example-screen | 134 |
| `src/app/(main)/dashboard/roles/_components/roles-table/table.tsx` | react-dependent, example-screen | 209 |
| `src/app/(main)/dashboard/roles/_components/roles.tsx` | react-dependent, example-screen | 215 |
| `src/app/(main)/dashboard/roles/page.tsx` | react-dependent, example-screen | 7 |
| `src/app/(main)/dashboard/tasks/_components/columns.tsx` | react-dependent, example-screen | 219 |
| `src/app/(main)/dashboard/tasks/_components/data.ts` | example-screen | 779 |
| `src/app/(main)/dashboard/tasks/_components/task-priority-filter.tsx` | react-dependent, example-screen | 98 |
| `src/app/(main)/dashboard/tasks/_components/task-status-filter.tsx` | react-dependent, example-screen | 98 |
| `src/app/(main)/dashboard/tasks/_components/tasks-toolbar.tsx` | react-dependent, example-screen | 97 |
| `src/app/(main)/dashboard/tasks/_components/tasks.tsx` | react-dependent, example-screen | 243 |
| `src/app/(main)/dashboard/tasks/page.tsx` | react-dependent, example-screen | 15 |
| `src/app/(main)/dashboard/users/_components/data.tsx` | react-dependent, example-screen | 319 |
| `src/app/(main)/dashboard/users/_components/users-columns.tsx` | react-dependent, example-screen | 240 |
| `src/app/(main)/dashboard/users/_components/users-table.tsx` | react-dependent, example-screen | 169 |
| `src/app/(main)/dashboard/users/_components/users.tsx` | react-dependent, example-screen | 201 |
| `src/app/(main)/dashboard/users/page.tsx` | react-dependent, example-screen | 7 |
| `src/app/(main)/mail/_components/data.tsx` | react-dependent | 482 |
| `src/app/(main)/mail/_components/mail-inbox.tsx` | react-dependent | 76 |
| `src/app/(main)/mail/_components/mail-layout-config.ts` | framework-independent | 7 |
| `src/app/(main)/mail/_components/mail-list.tsx` | react-dependent | 114 |
| `src/app/(main)/mail/_components/mail-sidebar.tsx` | react-dependent | 235 |
| `src/app/(main)/mail/_components/mail-view.tsx` | react-dependent | 259 |
| `src/app/(main)/mail/_components/mail.tsx` | react-dependent | 89 |
| `src/app/(main)/mail/_components/use-mail.ts` | framework-independent | 27 |
| `src/app/(main)/mail/layout.tsx` | react-dependent | 17 |
| `src/app/(main)/mail/page.tsx` | react-dependent, PORTABILITY-VIOLATION imports server | 16 |
| `src/app/(main)/unauthorized/page.tsx` | app-framework-dependent, react-dependent | 28 |
| `src/app/apple-icon.tsx` | react-dependent | 10 |
| `src/app/globals.css` | framework-independent | 289 |
| `src/app/icon.tsx` | react-dependent | 18 |
| `src/app/layout.tsx` | react-dependent | 50 |
| `src/app/not-found.tsx` | app-framework-dependent, react-dependent | 18 |
| `src/components/app-logo.tsx` | react-dependent | 22 |
| `src/components/calendar/event-calendar-views.tsx` | react-dependent | 498 |
| `src/components/date-range-picker.tsx` | react-dependent | 63 |
| `src/components/simple-icon.tsx` | react-dependent | 30 |
| `src/components/ui/accordion.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 72 |
| `src/components/ui/alert-dialog.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 188 |
| `src/components/ui/alert.tsx` | react-dependent, shadcn-wrapper | 76 |
| `src/components/ui/aspect-ratio.tsx` | react-dependent, shadcn-wrapper | 23 |
| `src/components/ui/attachment.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 208 |
| `src/components/ui/avatar.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 109 |
| `src/components/ui/badge.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 52 |
| `src/components/ui/breadcrumb.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 125 |
| `src/components/ui/bubble.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 128 |
| `src/components/ui/button-group.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 88 |
| `src/components/ui/button.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 58 |
| `src/components/ui/calendar.tsx` | react-dependent, shadcn-wrapper | 222 |
| `src/components/ui/card.tsx` | react-dependent, shadcn-wrapper | 103 |
| `src/components/ui/carousel.tsx` | react-dependent, shadcn-wrapper | 243 |
| `src/components/ui/chart.tsx` | react-dependent, shadcn-wrapper | 373 |
| `src/components/ui/checkbox.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 29 |
| `src/components/ui/code-block.tsx` | react-dependent, shadcn-wrapper | 250 |
| `src/components/ui/collapsible.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 22 |
| `src/components/ui/combobox.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 298 |
| `src/components/ui/command.tsx` | react-dependent, shadcn-wrapper | 197 |
| `src/components/ui/context-menu.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 271 |
| `src/components/ui/dialog.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 161 |
| `src/components/ui/direction.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 7 |
| `src/components/ui/drawer.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 228 |
| `src/components/ui/dropdown-menu.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 268 |
| `src/components/ui/empty.tsx` | react-dependent, shadcn-wrapper | 104 |
| `src/components/ui/field.tsx` | react-dependent, shadcn-wrapper | 239 |
| `src/components/ui/hover-card.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 51 |
| `src/components/ui/input-group.tsx` | react-dependent, shadcn-wrapper | 159 |
| `src/components/ui/input-otp.tsx` | react-dependent, shadcn-wrapper | 87 |
| `src/components/ui/input.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 20 |
| `src/components/ui/item.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 202 |
| `src/components/ui/kbd.tsx` | react-dependent, shadcn-wrapper | 27 |
| `src/components/ui/label.tsx` | react-dependent, shadcn-wrapper | 20 |
| `src/components/ui/marker.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 71 |
| `src/components/ui/menubar.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 281 |
| `src/components/ui/message-scroller.tsx` | react-dependent, shadcn-wrapper | 132 |
| `src/components/ui/message.tsx` | react-dependent, shadcn-wrapper | 92 |
| `src/components/ui/native-select.tsx` | react-dependent, shadcn-wrapper | 61 |
| `src/components/ui/navigation-menu.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 168 |
| `src/components/ui/pagination.tsx` | react-dependent, shadcn-wrapper | 131 |
| `src/components/ui/popover.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 90 |
| `src/components/ui/progress.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 83 |
| `src/components/ui/questionnaire.tsx` | react-dependent, shadcn-wrapper | 325 |
| `src/components/ui/radio-group.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 38 |
| `src/components/ui/resizable.tsx` | react-dependent, shadcn-wrapper | 50 |
| `src/components/ui/scroll-area.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 55 |
| `src/components/ui/select.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 201 |
| `src/components/ui/separator.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 25 |
| `src/components/ui/sheet.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 139 |
| `src/components/ui/sidebar.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 724 |
| `src/components/ui/skeleton.tsx` | react-dependent, shadcn-wrapper | 14 |
| `src/components/ui/slider.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 52 |
| `src/components/ui/spinner.tsx` | react-dependent, shadcn-wrapper | 11 |
| `src/components/ui/switch.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 32 |
| `src/components/ui/table.tsx` | react-dependent, shadcn-wrapper | 116 |
| `src/components/ui/tabs.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 82 |
| `src/components/ui/textarea.tsx` | react-dependent, shadcn-wrapper | 18 |
| `src/components/ui/toast.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 235 |
| `src/components/ui/toggle-group.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 90 |
| `src/components/ui/toggle.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 45 |
| `src/components/ui/tooltip.tsx` | primitive-dependent, react-dependent, shadcn-wrapper | 66 |
| `src/components/ui/trace.tsx` | react-dependent, shadcn-wrapper | 163 |
| `src/config/app-config.ts` | framework-independent | 15 |
| `src/data/users.ts` | framework-independent | 21 |
| `src/hooks/use-highlighted-code.ts` | react-dependent | 75 |
| `src/hooks/use-lg.ts` | react-dependent | 20 |
| `src/hooks/use-mobile.ts` | react-dependent | 20 |
| `src/lib/app-icon.tsx` | app-framework-dependent, react-dependent | 25 |
| `src/lib/cookie.client.ts` | framework-independent | 25 |
| `src/lib/data-table-features.ts` | framework-independent | 57 |
| `src/lib/fonts/registry.ts` | app-framework-dependent, font:next/font adapter-required | 202 |
| `src/lib/highlighter.tsx` | react-dependent | 116 |
| `src/lib/local-storage.client.ts` | framework-independent | 20 |
| `src/lib/preferences/layout.ts` | framework-independent | 33 |
| `src/lib/preferences/preference-runtime.ts` | framework-independent | 18 |
| `src/lib/preferences/preferences-config.ts` | framework-independent | 135 |
| `src/lib/preferences/preferences-storage.ts` | PORTABILITY-VIOLATION imports server | 36 |
| `src/lib/preferences/theme-utils.ts` | framework-independent | 39 |
| `src/lib/preferences/theme.ts` | framework-independent | 53 |
| `src/lib/utils.ts` | framework-independent | 36 |
| `src/navigation/sidebar/sidebar-items.ts` | framework-independent | 265 |
| `src/proxy.disabled.ts` | app-framework-dependent | 26 |
| `src/scripts/generate-theme-presets.ts` | framework-independent | 132 |
| `src/scripts/theme-boot.tsx` | react-dependent | 79 |
| `src/server/server-actions.ts` | backend/server, app-framework-dependent | 41 |
| `src/stores/preferences/preferences-provider.tsx` | react-dependent | 92 |
| `src/stores/preferences/preferences-store.ts` | framework-independent | 64 |
| `src/styles/flag-icons/flags.css` | framework-independent | 1069 |
| `src/styles/presets/brutalist.css` | framework-independent | 90 |
| `src/styles/presets/soft-pop.css` | framework-independent | 90 |
| `src/styles/presets/tangerine.css` | framework-independent | 90 |

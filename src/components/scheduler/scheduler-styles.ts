import { css } from 'lit';

export const schedulerStyles = css`
  :host {
    display: block;
    height: 640px;
    min-height: 0;
    --line: var(--jv-border-width, 1px) solid var(--jv-border-color, #e2e8f0);
    --text: 0.8125rem;
    --lane: 23px;
    --gutter: 3.75rem;
  }

  :host([size='sm']) {
    height: 440px;
    --text: 0.75rem;
    --lane: 20px;
    --gutter: 3.25rem;
  }

  :host([size='lg']) {
    height: 820px;
    --text: 0.875rem;
    --lane: 28px;
    --gutter: 4.25rem;
  }

  .frame {
    height: 100%;
    display: flex;
    flex-direction: column;
    container-type: inline-size;
    background: var(--jv-surface, #ffffff);
    border: var(--line);
    border-radius: var(--jv-radius-lg, 12px);
    overflow: hidden;
  }

  button {
    appearance: none;
    margin: 0;
    padding: 0;
    font: inherit;
    color: inherit;
    text-align: start;
    background: none;
    border: none;
    cursor: pointer;
  }

  button:focus-visible {
    outline: 2px solid var(--jv-primary, #4338ca);
    outline-offset: -2px;
  }

  /* ---------- Cabecera ---------- */

  .toolbar {
    flex: none;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 0.75rem;
    padding: 0.75rem 1rem;
    border-bottom: var(--line);
  }

  :host([size='sm']) .toolbar {
    padding: 0.5rem 0.625rem;
  }

  .nav,
  .actions {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .actions {
    gap: 0.5rem;
    margin-left: auto;
  }

  .view {
    width: 11rem;
  }

  .today {
    margin-right: 0.25rem;
  }

  .arrow {
    width: 32px;
    height: 32px;
    display: grid;
    place-items: center;
    color: var(--jv-ink-muted, #475569);
    border-radius: var(--jv-radius-sm, 6px);
  }

  .arrow:hover {
    color: var(--jv-ink, #0f172a);
    background: var(--jv-surface-alt, #f1f5f9);
  }

  .title {
    margin: 0;
    font-size: 1.0625rem;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  .title::first-letter,
  .day-name::first-letter,
  .weekdays span::first-letter {
    text-transform: uppercase;
  }

  :host([size='sm']) .title {
    font-size: 0.9375rem;
  }

  @container (max-width: 640px) {
    .title {
      order: -1;
      flex: 1 0 100%;
    }
    .view {
      width: 7.75rem;
    }
    .new-label {
      display: none;
    }
  }

  /* Leyenda: cada tipo se enciende y se apaga. */
  .legend {
    flex: none;
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
    padding: 0.5rem 1rem;
    border-bottom: var(--line);
  }

  .type {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.1875rem 0.625rem;
    font-size: 0.75rem;
    font-weight: 600;
    background: var(--event-soft);
    border: 1px solid color-mix(in srgb, var(--event) 25%, transparent);
    border-radius: var(--jv-radius-pill, 9999px);
  }

  .type jv-icon,
  .type-icon {
    color: var(--event);
  }

  .type.off {
    color: var(--jv-ink-muted, #475569);
    text-decoration: line-through;
    background: none;
    border-color: var(--jv-border-color, #e2e8f0);
  }

  .type.off .dot,
  .type.off jv-icon {
    opacity: 0.4;
  }

  .type-icon {
    flex: none;
    margin-right: 0.25rem;
    vertical-align: -0.125em;
  }

  .bar .type-icon {
    margin-right: 0;
  }

  /* ---------- Eventos ---------- */

  .event {
    min-width: 0;
    color: var(--jv-ink, #0f172a);
    border-radius: var(--jv-radius-sm, 6px);
    transition: filter var(--jv-transition-fast, 140ms ease);
  }

  .event:hover {
    filter: brightness(0.97);
  }

  .name {
    font-weight: 600;
  }

  .time,
  .place {
    color: var(--jv-ink-muted, #475569);
    font-variant-numeric: tabular-nums;
  }

  .dragging {
    box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.12));
    z-index: 2;
  }

  .is-move,
  .is-move * {
    cursor: grabbing !important;
  }
  .is-resize,
  .is-resize * {
    cursor: ns-resize !important;
  }
  .is-resize :is(.month, .all-day, .timeline),
  .is-resize :is(.month, .all-day, .timeline) * {
    cursor: ew-resize !important;
  }

  /* Borde derecho de una barra: alarga el evento. */
  .edge {
    position: absolute;
    inset: 0 0 0 auto;
    width: 7px;
    cursor: ew-resize;
  }

  .is-move,
  .is-resize,
  .is-create {
    user-select: none;
  }

  .dot {
    flex: none;
    width: 7px;
    height: 7px;
    background: var(--event);
    border-radius: 50%;
  }

  .bar {
    position: relative;
    height: calc(var(--lane) - 3px);
    display: flex;
    align-items: center;
    gap: 0.3125rem;
    margin: 0 4px 3px;
    padding: 0 0.375rem;
    font-size: calc(var(--text) - 0.0625rem);
    line-height: 1;
    white-space: nowrap;
    overflow: hidden;
    z-index: 1;
  }

  .in {
    min-width: 0;
    max-width: 100%;
    display: flex;
    align-items: center;
    gap: inherit;
  }

  .bar .name {
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.4;
  }

  .bar:not(.solid) .name {
    font-weight: 500;
  }

  .bar:not(.solid):hover {
    background: var(--jv-surface-alt, #f1f5f9);
  }

  .bar.solid,
  .bar.dragging {
    background: linear-gradient(90deg, var(--event) 3px, transparent 3px), linear-gradient(var(--event-soft), var(--event-soft)),
      var(--jv-surface, #ffffff);
    padding-left: 0.5625rem;
  }

  /* Continúa en otra semana: sin esquinas por ese lado. */
  .bar.before {
    margin-left: 0;
    padding-left: 0.375rem;
    background-image: linear-gradient(var(--event-soft), var(--event-soft));
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  .bar.after {
    margin-right: 0;
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }

  /* ---------- Mes ---------- */

  .month {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }

  .weekdays {
    flex: none;
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    padding: 0.375rem 0;
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--jv-ink-muted, #475569);
    border-bottom: var(--line);
  }

  .weekdays span {
    padding: 0 0.625rem;
  }

  .week {
    position: relative;
    flex: 1 0 calc(2.25rem + var(--lane) * 2);
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    grid-template-rows: 2rem;
    grid-auto-rows: var(--lane);
    align-content: start;
    overflow: hidden;
  }

  .week + .week {
    border-top: var(--line);
  }

  .week .cell {
    position: absolute;
    inset: 0;
    border-left: var(--line);
  }

  .week .cell:first-child,
  .all-day .cell:first-child {
    border-left: none;
  }

  .week .cell.outside {
    background: var(--jv-surface-alt, #f1f5f9);
  }

  .outside .number {
    color: var(--jv-ink-subtle, #64748b);
  }

  :host([editable]) .cell:hover {
    background: var(--jv-surface-hover, #f8fafc);
  }

  .number {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin: 0.1875rem 0.25rem;
    font-size: var(--text);
    font-weight: 500;
    font-variant-numeric: tabular-nums;
  }

  .month:not(.compact) .number {
    width: fit-content;
  }

  .number span {
    min-width: 1.625rem;
    height: 1.625rem;
    display: grid;
    place-items: center;
    border-radius: var(--jv-radius-pill, 9999px);
  }

  .number:hover span {
    background: var(--jv-border-color, #e2e8f0);
  }

  .number[aria-current] span,
  [aria-current] .day-number {
    color: var(--jv-on-primary, #ffffff);
    background: var(--jv-primary, #4338ca);
  }

  .more {
    margin: 0 4px 3px;
    padding: 0 0.375rem;
    font-size: calc(var(--text) - 0.0625rem);
    font-weight: 600;
    color: var(--jv-ink-muted, #475569);
    border-radius: var(--jv-radius-sm, 6px);
    overflow: hidden;
    white-space: nowrap;
    z-index: 1;
  }

  .more:hover {
    color: var(--jv-ink, #0f172a);
    background: var(--jv-surface-alt, #f1f5f9);
  }

  .compact .weekdays span {
    padding: 0;
    text-align: center;
  }

  .compact .week {
    flex-basis: 2.75rem;
  }

  /* En pequeño, toda la casilla abre el día. */
  .compact .number {
    width: 100%;
    height: 100%;
    margin: 0;
    padding-top: 0.1875rem;
  }

  .dots {
    height: 7px;
    display: flex;
    gap: 2px;
    margin-top: 2px;
  }

  .dots .dot {
    width: 5px;
    height: 5px;
  }

  /* ---------- Semana y día ---------- */

  .scroll {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: auto;
    overscroll-behavior: contain;
  }

  .head,
  .hours-body {
    /* El ancho no depende del contenido: la cabecera y las horas tienen que coincidir. */
    width: max(100%, calc(var(--gutter) + var(--days) * 5.5rem));
    display: grid;
    grid-template-columns: var(--gutter) repeat(var(--days), minmax(0, 1fr));
  }

  .head {
    position: sticky;
    top: 0;
    z-index: 4;
    background: var(--jv-surface, #ffffff);
    border-bottom: var(--line);
  }

  .gutter {
    position: sticky;
    left: 0;
    z-index: 3;
    background: var(--jv-surface, #ffffff);
    border-right: var(--line);
  }

  .day-head {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.5rem 0.625rem;
    font-size: var(--text);
    color: var(--jv-ink-muted, #475569);
  }

  .day-head + .day-head {
    border-left: var(--line);
  }

  button.day-head:hover {
    background: var(--jv-surface-alt, #f1f5f9);
  }

  .day-number {
    min-width: 1.75rem;
    height: 1.75rem;
    display: grid;
    place-items: center;
    font-size: 1rem;
    font-weight: 600;
    color: var(--jv-ink, #0f172a);
    border-radius: var(--jv-radius-pill, 9999px);
    font-variant-numeric: tabular-nums;
  }

  .all-day-label {
    padding: 0.375rem 0.375rem 0 0;
    font-size: 0.6875rem;
    line-height: 1.2;
    text-align: end;
    color: var(--jv-ink-muted, #475569);
    border-top: var(--line);
  }

  .all-day {
    position: relative;
    grid-column: 2 / -1;
    max-height: calc(var(--lane) * 4 + 8px);
    min-height: max(2.25rem, calc(var(--lane) + 8px));
    display: grid;
    grid-template-columns: repeat(var(--days), minmax(0, 1fr));
    grid-auto-rows: var(--lane);
    align-content: start;
    padding: 4px 0;
    border-top: var(--line);
    overflow-y: auto;
  }

  .all-day .cell {
    position: absolute;
    inset: 0;
    border-left: var(--line);
  }

  .hours-body {
    height: calc(var(--hour) * var(--hours));
  }

  .hours span {
    height: var(--hour);
    display: block;
    padding-right: 0.375rem;
    white-space: nowrap;
    font-size: 0.6875rem;
    line-height: 1;
    text-align: end;
    font-variant-numeric: tabular-nums;
    color: var(--jv-ink-muted, #475569);
    transform: translateY(-0.35rem);
  }

  .column {
    position: relative;
    background-image: linear-gradient(var(--jv-border-color, #e2e8f0) 1px, transparent 1px);
    background-size: 100% var(--hour);
    background-position-y: -1px;
    overflow: hidden;
  }

  .column + .column {
    border-left: var(--line);
  }

  .column.is-today {
    background-color: color-mix(in srgb, var(--jv-primary-soft, #eef2ff) 35%, transparent);
  }

  .slot {
    container: slot / inline-size;
    position: absolute;
    padding: 1px 5px 1px 2px;
  }

  .slot:has(.dragging) {
    z-index: 2;
  }

  .block {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    gap: 1px;
    padding: 0.25rem 0.375rem 0.25rem 0.5625rem;
    font-size: var(--text);
    line-height: 1.3;
    background: linear-gradient(90deg, var(--event) 3px, transparent 3px), linear-gradient(var(--event-soft), var(--event-soft)),
      var(--jv-surface, #ffffff);
    background-origin: border-box;
    overflow-wrap: anywhere;
    border: 1px solid color-mix(in srgb, var(--event) 25%, transparent);
    border-left: none;
    overflow: hidden;
  }

  .block .time,
  .block .place {
    font-size: calc(var(--text) - 0.0625rem);
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }

  .medium .name,
  .short .name {
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }

  /* Varios a la vez: mejor el principio del título que una letra por línea. */
  @container slot (max-width: 6.5rem) {
    .block .name {
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
    }
  }

  @container slot (max-width: 9rem) {
    .short .time {
      display: none;
    }
  }

  .medium .place,
  .short .place {
    display: none;
  }

  .block.medium {
    padding-block: 0.125rem;
  }

  .block.short {
    flex-direction: row;
    align-items: center;
    gap: 0.375rem;
    padding-block: 0;
    font-size: 0.6875rem;
    line-height: 1.2;
  }

  .short .time {
    flex: 0 1 auto;
    font-size: inherit;
  }

  /* Si no caben los dos, antes el título que la hora. */
  .short .name {
    flex: none;
    max-width: 100%;
  }

  .block.before {
    border-start-start-radius: 0;
    border-start-end-radius: 0;
  }
  .block.after {
    border-end-start-radius: 0;
    border-end-end-radius: 0;
  }

  .handle {
    position: absolute;
    inset: auto 5px 0 2px;
    height: 7px;
    cursor: ns-resize;
  }

  @media (pointer: coarse) {
    .edge,
    .handle {
      display: none;
    }
  }

  .now {
    position: absolute;
    left: 0;
    right: 0;
    z-index: 2;
    height: 2px;
    margin-top: -1px;
    background: var(--jv-danger, #dc2626);
    pointer-events: none;
  }

  .now::before {
    content: '';
    position: absolute;
    left: 0;
    top: -3px;
    width: 8px;
    height: 8px;
    background: inherit;
    border-radius: 50%;
  }

  /* ---------- Cronograma ---------- */

  .timeline {
    --side: 13rem;
    --lane: 28px;
  }

  :host([size='sm']) .timeline {
    --side: 9rem;
    --lane: 23px;
  }

  :host([size='lg']) .timeline {
    --side: 15rem;
    --lane: 34px;
  }

  @container (max-width: 640px) {
    .timeline,
    :host([size]) .timeline {
      --side: 7.5rem;
    }
    .timeline .face {
      display: none;
    }
  }

  .tl-head,
  .tl-row {
    width: max(100%, calc(var(--side) + var(--days) * var(--cell)));
    display: grid;
    grid-template-columns: var(--side) repeat(var(--days), minmax(0, 1fr));
  }

  .tl-head {
    position: sticky;
    top: 0;
    z-index: 5;
    background: var(--jv-surface, #ffffff);
    border-bottom: var(--line);
  }

  .tl-row {
    border-bottom: var(--line);
  }

  .tl-side {
    position: sticky;
    left: 0;
    z-index: 4;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    font-size: var(--text);
    background: var(--jv-surface, #ffffff);
    border-right: var(--line);
  }

  .tl-head .tl-side {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--jv-ink-muted, #475569);
  }

  button.tl-side:hover {
    background: var(--jv-surface-alt, #f1f5f9);
  }

  .target .tl-side {
    box-shadow: inset 3px 0 0 var(--jv-primary, #4338ca);
  }

  .face {
    flex: none;
  }

  span.face {
    width: 28px;
    height: 28px;
    display: grid;
    place-items: center;
    color: var(--event);
    background: var(--event-soft);
    border-radius: var(--jv-radius-sm, 6px);
  }

  .who {
    min-width: 0;
    display: grid;
    line-height: 1.3;
  }

  .who .name,
  .who .place {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .who .place {
    font-size: 0.75rem;
  }

  .tl-group {
    width: max(100%, calc(var(--side) + var(--days) * var(--cell)));
    margin: 0;
    font-size: 0.6875rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--jv-ink-muted, #475569);
    background: var(--jv-surface-alt, #f1f5f9);
    border-bottom: var(--line);
  }

  .tl-group span {
    position: sticky;
    left: 0;
    display: inline-block;
    padding: 0.375rem 0.75rem;
  }

  .tl-cell {
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0.375rem 0;
    font-size: 0.75rem;
    color: var(--jv-ink-muted, #475569);
    border-left: var(--line);
  }

  .tl-side + .tl-cell {
    border-left: none;
  }

  button.tl-cell:hover {
    background: var(--jv-surface-alt, #f1f5f9);
  }

  .by-hours .tl-cell {
    align-items: flex-start;
    padding: 0.5rem 0.25rem;
    font-size: 0.6875rem;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .tl-cell .day-number {
    font-size: var(--text);
  }

  .lanes {
    position: relative;
    grid-column: 2 / -1;
    display: grid;
    grid-template-columns: repeat(var(--days), minmax(0, 1fr));
    grid-auto-rows: var(--lane);
    align-content: center;
    min-height: calc(var(--lane) + 12px);
    padding: 6px 0;
  }

  .lanes .cell {
    position: absolute;
    inset: 0;
    border-left: var(--line);
  }

  .lanes .cell:first-child {
    border-left: none;
  }

  .tl-cell.weekend,
  .lanes .cell.weekend {
    background: var(--jv-surface-alt, #f1f5f9);
  }

  .lanes .cell.is-today {
    background: color-mix(in srgb, var(--jv-primary-soft, #eef2ff) 60%, transparent);
  }

  .timeline .bar {
    margin: 0 3px 3px;
    /* clip y no hidden: así el texto puede seguir a la vista al desplazarse. */
    overflow: clip;
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--event) 22%, transparent);
  }

  .timeline .bar.dragging {
    box-shadow: var(--jv-shadow-lg, 0 14px 28px -4px rgba(15, 23, 42, 0.12));
  }

  .timeline .in {
    position: sticky;
    left: calc(var(--side) + 0.5rem);
  }

  /* En el día, si no caben los dos, antes el nombre que la hora. */
  .by-hours .in .time {
    flex: 0 100 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.4;
  }

  /* En la semana, el nombre y debajo la hora. */
  .by-week {
    --lane: 40px;
  }
  :host([size='sm']) .by-week {
    --lane: 35px;
  }
  :host([size='lg']) .by-week {
    --lane: 46px;
  }

  .by-week .in {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    row-gap: 1px;
  }
  .by-week .in .name {
    grid-row: 1;
    grid-column: 2;
    line-height: 1.25;
  }
  .by-week .bar {
    padding-right: 0.125rem;
  }
  .by-week .in .type-icon {
    grid-row: 1;
    grid-column: 1;
    margin-right: 0.25rem;
  }
  .by-week .in .time {
    grid-row: 2;
    grid-column: 1 / -1;
    font-size: 0.6875rem;
    line-height: 1.2;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .timeline .bar.before {
    margin-left: 0;
  }

  .timeline .bar.after {
    margin-right: 0;
  }

  .timeline .time {
    flex: none;
  }

  .tiny {
    justify-content: center;
    padding: 0 !important;
  }

  .track {
    position: relative;
    grid-column: 2 / -1;
    min-height: calc(var(--lane) * var(--lanes) + 12px);
    background-image: linear-gradient(90deg, var(--jv-border-color, #e2e8f0) 1px, transparent 1px);
    background-size: calc(100% / var(--days)) 100%;
    background-position-x: -1px;
    overflow: clip;
  }

  .piece {
    position: absolute;
    top: calc(6px + var(--lane) * var(--lane-at));
    z-index: 1;
  }

  .piece .bar {
    width: calc(100% - 2px);
    margin: 0 1px;
  }

  .track .now {
    inset: 0 auto 0 auto;
    width: 2px;
    height: auto;
    margin: 0 0 0 -1px;
  }

  .track .now::before {
    display: none;
  }

  /* ---------- Ficha de un recurso ---------- */

  .sheet {
    display: grid;
    gap: 1.25rem;
    font-size: 0.875rem;
  }

  .sheet p {
    margin: 0;
    white-space: pre-line;
  }

  .sheet h3 {
    margin: 0 0 0.5rem;
    font-size: 0.8125rem;
    font-weight: 600;
  }

  .sheet .place::first-letter {
    text-transform: uppercase;
  }

  /* ---------- Agenda ---------- */

  .agenda {
    padding: 0.25rem 1rem 1rem;
  }

  .agenda section {
    display: grid;
    grid-template-columns: 11rem minmax(0, 1fr);
    gap: 0.75rem;
    padding: 0.75rem 0;
  }

  .agenda section + section {
    border-top: var(--line);
  }

  .agenda h3 {
    display: flex;
    align-items: center;
    align-self: start;
    gap: 0.5rem;
    margin: 0;
    font-size: var(--text);
    font-weight: 500;
    color: var(--jv-ink-muted, #475569);
  }

  .agenda h3 .day-number {
    flex: none;
  }

  ul {
    display: grid;
    gap: 0.375rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .entry {
    width: 100%;
    display: flex;
    gap: 0.75rem;
    padding: 0.5rem 0.75rem 0.5rem 0.875rem;
    font-size: var(--text);
    line-height: 1.35;
    background: linear-gradient(90deg, var(--event) 3px, transparent 3px), var(--event-soft);
  }

  .entry .time {
    flex: 0 0 7.5rem;
  }

  .entry .text {
    min-width: 0;
    display: grid;
    overflow-wrap: anywhere;
  }

  :host([size='sm']) .agenda section {
    grid-template-columns: minmax(0, 1fr);
    gap: 0.375rem;
  }

  @container (max-width: 560px) {
    .agenda section {
      grid-template-columns: minmax(0, 1fr);
      gap: 0.375rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .event {
      transition: none;
    }
  }
`;

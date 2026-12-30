/** Textos de la interfaz de jv-ui-kit. Los que llevan datos son funciones. */
export interface JvStrings {
  common: {
    close: string;
    cancel: string;
    confirm: string;
    delete: string;
    clear: string;
    loading: string;
    menu: string;
    yes: string;
    no: string;
    avatar: string;
  };
  form: {
    required: string;
    requiredCheck: string;
    requiredOption: string;
    requiredFile: string;
    invalidNumber: string;
    /** `pattern`: plantilla del idioma, como «dd/mm/aaaa». */
    invalidDate: (pattern: string) => string;
    invalidRange: (pattern: string) => string;
    unavailableDate: string;
    /** `example`: una hora en el formato del idioma. */
    invalidTime: (example: string) => string;
    min: (value: string) => string;
    max: (value: string) => string;
    minSelected: (count: number) => string;
    maxSelected: (count: number) => string;
  };
  number: { increase: string; decrease: string };
  date: {
    open: string;
    calendar: string;
    today: string;
    clear: string;
    previous: string;
    next: string;
    /** Cambiar a la vista de meses o años. */
    chooseMonth: string;
    chooseYear: string;
    /** Letras de la plantilla: «dd/mm/aaaa». */
    letters: { day: string; month: string; year: string };
  };
  file: {
    choose: string;
    drop: string;
    /** Cuando solo se admite un archivo. */
    chooseOne: string;
    dropOne: string;
    /** Familias de `accept`: `image/*` → «imágenes». */
    families: Record<string, string>;
    remove: (name: string) => string;
    wrongType: (name: string) => string;
    tooLarge: (name: string, max: string) => string;
    tooMany: (max: number) => string;
    limits: (max: string) => string;
  };
  progress: { label: string };
  switcher: {
    /** Nombre del panel si no hay `label`. */
    label: string;
    /** `kind`: lo que se elige («Marca»); puede venir vacío. */
    search: (kind: string) => string;
    change: (kind: string, current: string) => string;
    none: string;
    recent: string;
    favorites: string;
    all: string;
    favorite: (label: string) => string;
    unfavorite: (label: string) => string;
    /** Tras el atajo de teclado: «para abrir». */
    hotkey: string;
  };
  select: {
    placeholder: string;
    search: string;
    noResults: string;
    clear: string;
    remove: (label: string) => string;
    /** Opciones elegidas que no caben como etiquetas. */
    more: (count: number) => string;
  };
  stat: { up: (amount: string) => string; down: (amount: string) => string; same: string };
  badge: { remove: string };
  password: {
    show: string;
    hide: string;
    /** «Seguridad», delante del nivel. */
    strength: string;
    /** Niveles 1 a 4, de débil a fuerte. */
    levels: [string, string, string, string];
  };
  otp: {
    /** Nombre del grupo de casillas cuando no hay etiqueta. */
    label: string;
    char: (index: number, total: number) => string;
    incomplete: (length: number) => string;
  };
  splitButton: { more: string };
  color: {
    /** Botón de la muestra, que abre el panel. */
    open: string;
    clear: string;
    area: string;
    /** Valor de la zona de color para lectores de pantalla, en porcentajes. */
    areaValue: (saturation: number, brightness: number) => string;
    hue: string;
    eyedropper: string;
    swatches: string;
    invalid: string;
  };
  alert: { close: string };
  drawer: { label: string; close: string };
  modal: { close: string; dialog: string };
  table: {
    search: string;
    empty: string;
    noResults: (query: string) => string;
    noMatches: string;
    selected: (count: number) => string;
    clearSelection: string;
    selectAll: string;
    selectRow: string;
    selectColumn: string;
    columns: string;
    resize: (column: string) => string;
    expandRow: string;
    collapseRow: string;
    total: string;
  };
  nav: {
    label: string;
    menu: string;
    collapse: string;
    expand: string;
    skip: string;
    breadcrumb: string;
    more: string;
    back: string;
    sections: (title: string) => string;
  };
  scheduler: {
    today: string;
    previous: string;
    next: string;
    /** Nombre del selector de vistas. */
    view: string;
    views: {
      month: string;
      week: string;
      workweek: string;
      day: string;
      agenda: string;
      'timeline-day': string;
      'timeline-week': string;
      'timeline-month': string;
    };
    /** Nombre del filtro por tipos. */
    types: string;
    type: string;
    /** Nombre de los recursos si no se indica otro (`resource-label`). */
    resource: string;
    /** Fila de los eventos sin recurso. */
    general: string;
    noResources: string;
    /** Eventos de un recurso en las fechas visibles. */
    schedule: string;
    repeat: string;
    repeatOptions: { none: string; day: string; week: string; month: string; year: string };
    repeatDays: string;
    repeatUntil: string;
    /** Resumen: «Cada 2 semanas: lun, mié, hasta el 24 dic». `days` y `until` pueden ir vacíos. */
    repeats: (every: 'day' | 'week' | 'month' | 'year', interval: number, days: string, until: string) => string;
    /** Aviso al editar un evento que se repite. */
    series: string;
    skipDate: (date: string) => string;
    yes: string;
    no: string;
    /** Eventos que no caben en un día del mes. */
    more: (count: number) => string;
    count: (count: number) => string;
    empty: string;
    newEvent: string;
    editEvent: string;
    eventTitle: string;
    allDay: string;
    when: string;
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
    endBeforeStart: string;
    location: string;
    description: string;
    color: string;
    colors: {
      primary: string;
      secondary: string;
      success: string;
      warning: string;
      danger: string;
      info: string;
      neutral: string;
    };
    save: string;
  };
  time: { open: string; clear: string };
  slider: { from: string; to: string };
  rating: { label: string; none: string; value: (value: string, max: number) => string };
  avatarGroup: { more: (count: number) => string };
  carousel: {
    label: string;
    previous: string;
    next: string;
    play: string;
    pause: string;
    goTo: (index: number) => string;
    position: (index: number, total: number) => string;
  };
  kanban: {
    add: string;
    empty: string;
    count: (count: number) => string;
    /** La columna pasa de su límite. */
    over: string;
    help: string;
    lifted: (card: string) => string;
    moved: (column: string, position: number, total: number) => string;
    dropped: (card: string) => string;
    cancelled: string;
  };
  tree: { label: string; empty: string };
  relationMap: {
    label: string;
    empty: string;
    emptyColumn: string;
    links: (incoming: number, outgoing: number) => string;
  };
  orgChart: {
    label: string;
    empty: string;
    expand: (name: string) => string;
    collapse: (name: string) => string;
    reports: (count: number) => string;
    zoom: string;
    zoomIn: string;
    zoomOut: string;
    reset: string;
    fit: string;
  };
  command: { label: string; placeholder: string };
  splitter: { label: string };
  paginator: {
    label: string;
    /** Conector del resumen «1–10 de 230». */
    of: string;
    rows: string;
    first: string;
    previous: string;
    next: string;
    last: string;
    page: (n: number) => string;
  };
  tabs: { close: string; scrollBack: string; scrollForward: string };
  stepper: {
    label: string;
    step: (n: number) => string;
    position: (index: number, total: number) => string;
    completed: string;
    error: string;
    optional: string;
  };
  chart: { label: string; series: (n: number) => string };
  sparkline: { trend: (from: string, to: string) => string };
}

/** Objeto parcial anidado: para sobrescribir solo algunos textos. */
export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (...args: never[]) => unknown ? T[K] : T[K] extends object ? DeepPartial<T[K]> : T[K];
};

import type { TemplateResult } from 'lit';

export type DocCategory = 'Fundamentos' | 'Formularios' | 'Layout y Superficies' | 'Feedback y Navegación' | 'Gráficos';

export type ControlDef =
  | {
      key: string;
      label: string;
      type: 'select';
      /** Si dependen de otros controles, una función. */
      options: string[] | ((args: Record<string, unknown>) => string[]);
    }
  | {
      key: string;
      label: string;
      type: 'boolean';
    }
  | {
      key: string;
      label: string;
      type: 'text';
    };

export interface ApiPropRow {
  name: string;
  type: string;
  defaultVal: string;
  description: string;
}

export interface ApiEventRow {
  name: string;
  detail: string;
  description: string;
}

export interface ApiSlotRow {
  name: string;
  description: string;
}

export interface ComponentStory {
  id: string;
  tag: string;
  title: string;
  category: DocCategory;
  description: string;
  controls: ControlDef[];
  defaultArgs: Record<string, unknown>;
  renderPreview: (
    args: Record<string, unknown>,
    updateArg: (key: string, val: unknown) => void,
    logEvent: (name: string, detail?: unknown) => void
  ) => TemplateResult;
  renderVariants?: (logEvent: (name: string, detail?: unknown) => void) => TemplateResult;
  getCode: (args: Record<string, unknown>, lang: 'html' | 'angular') => string;
  props: ApiPropRow[];
  events: ApiEventRow[];
  slots: ApiSlotRow[];
}

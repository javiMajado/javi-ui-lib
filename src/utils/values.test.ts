import { describe, expect, it } from 'vitest';
import {
  addDays,
  addMonths,
  datePattern,
  firstWeekday,
  formatNumericDate,
  isIsoDate,
  monthGrid,
  parseDate,
  parseRange,
  parseRangeText,
  todayIso,
} from './dates.js';
import { describeAccept, formatSize, matchesAccept, parseSize } from './files.js';
import { parseNumber, roundTo, stepValue } from './numbers.js';

const TODAY = '2026-12-16';

describe('fechas', () => {
  it('solo acepta fechas que existen', () => {
    expect(isIsoDate('2024-02-29')).toBe(true);
    expect(isIsoDate('2026-02-29')).toBe(false);
    expect(isIsoDate('2026-13-01')).toBe(false);
    expect(isIsoDate('2026-1-1')).toBe(false);
  });

  it('suma días y meses, también cambiando de año y con cambio de hora', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-01-15', -1)).toBe('2025-12-15');
    expect(addMonths('2024-02-29', 12)).toBe('2025-02-28');
  });

  it('hoy usa el día local', () => {
    expect(todayIso(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  it('la semana empieza según el idioma', () => {
    expect(firstWeekday('es-ES')).toBe(1);
    expect(firstWeekday('en-US')).toBe(0);
    expect(monthGrid('2026-12-16', 1)[0]).toBe('2026-11-30');
    expect(monthGrid('2026-12-16', 0)[0]).toBe('2026-11-29');
    expect(monthGrid('2026-06-10', 1)[0]).toBe('2026-06-01');
    expect(monthGrid('2026-12-16', 1)).toHaveLength(42);
  });

  it('formato y plantilla por idioma', () => {
    expect(formatNumericDate('2026-12-03', 'es-ES')).toBe('03/12/2026');
    expect(formatNumericDate('2026-12-03', 'en-US')).toBe('12/03/2026');
    expect(datePattern('es-ES', { day: 'd', month: 'm', year: 'a' })).toBe('dd/mm/aaaa');
    expect(datePattern('en-US', { day: 'd', month: 'm', year: 'y' })).toBe('mm/dd/yyyy');
  });

  it.each([
    ['3/12/2026', 'es-ES', '2026-12-03'],
    ['3/12/2026', 'en-US', '2026-03-12'],
    ['03-12-26', 'es-ES', '2026-12-03'],
    ['03.12.2026', 'de-DE', '2026-12-03'],
    ['03122026', 'es-ES', '2026-12-03'],
    ['031226', 'es-ES', '2026-12-03'],
    ['3/12', 'es-ES', '2026-12-03'],
    ['1/1/85', 'es-ES', '1985-01-01'],
    ['2026-12-03', 'es-ES', '2026-12-03'],
    ['30/02/2026', 'es-ES', null],
    ['3/12/202', 'es-ES', null],
    ['mañana', 'es-ES', null],
    ['', 'es-ES', null],
  ])('lee «%s» en %s', (text, locale, expected) => {
    expect(parseDate(text, locale, TODAY)).toBe(expected);
  });

  it('rangos: ordena, valida y lee lo escrito', () => {
    expect(parseRange('2026-12-15/2026-12-01')).toEqual({ start: '2026-12-01', end: '2026-12-15' });
    expect(parseRange('2026-12-15')).toBeNull();
    expect(parseRange('')).toBeNull();
    const expected = { start: '2026-12-01', end: '2026-12-15' };
    expect(parseRangeText('01/12/2026 – 15/12/2026', 'es-ES', TODAY)).toEqual(expected);
    expect(parseRangeText('1-12-2026 - 15-12-2026', 'es-ES', TODAY)).toEqual(expected);
    expect(parseRangeText('01/12/2026', 'es-ES', TODAY)).toBeNull();
  });
});

describe('números', () => {
  it.each([
    ['1.234,5', 'es-ES', 1234.5],
    ['1.234', 'es-ES', 1234],
    ['12.5', 'es-ES', 12.5],
    ['0.125', 'es-ES', 0.125],
    ['1.234.567', 'es-ES', 1234567],
    ['1,234.5', 'en-US', 1234.5],
    ['12,5', 'en-US', 12.5],
    ['-3,20 €', 'es-ES', -3.2],
    ['12 %', 'es-ES', 12],
    [',5', 'es-ES', 0.5],
    ['1.2.3', 'es-ES', null],
    ['1,2,3', 'es-ES', null],
    ['12a', 'es-ES', null],
    ['-', 'es-ES', null],
    ['', 'es-ES', null],
  ])('lee «%s» en %s', (text, locale, expected) => {
    expect(parseNumber(text, locale)).toBe(expected);
  });

  it('redondea sin restos binarios', () => {
    expect(roundTo(1.005, 2)).toBe(1.01);
    expect(roundTo(-1.005, 2)).toBe(-1.01);
    expect(roundTo(1234.5, 0)).toBe(1235);
    expect(roundTo(1e-7, 2)).toBe(0);
  });

  it('avanza por pasos dentro de los límites', () => {
    expect(stepValue(0.1, 0.2, 1)).toBe(0.3);
    expect(stepValue(null, 1, 1)).toBe(1);
    expect(stepValue(null, 1, 1, 5)).toBe(5);
    expect(stepValue(9, 1, 10, 0, 10)).toBe(10);
    expect(stepValue(0, 1, -1, 0)).toBe(0);
  });
});

describe('archivos', () => {
  it('lee y escribe tamaños', () => {
    expect(parseSize('5MB')).toBe(5 * 1024 ** 2);
    expect(parseSize('1,5 kb')).toBe(1536);
    expect(parseSize('200')).toBe(200);
    expect(parseSize('mucho')).toBe(0);
    expect(formatSize(1536, 'es-ES')).toBe('1,5 KB');
    expect(formatSize(0, 'es-ES')).toBe('0 B');
    expect(formatSize(5 * 1024 ** 2, 'es-ES')).toBe('5 MB');
  });

  it('comprueba accept', () => {
    const pdf = { name: 'Factura.PDF', type: 'application/pdf' };
    expect(matchesAccept(pdf, '')).toBe(true);
    expect(matchesAccept(pdf, '.pdf,.docx')).toBe(true);
    expect(matchesAccept(pdf, 'image/*')).toBe(false);
    expect(matchesAccept({ name: 'a.png', type: 'image/png' }, 'image/*')).toBe(true);
    expect(matchesAccept(pdf, 'application/pdf')).toBe(true);
    expect(describeAccept('.pdf, image/*,application/pdf', { image: 'imágenes' })).toBe('PDF, imágenes');
  });
});

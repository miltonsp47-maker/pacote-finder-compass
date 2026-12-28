import { z } from 'zod';
export const catalogSearchSchema = z.object({
  q: z.union([z.string(), z.number()]).transform(String).optional(),
  specialty: z.string().optional(), page: z.number().optional(), sort: z.string().optional(), view: z.string().optional(),
});
export function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}
export function searchTerms(value: string): string[] {
  return normalizeSearch(value).replace(/[%_\\]/g, '').split(/\s+/).filter(Boolean);
}
export function safePage(value: number, total: number, size = 12): number {
  return Math.min(Math.max(1, Math.floor(value) || 1), Math.max(1, Math.ceil(total / size)));
}
export const money = (value: number | null) => value === null ? 'Não informado' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

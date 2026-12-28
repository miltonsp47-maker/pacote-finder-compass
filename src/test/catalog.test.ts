import { describe, it, expect } from 'vitest';
import { normalizeSearch, searchTerms, safePage, catalogSearchSchema } from '@/lib/catalog';
describe('Pesquisa dos pacotes', () => {
  it('abre um código numérico informado diretamente no link', () => { expect(catalogSearchSchema.parse({q:98420624}).q).toBe('98420624'); });
  it('permite pesquisar nomes sem acento e sem diferenciar maiúsculas', () => { expect(normalizeSearch('  Cirurgia TORÁCICA ')).toBe('cirurgia toracica'); });
  it('preserva os códigos dos pacotes', () => { expect(searchTerms('98420624')).toEqual(['98420624']); });
  it('pesquisa a especialidade com todas as palavras', () => { expect(searchTerms('Cirurgia de Mão')).toEqual(['cirurgia', 'de', 'mao']); });
  it('não interpreta caracteres especiais como busca de todos', () => { expect(searchTerms('%%_')).toEqual([]); });
  it('mantém a página dentro dos resultados existentes', () => { expect(safePage(9, 25)).toBe(3); expect(safePage(0,0)).toBe(1); });
});

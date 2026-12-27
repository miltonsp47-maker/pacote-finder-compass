import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { searchTerms } from './catalog';

export const getPackages = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ q: z.string().default(''), specialty: z.string().default(''), page: z.number().default(1), sort: z.string().default('name') }))
  .handler(async ({ data: input }) => {
    const { supabase } = await import('@/integrations/supabase/client');
    const page = Math.max(1, Math.floor(input.page) || 1);
    const column = input.sort === 'price-asc' || input.sort === 'price-desc' ? 'total_value' : 'name';
    const offset = (page - 1) * 12;
    let rows: import('@/integrations/supabase/types').Database['public']['Tables']['hospital_packages']['Row'][] = [];
    let total = 0;
    while (rows.length < 12) {
      let query = supabase.from('hospital_packages').select('*', { count: 'exact' });
      for (const term of searchTerms(input.q)) query = query.ilike('search_text', `%${term}%`);
      if (input.specialty) query = query.eq('specialty', input.specialty);
      const { data, error, count } = await query.order(column, { ascending: input.sort !== 'price-desc' }).order('id').range(offset + rows.length, offset + 11);
      if (error) throw new Error('Não foi possível consultar os pacotes. Tente novamente.');
      total = count ?? 0;
      if (!data?.length) break;
      rows = rows.concat(data);
      if (offset + rows.length >= total) break;
    }
    return { rows, total };
  });
export const getSummary = createServerFn({ method: 'GET' }).handler(async () => {
  const { supabase } = await import('@/integrations/supabase/client');
  const { data, error } = await supabase.rpc('hospital_catalog_summary');
  if (error) throw new Error('Não foi possível carregar o resumo do catálogo.');
  return z.object({ total: z.number(), specialties: z.number(), files: z.number(), average: z.number().nullable(), groups: z.array(z.object({ specialty: z.string(), count: z.number() })).nullable() }).parse(data);
});

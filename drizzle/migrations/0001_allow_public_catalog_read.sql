GRANT SELECT ON public.hospital_packages TO anon;
CREATE POLICY "Visitors can read hospital packages" ON public.hospital_packages FOR SELECT TO anon, authenticated USING (true);
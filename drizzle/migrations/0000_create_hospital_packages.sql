CREATE TABLE public.hospital_packages (id integer PRIMARY KEY, name text NOT NULL, specialty text NOT NULL, code text NOT NULL, hospital_code text NOT NULL DEFAULT '', medical_code text NOT NULL DEFAULT '', anesthesia_code text NOT NULL DEFAULT '', hospital_value numeric(14,2), medical_value numeric(14,2), anesthesia_value numeric(14,2), total_value numeric(14,2), source_file text NOT NULL, source_sheet text NOT NULL, procedures jsonb NOT NULL DEFAULT '[]', details jsonb NOT NULL DEFAULT '[]', search_text text NOT NULL);
CREATE INDEX hospital_packages_specialty_idx ON public.hospital_packages(specialty);
CREATE INDEX hospital_packages_name_id_idx ON public.hospital_packages(name,id);
CREATE INDEX hospital_packages_code_idx ON public.hospital_packages(code);
GRANT SELECT ON public.hospital_packages TO authenticated;
GRANT ALL ON public.hospital_packages TO service_role;
ALTER TABLE public.hospital_packages ENABLE ROW LEVEL SECURITY;
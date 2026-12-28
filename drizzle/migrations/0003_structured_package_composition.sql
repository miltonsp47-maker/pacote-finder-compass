ALTER TABLE public.hospital_packages ADD COLUMN composition jsonb;
CREATE TABLE public.package_composition_import (id integer PRIMARY KEY, composition jsonb NOT NULL);
GRANT ALL ON public.package_composition_import TO service_role;
ALTER TABLE public.package_composition_import ENABLE ROW LEVEL SECURITY;
-- OPTIONAL CLEANUP ONLY.
-- Do not run this until the Puck editor is published and verified in production.
-- The application no longer uses page_sections for homepage ordering after Puck is enabled.

drop table if exists public.page_sections;

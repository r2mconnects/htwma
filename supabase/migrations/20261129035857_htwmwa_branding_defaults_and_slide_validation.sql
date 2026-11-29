ALTER TABLE public.admin_users ALTER COLUMN display_name SET DEFAULT 'HTWMWA Admin';
ALTER TABLE public.site_settings ALTER COLUMN association_name SET DEFAULT 'Hindupur Two Wheeler Mechanics Welfare Association';
ALTER TABLE public.homepage_slides ADD CONSTRAINT homepage_slide_image_required CHECK(image_path IS NOT NULL AND char_length(btrim(image_path))>0);
-- Only future automatic registration numbers use the new acronym. Never rewrite existing member identifiers.
DO $$ BEGIN
EXECUTE replace(pg_get_functiondef('public.members_before_write()'::regprocedure),'''HTWMA-''','''HTWMWA-''');
EXECUTE replace(pg_get_functiondef('public.require_admin()'::regprocedure),'authorised HTWMA administrator','authorised HTWMWA administrator');
END $$;

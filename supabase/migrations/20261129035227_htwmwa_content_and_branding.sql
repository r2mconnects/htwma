-- HTWMWA branding and managed public content. Existing members/history are untouched.
ALTER TABLE public.site_settings ALTER COLUMN short_name SET DEFAULT 'HTWMWA';
UPDATE public.site_settings SET association_name='Hindupur Two Wheeler Mechanics Welfare Association', short_name='HTWMWA', logo_path='/branding/htwmwa-logo.png', home_intro='HTWMWA supports the welfare, skills and development of two-wheeler mechanics in Hindupur.', about_intro='The Hindupur Two Wheeler Mechanics Welfare Association brings together mechanics to strengthen our community.' WHERE id='default';
CREATE TABLE public.slideshow_settings (
 id text PRIMARY KEY DEFAULT 'default' CHECK(id='default'),
 interval_seconds integer NOT NULL DEFAULT 3 CHECK(interval_seconds BETWEEN 1 AND 60),
 updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.slideshow_settings(id) VALUES ('default');
CREATE TABLE public.homepage_slides (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL CHECK(char_length(btrim(title)) BETWEEN 1 AND 120),
 description text NOT NULL DEFAULT '' CHECK(char_length(description)<=3000),
 image_path text,
 alt_text text NOT NULL DEFAULT '' CHECK(char_length(alt_text)<=200),
 category text NOT NULL DEFAULT '' CHECK(char_length(category)<=80),
 eligibility text NOT NULL DEFAULT '' CHECK(char_length(eligibility)<=2000),
 phone text NOT NULL DEFAULT '' CHECK(char_length(phone)<=40),
 website_url text NOT NULL DEFAULT '' CHECK(website_url='' OR website_url ~ '^https?://[^[:space:]]+$'),
 contact_details text NOT NULL DEFAULT '' CHECK(char_length(contact_details)<=1000),
 display_order integer NOT NULL DEFAULT 0 CHECK(display_order>=0),
 is_active boolean NOT NULL DEFAULT false,
 is_approved boolean NOT NULL DEFAULT false,
 created_by uuid DEFAULT auth.uid() REFERENCES public.admin_users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX homepage_slides_public_order ON public.homepage_slides(display_order,created_at) WHERE is_active AND is_approved;
CREATE TRIGGER homepage_slides_updated BEFORE UPDATE ON public.homepage_slides FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
ALTER TABLE public.homepage_slides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_slides FORCE ROW LEVEL SECURITY;
GRANT SELECT ON public.homepage_slides TO anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.homepage_slides TO authenticated;
CREATE POLICY admin_manage ON public.homepage_slides FOR ALL TO authenticated USING(public.is_admin()) WITH CHECK(public.is_admin());
CREATE POLICY public_approved ON public.homepage_slides FOR SELECT TO anon,authenticated USING(is_active AND is_approved);
CREATE TABLE public.sponsors (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL CHECK(char_length(btrim(title)) BETWEEN 1 AND 120),
 description text NOT NULL DEFAULT '' CHECK(char_length(description)<=3000),
 image_path text,
 alt_text text NOT NULL DEFAULT '' CHECK(char_length(alt_text)<=200),
 category text NOT NULL DEFAULT '' CHECK(char_length(category)<=80),
 eligibility text NOT NULL DEFAULT '' CHECK(char_length(eligibility)<=2000),
 phone text NOT NULL DEFAULT '' CHECK(char_length(phone)<=40),
 website_url text NOT NULL DEFAULT '' CHECK(website_url='' OR website_url ~ '^https?://[^[:space:]]+$'),
 contact_details text NOT NULL DEFAULT '' CHECK(char_length(contact_details)<=1000),
 display_order integer NOT NULL DEFAULT 0 CHECK(display_order>=0),
 is_active boolean NOT NULL DEFAULT false,
 is_approved boolean NOT NULL DEFAULT false,
 created_by uuid DEFAULT auth.uid() REFERENCES public.admin_users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sponsors_public_order ON public.sponsors(display_order,created_at) WHERE is_active AND is_approved;
CREATE TRIGGER sponsors_updated BEFORE UPDATE ON public.sponsors FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
ALTER TABLE public.sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsors FORCE ROW LEVEL SECURITY;
GRANT SELECT ON public.sponsors TO anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.sponsors TO authenticated;
CREATE POLICY admin_manage ON public.sponsors FOR ALL TO authenticated USING(public.is_admin()) WITH CHECK(public.is_admin());
CREATE POLICY public_approved ON public.sponsors FOR SELECT TO anon,authenticated USING(is_active AND is_approved);
CREATE TABLE public.association_services (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL CHECK(char_length(btrim(title)) BETWEEN 1 AND 120),
 description text NOT NULL DEFAULT '' CHECK(char_length(description)<=3000),
 image_path text,
 alt_text text NOT NULL DEFAULT '' CHECK(char_length(alt_text)<=200),
 category text NOT NULL DEFAULT '' CHECK(char_length(category)<=80),
 eligibility text NOT NULL DEFAULT '' CHECK(char_length(eligibility)<=2000),
 phone text NOT NULL DEFAULT '' CHECK(char_length(phone)<=40),
 website_url text NOT NULL DEFAULT '' CHECK(website_url='' OR website_url ~ '^https?://[^[:space:]]+$'),
 contact_details text NOT NULL DEFAULT '' CHECK(char_length(contact_details)<=1000),
 display_order integer NOT NULL DEFAULT 0 CHECK(display_order>=0),
 is_active boolean NOT NULL DEFAULT false,
 is_approved boolean NOT NULL DEFAULT false,
 created_by uuid DEFAULT auth.uid() REFERENCES public.admin_users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX association_services_public_order ON public.association_services(display_order,created_at) WHERE is_active AND is_approved;
CREATE TRIGGER association_services_updated BEFORE UPDATE ON public.association_services FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
ALTER TABLE public.association_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.association_services FORCE ROW LEVEL SECURITY;
GRANT SELECT ON public.association_services TO anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.association_services TO authenticated;
CREATE POLICY admin_manage ON public.association_services FOR ALL TO authenticated USING(public.is_admin()) WITH CHECK(public.is_admin());
CREATE POLICY public_approved ON public.association_services FOR SELECT TO anon,authenticated USING(is_active AND is_approved);
CREATE TABLE public.welfare_announcements (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL CHECK(char_length(btrim(title)) BETWEEN 1 AND 120),
 description text NOT NULL DEFAULT '' CHECK(char_length(description)<=3000),
 image_path text,
 alt_text text NOT NULL DEFAULT '' CHECK(char_length(alt_text)<=200),
 category text NOT NULL DEFAULT '' CHECK(char_length(category)<=80),
 eligibility text NOT NULL DEFAULT '' CHECK(char_length(eligibility)<=2000),
 phone text NOT NULL DEFAULT '' CHECK(char_length(phone)<=40),
 website_url text NOT NULL DEFAULT '' CHECK(website_url='' OR website_url ~ '^https?://[^[:space:]]+$'),
 contact_details text NOT NULL DEFAULT '' CHECK(char_length(contact_details)<=1000),
 display_order integer NOT NULL DEFAULT 0 CHECK(display_order>=0),
 is_active boolean NOT NULL DEFAULT false,
 is_approved boolean NOT NULL DEFAULT false,
 created_by uuid DEFAULT auth.uid() REFERENCES public.admin_users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX welfare_announcements_public_order ON public.welfare_announcements(display_order,created_at) WHERE is_active AND is_approved;
CREATE TRIGGER welfare_announcements_updated BEFORE UPDATE ON public.welfare_announcements FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
ALTER TABLE public.welfare_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.welfare_announcements FORCE ROW LEVEL SECURITY;
GRANT SELECT ON public.welfare_announcements TO anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.welfare_announcements TO authenticated;
CREATE POLICY admin_manage ON public.welfare_announcements FOR ALL TO authenticated USING(public.is_admin()) WITH CHECK(public.is_admin());
CREATE POLICY public_approved ON public.welfare_announcements FOR SELECT TO anon,authenticated USING(is_active AND is_approved);
CREATE TABLE public.welfare_assistance_records (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 member_id uuid REFERENCES public.members(id) ON DELETE SET NULL,
 title text NOT NULL CHECK(char_length(btrim(title)) BETWEEN 1 AND 120),
 private_notes text NOT NULL DEFAULT '' CHECK(char_length(private_notes)<=5000),
 amount numeric(12,2) NOT NULL DEFAULT 0 CHECK(amount>=0),
 activity_date date NOT NULL DEFAULT current_date,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','completed','declined')),
 recorded_by uuid DEFAULT auth.uid() REFERENCES public.admin_users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX welfare_assistance_member ON public.welfare_assistance_records(member_id,activity_date);
CREATE TRIGGER assistance_updated BEFORE UPDATE ON public.welfare_assistance_records FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
ALTER TABLE public.welfare_assistance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.welfare_assistance_records FORCE ROW LEVEL SECURITY;
REVOKE ALL ON public.welfare_assistance_records FROM anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.welfare_assistance_records TO authenticated;
CREATE POLICY admin_only ON public.welfare_assistance_records FOR ALL TO authenticated USING(public.is_admin()) WITH CHECK(public.is_admin());
ALTER TABLE public.slideshow_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.slideshow_settings FORCE ROW LEVEL SECURITY;
GRANT SELECT ON public.slideshow_settings TO anon;
GRANT SELECT,UPDATE ON public.slideshow_settings TO authenticated;
CREATE POLICY public_read ON public.slideshow_settings FOR SELECT TO anon,authenticated USING(true);
CREATE POLICY admin_update ON public.slideshow_settings FOR UPDATE TO authenticated USING(public.is_admin()) WITH CHECK(public.is_admin());
CREATE TRIGGER settings_updated BEFORE UPDATE ON public.slideshow_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE FUNCTION public.limit_active_slides() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(7300140);
 IF NEW.is_active AND (SELECT count(*) FROM public.homepage_slides WHERE is_active AND id<>NEW.id)>=5 THEN
  RAISE EXCEPTION 'A maximum of 5 slides can be active. Disable a slide first.';
 END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER max_five_slides BEFORE INSERT OR UPDATE ON public.homepage_slides FOR EACH ROW EXECUTE FUNCTION public.limit_active_slides();
INSERT INTO public.homepage_slides(title,description,image_path,alt_text,display_order,is_active,is_approved)
VALUES ('Mechanics at work','Together for a stronger two wheeler community','/slides/mechanic.png','Mechanic servicing a motorcycle',0,true,true);
-- Use existing association photographs, not fabricated stock photos.
INSERT INTO public.homepage_slides(title,description,image_path,alt_text,display_order,is_active,is_approved)
SELECT title,caption,image_path,coalesce(nullif(alt_text,''),title),row_number() OVER(ORDER BY display_order,uploaded_at)::integer,true,true FROM public.gallery WHERE is_published ORDER BY display_order,uploaded_at LIMIT 4;
INSERT INTO public.association_services(title,description,eligibility,display_order,is_active,is_approved) VALUES ('Emergency Financial Assistance','Support for members facing difficult or emergency situations, subject to association approval and available funds.','Subject to eligibility, association approval and available funds or resources. Benefits are not guaranteed.',0,true,true);
INSERT INTO public.association_services(title,description,eligibility,display_order,is_active,is_approved) VALUES ('Member Donations','Organize voluntary contributions for eligible members in need. Contributions are voluntary and assistance is not guaranteed.','Subject to eligibility, association approval and available funds or resources. Benefits are not guaranteed.',1,true,true);
INSERT INTO public.association_services(title,description,eligibility,display_order,is_active,is_approved) VALUES ('Community Support','Help people and families during difficult situations, subject to available resources and approval.','Subject to eligibility, association approval and available funds or resources. Benefits are not guaranteed.',2,true,true);
INSERT INTO public.association_services(title,description,eligibility,display_order,is_active,is_approved) VALUES ('Insurance Support','Information and assistance regarding available schemes and member insurance options. Coverage and eligibility depend on the insurer; no insurance is guaranteed.','Subject to eligibility, association approval and available funds or resources. Benefits are not guaranteed.',3,true,true);
INSERT INTO public.association_services(title,description,eligibility,display_order,is_active,is_approved) VALUES ('Garage Setup Guidance','Guidance for mechanics setting up or improving their garages, subject to available expertise.','Subject to eligibility, association approval and available funds or resources. Benefits are not guaranteed.',4,true,true);
INSERT INTO public.association_services(title,description,eligibility,display_order,is_active,is_approved) VALUES ('Mechanic Welfare','Work towards welfare, development and better opportunities for two-wheeler mechanics.','Subject to eligibility, association approval and available funds or resources. Benefits are not guaranteed.',5,true,true);
INSERT INTO public.association_services(title,description,eligibility,display_order,is_active,is_approved) VALUES ('Member Awareness','Share useful information, association updates and welfare-related announcements.','Subject to eligibility, association approval and available funds or resources. Benefits are not guaranteed.',6,true,true);

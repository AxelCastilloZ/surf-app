-- Admin write access for the dashboard (authenticated users where is_admin()).
--
-- Context: 00004_rls_admin.sql was never applied to the live database. The live
-- DB only had, on the dashboard-managed tables, an ALL policy for `service_role`
-- plus a public SELECT policy. Because the dashboard (a browser SPA) talks to
-- Supabase as the `authenticated` user (it must NOT carry the service_role key),
-- every write/delete from the panel was silently blocked by RLS: a blocked
-- DELETE returns HTTP 204 with 0 rows affected and NO error, so the UI showed
-- "nothing happens". Only `blog_posts` had an authenticated admin policy
-- (00007_blog_posts.sql), which is why the blog worked but gallery/packages/etc.
-- did not. Applied manually on 2026-11-26 and recorded here for reproducibility.
--
-- These are PERMISSIVE policies: they only ADD access for admins. anon,
-- service_role and the existing public-read policies are untouched. Requires the
-- is_admin() helper from 00004_rls_admin.sql to exist.

-- GALLERY
DROP POLICY IF EXISTS "gallery_items_admin_all" ON gallery_items;
CREATE POLICY "gallery_items_admin_all" ON gallery_items
  FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- PACKAGES
DROP POLICY IF EXISTS "packages_admin_all" ON packages;
CREATE POLICY "packages_admin_all" ON packages
  FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- INSTRUCTORS
DROP POLICY IF EXISTS "instructors_admin_all" ON instructors;
CREATE POLICY "instructors_admin_all" ON instructors
  FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- PRICING TIERS
DROP POLICY IF EXISTS "service_pricing_tiers_admin_all" ON service_pricing_tiers;
CREATE POLICY "service_pricing_tiers_admin_all" ON service_pricing_tiers
  FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- SITE SETTINGS
DROP POLICY IF EXISTS "site_settings_admin_all" ON site_settings;
CREATE POLICY "site_settings_admin_all" ON site_settings
  FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- INSTRUCTOR REVIEWS
DROP POLICY IF EXISTS "instructor_reviews_admin_all" ON instructor_reviews;
CREATE POLICY "instructor_reviews_admin_all" ON instructor_reviews
  FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- BOOKINGS
DROP POLICY IF EXISTS "bookings_admin_all" ON bookings;
CREATE POLICY "bookings_admin_all" ON bookings
  FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- CLIENTS
DROP POLICY IF EXISTS "clients_admin_all" ON clients;
CREATE POLICY "clients_admin_all" ON clients
  FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- BOOKING <-> INSTRUCTORS JOIN
DROP POLICY IF EXISTS "booking_instructors_admin_all" ON booking_instructors;
CREATE POLICY "booking_instructors_admin_all" ON booking_instructors
  FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

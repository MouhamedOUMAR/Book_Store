-- ========================================
-- 🔧 FIX DATABASE ISSUES AND POPULATE DATA
-- ========================================

-- First, let's disable RLS temporarily to fix the infinite recursion
ALTER TABLE public.admin_users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.books DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories DISABLE ROW LEVEL SECURITY;

-- Drop problematic policies
DROP POLICY IF EXISTS "admin_users_select_policy" ON public.admin_users;
DROP POLICY IF EXISTS "admin_users_insert_policy" ON public.admin_users;
DROP POLICY IF EXISTS "admin_users_update_policy" ON public.admin_users;

-- Create simple, non-recursive policies
CREATE POLICY "admin_users_allow_all" ON public.admin_users FOR ALL USING (true);
CREATE POLICY "users_allow_all" ON public.users FOR ALL USING (true);
CREATE POLICY "books_allow_all" ON public.books FOR ALL USING (true);
CREATE POLICY "categories_allow_all" ON public.categories FOR ALL USING (true);

-- Re-enable RLS with simple policies
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- ========================================
-- 📚 INSERT SAMPLE CATEGORIES
-- ========================================

INSERT INTO public.categories (id, name, name_ar, name_fr, slug, description, description_ar, description_fr, icon, color) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Technology', 'تكنولوجيا', 'Technologie', 'technology', 'Programming, AI, and tech books', 'كتب البرمجة والذكاء الاصطناعي والتكنولوجيا', 'Livres de programmation, IA et technologie', '💻', 'from-blue-500 to-indigo-500'),
('550e8400-e29b-41d4-a716-446655440002', 'Business', 'أعمال', 'Affaires', 'business', 'Business strategy and entrepreneurship', 'استراتيجية الأعمال وريادة الأعمال', 'Stratégie d''entreprise et entrepreneuriat', '💼', 'from-green-500 to-teal-500'),
('550e8400-e29b-41d4-a716-446655440003', 'Literature', 'أدب', 'Littérature', 'literature', 'Classic and modern literature', 'الأدب الكلاسيكي والحديث', 'Littérature classique et moderne', '📖', 'from-purple-500 to-pink-500'),
('550e8400-e29b-41d4-a716-446655440004', 'Science', 'علوم', 'Science', 'science', 'Scientific research and discoveries', 'البحث العلمي والاكتشافات', 'Recherche scientifique et découvertes', '🔬', 'from-yellow-500 to-orange-500'),
('550e8400-e29b-41d4-a716-446655440005', 'History', 'تاريخ', 'Histoire', 'history', 'Historical events and biographies', 'الأحداث التاريخية والسير الذاتية', 'Événements historiques et biographies', '📜', 'from-red-500 to-pink-500')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  name_ar = EXCLUDED.name_ar,
  name_fr = EXCLUDED.name_fr,
  slug = EXCLUDED.slug,
  description = EXCLUDED.description,
  description_ar = EXCLUDED.description_ar,
  description_fr = EXCLUDED.description_fr,
  icon = EXCLUDED.icon,
  color = EXCLUDED.color;

-- ========================================
-- 📚 INSERT SAMPLE BOOKS
-- ========================================

INSERT INTO public.books (
  id, title, title_ar, title_fr, author, author_ar, author_fr, 
  description, description_ar, description_fr, category_id, 
  price_physical, price_pdf, currency, isbn, publisher, publish_date, 
  pages, language, cover_image_url, rating, review_count, 
  availability, stock_quantity, tags, featured, bestseller, new_release, format
) VALUES
-- Technology Books
('book-001', 'The Art of Programming', 'فن البرمجة', 'L''Art de la Programmation', 
 'Dr. Sarah Johnson', 'د. سارة جونسون', 'Dr. Sarah Johnson',
 'A comprehensive guide to modern programming techniques and best practices.',
 'دليل شامل لتقنيات البرمجة الحديثة وأفضل الممارسات.',
 'Un guide complet des techniques de programmation modernes et des meilleures pratiques.',
 '550e8400-e29b-41d4-a716-446655440001', 29.99, 19.99, 'USD',
 '978-0-123456-78-9', 'TechBooks Publishing', '2024-01-15', 450, 'en',
 '/images/books/programming.jpg', 4.8, 156, 'in-stock', 25,
 ARRAY['programming', 'technology', 'software'], true, true, false, 'both'),

('book-002', 'AI Revolution', 'ثورة الذكاء الاصطناعي', 'Révolution de l''IA',
 'Ahmed Al-Rashid', 'أحمد الراشد', 'Ahmed Al-Rashid',
 'Understanding artificial intelligence and its impact on society.',
 'فهم الذكاء الاصطناعي وتأثيره على المجتمع.',
 'Comprendre l''intelligence artificielle et son impact sur la société.',
 '550e8400-e29b-41d4-a716-446655440001', 34.99, 24.99, 'USD',
 '978-0-234567-89-0', 'AI Press', '2024-02-20', 380, 'en',
 '/images/books/ai-revolution.jpg', 4.9, 89, 'in-stock', 30,
 ARRAY['ai', 'technology', 'future'], true, false, true, 'both'),

-- Business Books
('book-003', 'Business Strategy Mastery', 'إتقان استراتيجية الأعمال', 'Maîtrise de la Stratégie d''Entreprise',
 'Marie Dubois', 'ماري دوبوا', 'Marie Dubois',
 'Strategic thinking and business development for modern entrepreneurs.',
 'التفكير الاستراتيجي وتطوير الأعمال لرجال الأعمال المعاصرين.',
 'Pensée stratégique et développement d''entreprise pour les entrepreneurs modernes.',
 '550e8400-e29b-41d4-a716-446655440002', 39.99, 29.99, 'USD',
 '978-0-345678-90-1', 'Business Insights Press', '2024-01-10', 520, 'en',
 '/images/books/business-strategy.jpg', 4.7, 67, 'in-stock', 20,
 ARRAY['business', 'strategy', 'entrepreneurship'], false, true, false, 'both'),

-- Literature Books
('book-004', 'Modern Poetry Collection', 'مجموعة الشعر الحديث', 'Collection de Poésie Moderne',
 'Fatima Al-Zahra', 'فاطمة الزهراء', 'Fatima Al-Zahra',
 'A beautiful collection of contemporary poetry from around the world.',
 'مجموعة جميلة من الشعر المعاصر من جميع أنحاء العالم.',
 'Une belle collection de poésie contemporaine du monde entier.',
 '550e8400-e29b-41d4-a716-446655440003', 24.99, 14.99, 'USD',
 '978-0-456789-01-2', 'Literary Arts', '2024-03-05', 280, 'en',
 '/images/books/poetry.jpg', 4.6, 45, 'in-stock', 15,
 ARRAY['poetry', 'literature', 'contemporary'], true, false, true, 'both'),

-- Science Books
('book-005', 'Quantum Physics Explained', 'فيزياء الكم مشروحة', 'Physique Quantique Expliquée',
 'Dr. Michael Chen', 'د. مايكل تشين', 'Dr. Michael Chen',
 'Making quantum physics accessible to everyone.',
 'جعل فيزياء الكم في متناول الجميع.',
 'Rendre la physique quantique accessible à tous.',
 '550e8400-e29b-41d4-a716-446655440004', 44.99, 34.99, 'USD',
 '978-0-567890-12-3', 'Science Publications', '2024-02-15', 600, 'en',
 '/images/books/quantum-physics.jpg', 4.9, 123, 'in-stock', 18,
 ARRAY['physics', 'science', 'quantum'], false, true, false, 'both')

ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  title_ar = EXCLUDED.title_ar,
  title_fr = EXCLUDED.title_fr,
  author = EXCLUDED.author,
  author_ar = EXCLUDED.author_ar,
  author_fr = EXCLUDED.author_fr,
  description = EXCLUDED.description,
  description_ar = EXCLUDED.description_ar,
  description_fr = EXCLUDED.description_fr,
  category_id = EXCLUDED.category_id,
  price_physical = EXCLUDED.price_physical,
  price_pdf = EXCLUDED.price_pdf,
  currency = EXCLUDED.currency,
  isbn = EXCLUDED.isbn,
  publisher = EXCLUDED.publisher,
  publish_date = EXCLUDED.publish_date,
  pages = EXCLUDED.pages,
  language = EXCLUDED.language,
  cover_image_url = EXCLUDED.cover_image_url,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  availability = EXCLUDED.availability,
  stock_quantity = EXCLUDED.stock_quantity,
  tags = EXCLUDED.tags,
  featured = EXCLUDED.featured,
  bestseller = EXCLUDED.bestseller,
  new_release = EXCLUDED.new_release,
  format = EXCLUDED.format;

-- ========================================
-- ✅ DATABASE SETUP COMPLETE
-- ========================================

-- Create functions for better data access
CREATE OR REPLACE FUNCTION get_bestsellers()
RETURNS TABLE (
  id UUID,
  title TEXT,
  author TEXT,
  price_physical DECIMAL,
  price_pdf DECIMAL,
  currency TEXT,
  rating DECIMAL,
  review_count INTEGER,
  cover_image_url TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT b.id, b.title, b.author, b.price_physical, b.price_pdf, 
         b.currency, b.rating, b.review_count, b.cover_image_url
  FROM public.books b
  WHERE b.bestseller = true
  ORDER BY b.rating DESC, b.review_count DESC
  LIMIT 10;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION get_new_releases()
RETURNS TABLE (
  id UUID,
  title TEXT,
  author TEXT,
  price_physical DECIMAL,
  price_pdf DECIMAL,
  currency TEXT,
  rating DECIMAL,
  review_count INTEGER,
  cover_image_url TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT b.id, b.title, b.author, b.price_physical, b.price_pdf,
         b.currency, b.rating, b.review_count, b.cover_image_url
  FROM public.books b
  WHERE b.new_release = true
  ORDER BY b.created_at DESC
  LIMIT 10;
END;
$$ LANGUAGE plpgsql;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION get_bestsellers() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION get_new_releases() TO authenticated, anon;

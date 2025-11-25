-- ========================================
-- 📚 KTABEK BOOKSTORE SEED DATA
-- ========================================

-- Insert Categories
INSERT INTO categories (id, name, name_ar, name_fr, slug, description, description_ar, description_fr, icon, color) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Fiction', 'خيال', 'Fiction', 'fiction', 'Novels, short stories, and imaginative literature', 'روايات وقصص قصيرة وأدب خيالي', 'Romans, nouvelles et littérature imaginative', '📚', 'from-blue-500 to-indigo-500'),
('550e8400-e29b-41d4-a716-446655440002', 'Science', 'علوم', 'Science', 'science', 'Scientific books and research publications', 'كتب علمية ومنشورات بحثية', 'Livres scientifiques et publications de recherche', '🔬', 'from-green-500 to-teal-500'),
('550e8400-e29b-41d4-a716-446655440003', 'History', 'تاريخ', 'Histoire', 'history', 'Historical accounts and biographical works', 'سرد تاريخي وأعمال سيرة ذاتية', 'Récits historiques et œuvres biographiques', '📜', 'from-yellow-500 to-orange-500'),
('550e8400-e29b-41d4-a716-446655440004', 'Technology', 'تكنولوجيا', 'Technologie', 'technology', 'Programming, AI, and technical guides', 'البرمجة والذكاء الاصطناعي والأدلة التقنية', 'Programmation, IA et guides techniques', '💻', 'from-purple-500 to-pink-500'),
('550e8400-e29b-41d4-a716-446655440005', 'Biography', 'سيرة ذاتية', 'Biographie', 'biography', 'Life stories of notable personalities', 'قصص حياة شخصيات بارزة', 'Histoires de vie de personnalités notables', '👤', 'from-red-500 to-rose-500'),
('550e8400-e29b-41d4-a716-446655440006', 'Philosophy', 'فلسفة', 'Philosophie', 'philosophy', 'Philosophical thoughts and theories', 'أفكار ونظريات فلسفية', 'Pensées et théories philosophiques', '🤔', 'from-indigo-500 to-purple-500');

-- Insert Books
INSERT INTO books (id, title, title_ar, title_fr, author, author_ar, author_fr, description, description_ar, description_fr, category_id, price, pdf_price, original_price, isbn, publisher, publish_date, pages, language, cover_image, rating, review_count, availability, stock_quantity, tags, featured, bestseller, new_release, discount_percentage) VALUES

-- Fiction Books
('650e8400-e29b-41d4-a716-446655440001', 'The Great Gatsby', 'غاتسبي العظيم', 'Le Grand Gatsby', 'F. Scott Fitzgerald', 'ف. سكوت فيتزجيرالد', 'F. Scott Fitzgerald', 'A classic American novel about the Jazz Age', 'رواية أمريكية كلاسيكية عن عصر الجاز', 'Un roman américain classique sur l''âge du jazz', '550e8400-e29b-41d4-a716-446655440001', 15.99, 9.99, 19.99, '978-0-7432-7356-5', 'Scribner', '1925-04-10', 180, 'en', '/images/books/great-gatsby.jpg', 4.5, 1250, 'in-stock', 50, ARRAY['classic', 'american', 'jazz-age'], true, true, false, 20),

('650e8400-e29b-41d4-a716-446655440002', 'To Kill a Mockingbird', 'لقتل طائر محاكي', 'Ne tirez pas sur l''oiseau moqueur', 'Harper Lee', 'هاربر لي', 'Harper Lee', 'A gripping tale of racial injustice and childhood innocence', 'حكاية مؤثرة عن الظلم العنصري وبراءة الطفولة', 'Un récit saisissant d''injustice raciale et d''innocence enfantine', '550e8400-e29b-41d4-a716-446655440001', 12.99, 7.99, 16.99, '978-0-06-112008-4', 'Harper Perennial', '1960-07-11', 281, 'en', '/images/books/mockingbird.jpg', 4.7, 2100, 'in-stock', 75, ARRAY['classic', 'social-justice', 'coming-of-age'], true, true, false, 25),

('650e8400-e29b-41d4-a716-446655440003', '1984', '1984', '1984', 'George Orwell', 'جورج أورويل', 'George Orwell', 'A dystopian social science fiction novel', 'رواية خيال علمي اجتماعي ديستوبي', 'Un roman de science-fiction sociale dystopique', '550e8400-e29b-41d4-a716-446655440001', 13.99, 8.99, 17.99, '978-0-452-28423-4', 'Signet Classics', '1949-06-08', 328, 'en', '/images/books/1984.jpg', 4.6, 1890, 'in-stock', 60, ARRAY['dystopian', 'political', 'classic'], true, true, false, 22),

-- Science Books
('650e8400-e29b-41d4-a716-446655440004', 'A Brief History of Time', 'تاريخ موجز للزمن', 'Une brève histoire du temps', 'Stephen Hawking', 'ستيفن هوكينغ', 'Stephen Hawking', 'A landmark volume in science writing', 'مجلد بارز في الكتابة العلمية', 'Un volume marquant dans l''écriture scientifique', '550e8400-e29b-41d4-a716-446655440002', 22.99, 14.99, 29.99, '978-0-553-38016-3', 'Bantam', '1988-04-01', 256, 'en', '/images/books/brief-history-time.jpg', 4.7, 890, 'in-stock', 40, ARRAY['physics', 'cosmology', 'popular-science'], true, true, false, 23),

('650e8400-e29b-41d4-a716-446655440005', 'The Origin of Species', 'أصل الأنواع', 'L''Origine des espèces', 'Charles Darwin', 'تشارلز داروين', 'Charles Darwin', 'The foundation of evolutionary biology', 'أساس علم الأحياء التطوري', 'Le fondement de la biologie évolutive', '550e8400-e29b-41d4-a716-446655440002', 18.99, 11.99, 24.99, '978-0-14-043205-1', 'Penguin Classics', '1859-11-24', 502, 'en', '/images/books/origin-species.jpg', 4.4, 567, 'in-stock', 30, ARRAY['evolution', 'biology', 'classic'], false, false, false, 24),

-- History Books
('650e8400-e29b-41d4-a716-446655440006', 'Sapiens', 'العاقل', 'Sapiens', 'Yuval Noah Harari', 'يوفال نوح هراري', 'Yuval Noah Harari', 'A brief history of humankind', 'تاريخ موجز للبشرية', 'Une brève histoire de l''humanité', '550e8400-e29b-41d4-a716-446655440003', 18.99, 12.99, 24.99, '978-0-06-231609-7', 'Harper', '2014-09-04', 443, 'en', '/images/books/sapiens.jpg', 4.6, 2100, 'in-stock', 80, ARRAY['anthropology', 'evolution', 'history'], true, true, false, 24),

('650e8400-e29b-41d4-a716-446655440007', 'The Guns of August', 'مدافع أغسطس', 'Les Canons d''août', 'Barbara Tuchman', 'باربرا توكمان', 'Barbara Tuchman', 'The outbreak of World War I', 'اندلاع الحرب العالمية الأولى', 'Le déclenchement de la Première Guerre mondiale', '550e8400-e29b-41d4-a716-446655440003', 16.99, 10.99, 21.99, '978-0-345-47609-8', 'Ballantine Books', '1962-01-01', 511, 'en', '/images/books/guns-august.jpg', 4.3, 445, 'in-stock', 25, ARRAY['world-war-1', 'military', 'history'], false, false, false, 23),

-- Technology Books
('650e8400-e29b-41d4-a716-446655440008', 'Clean Code', 'كود نظيف', 'Code propre', 'Robert C. Martin', 'روبرت سي مارتن', 'Robert C. Martin', 'A handbook of agile software craftsmanship', 'دليل لحرفية البرمجيات الرشيقة', 'Un manuel d''artisanat logiciel agile', '550e8400-e29b-41d4-a716-446655440004', 45.99, 29.99, 59.99, '978-0-13-235088-4', 'Prentice Hall', '2008-08-01', 464, 'en', '/images/books/clean-code.jpg', 4.8, 1567, 'in-stock', 35, ARRAY['programming', 'software-engineering', 'best-practices'], true, true, false, 23),

('650e8400-e29b-41d4-a716-446655440009', 'The Pragmatic Programmer', 'المبرمج العملي', 'Le Programmeur pragmatique', 'David Thomas, Andrew Hunt', 'ديفيد توماس، أندرو هانت', 'David Thomas, Andrew Hunt', 'Your journey to mastery', 'رحلتك إلى الإتقان', 'Votre voyage vers la maîtrise', '550e8400-e29b-41d4-a716-446655440004', 42.99, 27.99, 54.99, '978-0-20-161622-4', 'Addison-Wesley', '1999-10-30', 352, 'en', '/images/books/pragmatic-programmer.jpg', 4.7, 1234, 'in-stock', 28, ARRAY['programming', 'career', 'best-practices'], true, false, false, 22),

-- Biography Books
('650e8400-e29b-41d4-a716-446655440010', 'Steve Jobs', 'ستيف جوبز', 'Steve Jobs', 'Walter Isaacson', 'والتر إيزاكسون', 'Walter Isaacson', 'The exclusive biography of Apple co-founder', 'السيرة الذاتية الحصرية لمؤسس أبل المشارك', 'La biographie exclusive du co-fondateur d''Apple', '550e8400-e29b-41d4-a716-446655440005', 28.99, 18.99, 35.99, '978-1-45-116992-4', 'Simon & Schuster', '2011-10-24', 656, 'en', '/images/books/steve-jobs.jpg', 4.5, 987, 'in-stock', 45, ARRAY['biography', 'technology', 'business'], true, false, false, 19),

-- Philosophy Books
('650e8400-e29b-41d4-a716-446655440011', 'Meditations', 'تأملات', 'Méditations', 'Marcus Aurelius', 'ماركوس أوريليوس', 'Marc Aurèle', 'Timeless wisdom from a Roman emperor', 'حكمة خالدة من إمبراطور روماني', 'Sagesse intemporelle d''un empereur romain', '550e8400-e29b-41d4-a716-446655440006', 14.99, 9.99, 19.99, '978-0-14-044933-2', 'Penguin Classics', '180-01-01', 254, 'en', '/images/books/meditations.jpg', 4.6, 756, 'in-stock', 55, ARRAY['philosophy', 'stoicism', 'ancient'], false, true, false, 25),

('650e8400-e29b-41d4-a716-446655440012', 'The Republic', 'الجمهورية', 'La République', 'Plato', 'أفلاطون', 'Platon', 'A Socratic dialogue on justice and the ideal state', 'حوار سقراطي حول العدالة والدولة المثالية', 'Un dialogue socratique sur la justice et l''État idéal', '550e8400-e29b-41d4-a716-446655440006', 16.99, 10.99, 21.99, '978-0-14-044914-1', 'Penguin Classics', '380-01-01', 416, 'en', '/images/books/republic.jpg', 4.4, 623, 'in-stock', 40, ARRAY['philosophy', 'political-theory', 'ancient'], false, false, false, 23);

-- Insert some sample reviews
INSERT INTO reviews (book_id, user_id, rating, title, content, is_verified, is_approved) VALUES
('650e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 5, 'Timeless Classic', 'An absolutely brilliant portrayal of the American Dream and its disillusionment. Fitzgerald''s prose is beautiful and the characters are unforgettable.', true, true),
('650e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 4, 'Great Read', 'A must-read for anyone interested in American literature. The symbolism is rich and the story is compelling.', false, true),
('650e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', 5, 'Powerful and Moving', 'Harper Lee created a masterpiece that deals with serious social issues while maintaining hope and humanity.', true, true),
('650e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440002', 5, 'Mind-Blowing Science', 'Hawking makes complex physics accessible to everyone. This book changed how I think about the universe.', true, true),
('650e8400-e29b-41d4-a716-446655440008', '550e8400-e29b-41d4-a716-446655440001', 5, 'Essential for Developers', 'Every programmer should read this book. It will make you a better developer and help you write maintainable code.', true, true);

-- Update book ratings based on reviews (this will be handled by triggers in real implementation)
UPDATE books SET rating = 4.5, review_count = 2 WHERE id = '650e8400-e29b-41d4-a716-446655440001';
UPDATE books SET rating = 5.0, review_count = 1 WHERE id = '650e8400-e29b-41d4-a716-446655440002';
UPDATE books SET rating = 5.0, review_count = 1 WHERE id = '650e8400-e29b-41d4-a716-446655440004';
UPDATE books SET rating = 5.0, review_count = 1 WHERE id = '650e8400-e29b-41d4-a716-446655440008';

-- Insert sample admin user (this would typically be done through the application)
-- Note: In a real application, this would be handled by Supabase Auth
INSERT INTO profiles (id, name, email, role) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Admin User', 'admin@ktabek.com', 'admin'),
('550e8400-e29b-41d4-a716-446655440002', 'John Doe', 'john@example.com', 'user'),
('550e8400-e29b-41d4-a716-446655440003', 'Jane Smith', 'jane@example.com', 'user');

-- Insert sample orders
INSERT INTO orders (id, user_id, status, total, subtotal, tax_amount, shipping_amount, shipping_address, payment_status) VALUES
('750e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 'delivered', 41.97, 38.98, 2.99, 0.00, '{"street": "123 Main St", "city": "Cairo", "state": "Cairo", "zipCode": "11511", "country": "Egypt"}', 'paid'),
('750e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440003', 'processing', 28.99, 28.99, 0.00, 0.00, '{"street": "456 Oak Ave", "city": "Alexandria", "state": "Alexandria", "zipCode": "21500", "country": "Egypt"}', 'paid');

-- Insert order items
INSERT INTO order_items (order_id, book_id, quantity, price) VALUES
('750e8400-e29b-41d4-a716-446655440001', '650e8400-e29b-41d4-a716-446655440001', 1, 15.99),
('750e8400-e29b-41d4-a716-446655440001', '650e8400-e29b-41d4-a716-446655440002', 2, 12.99),
('750e8400-e29b-41d4-a716-446655440002', '650e8400-e29b-41d4-a716-446655440010', 1, 28.99);

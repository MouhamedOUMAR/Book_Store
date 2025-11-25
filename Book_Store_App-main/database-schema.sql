-- ========================================
-- 🗄️ KTABEK BOOK STORE DATABASE SCHEMA
-- ========================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ========================================
-- 👥 USERS TABLE
-- ========================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    preferences JSONB DEFAULT '{}',
    reading_history JSONB DEFAULT '[]',
    wishlist JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_created_at ON users(created_at);

-- ========================================
-- 🏷️ CATEGORIES TABLE
-- ========================================

CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    name_ar VARCHAR(255),
    name_fr VARCHAR(255),
    description TEXT,
    description_ar TEXT,
    description_fr TEXT,
    icon VARCHAR(50),
    color VARCHAR(7),
    image_url TEXT,
    parent_id UUID REFERENCES categories(id),
    featured BOOLEAN DEFAULT FALSE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categories indexes
CREATE INDEX idx_categories_name ON categories(name);
CREATE INDEX idx_categories_parent_id ON categories(parent_id);
CREATE INDEX idx_categories_featured ON categories(featured);
CREATE INDEX idx_categories_sort_order ON categories(sort_order);

-- ========================================
-- 📚 BOOKS TABLE
-- ========================================

CREATE TABLE books (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(500) NOT NULL,
    title_ar VARCHAR(500),
    title_fr VARCHAR(500),
    author VARCHAR(255) NOT NULL,
    author_ar VARCHAR(255),
    author_fr VARCHAR(255),
    description TEXT,
    description_ar TEXT,
    description_fr TEXT,
    category_id UUID NOT NULL REFERENCES categories(id),
    subcategory_id UUID REFERENCES categories(id),
    format VARCHAR(20) NOT NULL CHECK (format IN ('physical', 'pdf', 'both')),
    price_physical DECIMAL(10,2),
    price_pdf DECIMAL(10,2),
    currency VARCHAR(3) DEFAULT 'MRU',
    rating DECIMAL(3,2) DEFAULT 0,
    review_count INTEGER DEFAULT 0,
    isbn VARCHAR(20),
    publisher VARCHAR(255),
    publish_date DATE,
    pages INTEGER,
    language VARCHAR(2) NOT NULL CHECK (language IN ('en', 'ar', 'fr')),
    cover_image_url TEXT,
    sample_pages JSONB DEFAULT '[]',
    availability VARCHAR(20) DEFAULT 'in-stock' CHECK (availability IN ('in-stock', 'low-stock', 'out-of-stock')),
    stock_quantity INTEGER DEFAULT 0,
    tags TEXT[],
    featured BOOLEAN DEFAULT FALSE,
    bestseller BOOLEAN DEFAULT FALSE,
    new_release BOOLEAN DEFAULT FALSE,
    discount_percentage INTEGER DEFAULT 0,
    discount_valid_until DATE,
    views_count INTEGER DEFAULT 0,
    whatsapp_clicks INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Books indexes
CREATE INDEX idx_books_title ON books USING gin(to_tsvector('english', title));
CREATE INDEX idx_books_title_ar ON books USING gin(to_tsvector('arabic', title_ar));
CREATE INDEX idx_books_title_fr ON books USING gin(to_tsvector('french', title_fr));
CREATE INDEX idx_books_author ON books(author);
CREATE INDEX idx_books_category_id ON books(category_id);
CREATE INDEX idx_books_format ON books(format);
CREATE INDEX idx_books_availability ON books(availability);
CREATE INDEX idx_books_featured ON books(featured);
CREATE INDEX idx_books_bestseller ON books(bestseller);
CREATE INDEX idx_books_new_release ON books(new_release);
CREATE INDEX idx_books_rating ON books(rating);
CREATE INDEX idx_books_created_at ON books(created_at);
CREATE INDEX idx_books_price_physical ON books(price_physical);
CREATE INDEX idx_books_price_pdf ON books(price_pdf);

-- Full-text search index
CREATE INDEX idx_books_search ON books USING gin(
    to_tsvector('english', title || ' ' || author || ' ' || COALESCE(description, ''))
);

-- ========================================
-- ⭐ REVIEWS TABLE
-- ========================================

CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    helpful_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(book_id, user_id)
);

-- Reviews indexes
CREATE INDEX idx_reviews_book_id ON reviews(book_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_created_at ON reviews(created_at);

-- ========================================
-- 🛒 ORDERS TABLE
-- ========================================

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    contact_name VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(20) NOT NULL,
    contact_email VARCHAR(255),
    contact_address TEXT,
    total_amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'MRU',
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
    whatsapp_message TEXT,
    notes TEXT,
    estimated_delivery DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders indexes
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_orders_contact_phone ON orders(contact_phone);

-- ========================================
-- 📦 ORDER ITEMS TABLE
-- ========================================

CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(id),
    book_title VARCHAR(500) NOT NULL,
    format VARCHAR(20) NOT NULL CHECK (format IN ('physical', 'pdf')),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order items indexes
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_book_id ON order_items(book_id);

-- ========================================
-- 📱 WHATSAPP INTEGRATION TABLE
-- ========================================

CREATE TABLE whatsapp_integration (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone_number VARCHAR(20) NOT NULL,
    business_name VARCHAR(255) NOT NULL,
    default_message TEXT,
    templates JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- 📊 ANALYTICS TABLE
-- ========================================

CREATE TABLE book_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    views INTEGER DEFAULT 0,
    wishlist_adds INTEGER DEFAULT 0,
    whatsapp_clicks INTEGER DEFAULT 0,
    orders INTEGER DEFAULT 0,
    revenue DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(book_id, date)
);

-- Analytics indexes
CREATE INDEX idx_book_analytics_book_id ON book_analytics(book_id);
CREATE INDEX idx_book_analytics_date ON book_analytics(date);

-- ========================================
-- 🔐 ADMIN USERS TABLE
-- ========================================

CREATE TABLE admin_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    role VARCHAR(20) NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'moderator', 'editor')),
    permissions JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admin users indexes
CREATE INDEX idx_admin_users_user_id ON admin_users(user_id);
CREATE INDEX idx_admin_users_role ON admin_users(role);

-- ========================================
-- 🔄 TRIGGERS AND FUNCTIONS
-- ========================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Function to update book rating and review count
CREATE OR REPLACE FUNCTION update_book_rating()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE books 
        SET rating = (
            SELECT AVG(rating)::DECIMAL(3,2)
            FROM reviews 
            WHERE book_id = NEW.book_id
        ),
        review_count = (
            SELECT COUNT(*)
            FROM reviews 
            WHERE book_id = NEW.book_id
        )
        WHERE id = NEW.book_id;
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        UPDATE books 
        SET rating = (
            SELECT AVG(rating)::DECIMAL(3,2)
            FROM reviews 
            WHERE book_id = NEW.book_id
        ),
        review_count = (
            SELECT COUNT(*)
            FROM reviews 
            WHERE book_id = NEW.book_id
        )
        WHERE id = NEW.book_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE books 
        SET rating = (
            SELECT AVG(rating)::DECIMAL(3,2)
            FROM reviews 
            WHERE book_id = OLD.book_id
        ),
        review_count = (
            SELECT COUNT(*)
            FROM reviews 
            WHERE book_id = OLD.book_id
        )
        WHERE id = OLD.book_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ language 'plpgsql';

-- Function to update book stock
CREATE OR REPLACE FUNCTION update_book_stock()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE books 
        SET stock_quantity = stock_quantity - NEW.quantity
        WHERE id = NEW.book_id;
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        UPDATE books 
        SET stock_quantity = stock_quantity + OLD.quantity - NEW.quantity
        WHERE id = NEW.book_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE books 
        SET stock_quantity = stock_quantity + OLD.quantity
        WHERE id = OLD.book_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ language 'plpgsql';

-- ========================================
-- 🔄 APPLY TRIGGERS
-- ========================================

-- Updated at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_books_updated_at BEFORE UPDATE ON books FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_whatsapp_integration_updated_at BEFORE UPDATE ON whatsapp_integration FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_admin_users_updated_at BEFORE UPDATE ON admin_users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Rating update triggers
CREATE TRIGGER update_book_rating_trigger AFTER INSERT OR UPDATE OR DELETE ON reviews FOR EACH ROW EXECUTE FUNCTION update_book_rating();

-- Stock update triggers
CREATE TRIGGER update_book_stock_trigger AFTER INSERT OR UPDATE OR DELETE ON order_items FOR EACH ROW EXECUTE FUNCTION update_book_stock();

-- ========================================
-- 🌱 SAMPLE DATA INSERTION
-- ========================================

-- Insert default categories
INSERT INTO categories (name, name_ar, name_fr, description, icon, color, featured) VALUES
('Technology', 'التكنولوجيا', 'Technologie', 'Latest books on technology and innovation', '💻', '#3B82F6', true),
('Business', 'الأعمال', 'Affaires', 'Business strategy and entrepreneurship', '💼', '#10B981', true),
('Literature', 'الأدب', 'Littérature', 'Classic and contemporary literature', '📚', '#8B5CF6', false),
('Psychology', 'علم النفس', 'Psychologie', 'Understanding the human mind', '🧠', '#F59E0B', false),
('Science', 'العلوم', 'Science', 'Scientific discoveries and research', '🔬', '#EF4444', false);

-- Insert default WhatsApp integration
INSERT INTO whatsapp_integration (phone_number, business_name, default_message, templates) VALUES
('+222-12345678', 'Ktabek Book Store', 'Hello! I''m interested in learning more about your books.', 
'{"bookInquiry": "Hi! I''m interested in purchasing \"{bookTitle}\" by {author}. Can you tell me more about availability and pricing?", "orderConfirmation": "Hi! I''d like to confirm my order for {bookTitle}. Total: {price} {currency}. When can I expect delivery?", "bulkOrder": "Hi! I''d like to place a bulk order for multiple books. Can you help me with pricing and delivery options?", "generalInquiry": "Hello! I have a question about your book collection. Can you help me?"}');

-- ========================================
-- 🔒 ROW LEVEL SECURITY (RLS)
-- ========================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE book_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- ========================================
-- 📝 COMMENTS
-- ========================================

COMMENT ON TABLE users IS 'User accounts and profiles';
COMMENT ON TABLE categories IS 'Book categories and subcategories';
COMMENT ON TABLE books IS 'Book inventory and details';
COMMENT ON TABLE reviews IS 'User book reviews and ratings';
COMMENT ON TABLE orders IS 'Customer orders and contact information';
COMMENT ON TABLE order_items IS 'Individual items within orders';
COMMENT ON TABLE whatsapp_integration IS 'WhatsApp business integration settings';
COMMENT ON TABLE book_analytics IS 'Daily book performance metrics';
COMMENT ON TABLE admin_users IS 'Administrative user accounts';

-- ========================================
-- ✅ SCHEMA CREATION COMPLETE
-- ========================================

-- Display table information
SELECT 
    schemaname,
    tablename,
    tableowner
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename; 
#!/usr/bin/env node

/**
 * Initialize Sample Data for Ktabek Bookstore
 * 
 * This script adds sample data to your Supabase database
 * Run this after setting up your database schema
 */

const { createClient } = require('@supabase/supabase-js')
require('dotenv').config()

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env file')
  console.log('Please add:')
  console.log('VITE_SUPABASE_URL=your_supabase_url')
  console.log('VITE_SUPABASE_ANON_KEY=your_supabase_anon_key')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

const sampleCategories = [
  {
    name: 'Fiction',
    name_ar: 'خيال',
    name_fr: 'Fiction',
    slug: 'fiction',
    description: 'Novels, short stories, and imaginative literature',
    description_ar: 'روايات وقصص قصيرة وأدب خيالي',
    description_fr: 'Romans, nouvelles et littérature imaginative',
    icon: '📚',
    color: 'from-blue-500 to-indigo-500',
    featured: true
  },
  {
    name: 'Science',
    name_ar: 'علوم',
    name_fr: 'Science',
    slug: 'science',
    description: 'Scientific books and research publications',
    description_ar: 'كتب علمية ومنشورات بحثية',
    description_fr: 'Livres scientifiques et publications de recherche',
    icon: '🔬',
    color: 'from-green-500 to-teal-500',
    featured: true
  },
  {
    name: 'Technology',
    name_ar: 'تكنولوجيا',
    name_fr: 'Technologie',
    slug: 'technology',
    description: 'Programming, AI, and technical guides',
    description_ar: 'البرمجة والذكاء الاصطناعي والأدلة التقنية',
    description_fr: 'Programmation, IA et guides techniques',
    icon: '💻',
    color: 'from-purple-500 to-pink-500',
    featured: true
  }
]

const sampleBooks = [
  {
    title: 'The Great Gatsby',
    title_ar: 'غاتسبي العظيم',
    title_fr: 'Le Grand Gatsby',
    author: 'F. Scott Fitzgerald',
    description: 'A classic American novel about the Jazz Age',
    description_ar: 'رواية أمريكية كلاسيكية عن عصر الجاز',
    description_fr: 'Un roman américain classique sur l\'âge du jazz',
    price: 15.99,
    pdf_price: 9.99,
    isbn: '978-0-7432-7356-5',
    publisher: 'Scribner',
    publish_date: '1925-04-10',
    pages: 180,
    language: 'en',
    cover_image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop',
    rating: 4.5,
    review_count: 1250,
    availability: 'in-stock',
    stock_quantity: 50,
    tags: ['classic', 'american', 'jazz-age'],
    featured: true,
    bestseller: true,
    new_release: false
  },
  {
    title: 'Clean Code',
    title_ar: 'كود نظيف',
    title_fr: 'Code propre',
    author: 'Robert C. Martin',
    description: 'A handbook of agile software craftsmanship',
    description_ar: 'دليل لحرفية البرمجيات الرشيقة',
    description_fr: 'Un manuel d\'artisanat logiciel agile',
    price: 45.99,
    pdf_price: 29.99,
    isbn: '978-0-13-235088-4',
    publisher: 'Prentice Hall',
    publish_date: '2008-08-01',
    pages: 464,
    language: 'en',
    cover_image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=300&h=400&fit=crop',
    rating: 4.8,
    review_count: 1567,
    availability: 'in-stock',
    stock_quantity: 35,
    tags: ['programming', 'software-engineering', 'best-practices'],
    featured: true,
    bestseller: true,
    new_release: false
  },
  {
    title: 'A Brief History of Time',
    title_ar: 'تاريخ موجز للزمن',
    title_fr: 'Une brève histoire du temps',
    author: 'Stephen Hawking',
    description: 'A landmark volume in science writing',
    description_ar: 'مجلد بارز في الكتابة العلمية',
    description_fr: 'Un volume marquant dans l\'écriture scientifique',
    price: 22.99,
    pdf_price: 14.99,
    isbn: '978-0-553-38016-3',
    publisher: 'Bantam',
    publish_date: '1988-04-01',
    pages: 256,
    language: 'en',
    cover_image: 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=300&h=400&fit=crop',
    rating: 4.7,
    review_count: 890,
    availability: 'in-stock',
    stock_quantity: 40,
    tags: ['physics', 'cosmology', 'popular-science'],
    featured: true,
    bestseller: false,
    new_release: false
  }
]

async function initializeData() {
  console.log('🚀 Initializing sample data for Ktabek Bookstore...')

  try {
    // Insert categories
    console.log('📂 Adding categories...')
    const { data: categories, error: categoriesError } = await supabase
      .from('categories')
      .insert(sampleCategories)
      .select()

    if (categoriesError) {
      console.error('❌ Error adding categories:', categoriesError)
      return
    }

    console.log(`✅ Added ${categories.length} categories`)

    // Update books with category IDs
    const booksWithCategories = sampleBooks.map((book, index) => ({
      ...book,
      category_id: categories[index % categories.length].id
    }))

    // Insert books
    console.log('📚 Adding books...')
    const { data: books, error: booksError } = await supabase
      .from('books')
      .insert(booksWithCategories)
      .select()

    if (booksError) {
      console.error('❌ Error adding books:', booksError)
      return
    }

    console.log(`✅ Added ${books.length} books`)

    // Create a sample admin user profile (if not exists)
    console.log('👤 Checking admin profile...')
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', 'admin@ktabek.com')
      .single()

    if (!existingProfile) {
      const { error: profileError } = await supabase
        .from('profiles')
        .insert([{
          name: 'Admin User',
          email: 'admin@ktabek.com',
          role: 'admin'
        }])

      if (profileError) {
        console.log('ℹ️  Could not create admin profile (this is normal if using auth):', profileError.message)
      } else {
        console.log('✅ Created admin profile')
      }
    } else {
      console.log('✅ Admin profile already exists')
    }

    console.log('\n🎉 Sample data initialization complete!')
    console.log('\nYour database now contains:')
    console.log(`📂 ${categories.length} categories`)
    console.log(`📚 ${books.length} books`)
    console.log('\n🔗 You can now:')
    console.log('1. Visit your admin dashboard to see real data')
    console.log('2. Browse books on the main site')
    console.log('3. Add more books through the admin panel')

  } catch (error) {
    console.error('❌ Unexpected error:', error)
  }
}

// Run the initialization
initializeData().then(() => {
  console.log('\n✨ Done!')
  process.exit(0)
}).catch(error => {
  console.error('💥 Failed to initialize data:', error)
  process.exit(1)
})

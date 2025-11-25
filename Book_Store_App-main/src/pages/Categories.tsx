import { Link } from 'react-router-dom'
import Breadcrumbs from '../components/Breadcrumbs'
import { useCategories } from '../hooks/useCategories'
import {
  DynamicTranslation,
  TranslatedHeading,
  TranslatedParagraph,
  TranslatedButton
} from '../components/DynamicTranslation'

export default function Categories() {
  const { categories, loading, error } = useCategories()

  // Fallback categories for when database is not available
  const fallbackCategories = [
    {
      id: 'fiction',
      name: 'Fiction',
      name_ar: 'الخيال',
      name_fr: 'Fiction',
      description: 'Imaginative stories and novels that transport you to new worlds',
      description_ar: 'قصص خيالية وروايات تنقلك إلى عوالم جديدة',
      description_fr: 'Histoires imaginatives et romans qui vous transportent vers de nouveaux mondes',
      count: 120905,
      color: 'from-red-500 to-red-600',
      icon: '📚',
      featured: true,
      popularBooks: ['The Great Gatsby', 'To Kill a Mockingbird', '1984']
    },
    {
      id: 'science-fiction',
      name: 'Science Fiction',
      name_ar: 'الخيال العلمي',
      name_fr: 'Science-Fiction',
      description: 'Futuristic tales exploring technology, space, and human evolution',
      description_ar: 'حكايات مستقبلية تستكشف التكنولوجيا والفضاء والتطور البشري',
      description_fr: 'Contes futuristes explorant la technologie, l\'espace et l\'évolution humaine',
      count: 19665,
      color: 'from-blue-500 to-blue-600',
      icon: '🚀',
      featured: true,
      popularBooks: ['Dune', 'The Martian', 'Foundation']
    },
    {
      id: 'fantasy',
      name: 'Fantasy',
      name_ar: 'الفانتازيا',
      name_fr: 'Fantasy',
      description: 'Magical worlds filled with mythical creatures and epic adventures',
      description_ar: 'عوالم سحرية مليئة بالمخلوقات الأسطورية والمغامرات الملحمية',
      description_fr: 'Mondes magiques remplis de créatures mythiques et d\'aventures épiques',
      count: 13042,
      color: 'from-purple-500 to-purple-600',
      icon: '🐉',
      featured: true,
      popularBooks: ['The Hobbit', 'The Lord of the Rings', 'Harry Potter']
    },
    {
      id: 'biographies',
      name: 'Biographies',
      name_ar: 'السير الذاتية',
      name_fr: 'Biographies',
      description: 'Real stories of remarkable people who shaped our world',
      description_ar: 'قصص حقيقية لأشخاص استثنائيين شكلوا عالمنا',
      description_fr: 'Vraies histoires de personnes remarquables qui ont façonné notre monde',
      count: 26120,
      color: 'from-green-500 to-green-600',
      icon: '👤',
      featured: false,
      popularBooks: ['Steve Jobs', 'Einstein', 'Marie Curie']
    },
    {
      id: 'history',
      name: 'History',
      name_ar: 'التاريخ',
      name_fr: 'Histoire',
      description: 'Journey through time to understand our past and present',
      description_ar: 'رحلة عبر الزمن لفهم ماضينا وحاضرنا',
      description_fr: 'Voyage à travers le temps pour comprendre notre passé et présent',
      count: 2341132,
      color: 'from-yellow-500 to-yellow-600',
      icon: '🏛️',
      featured: true,
      popularBooks: ['Sapiens', 'Guns, Germs, and Steel', 'The Art of War']
    },
    {
      id: 'science',
      name: 'Science',
      name_ar: 'العلوم',
      name_fr: 'Science',
      description: 'Explore the mysteries of the universe and scientific discoveries',
      description_ar: 'استكشف أسرار الكون والاكتشافات العلمية',
      description_fr: 'Explorez les mystères de l\'univers et les découvertes scientifiques',
      count: 93137,
      color: 'from-indigo-500 to-indigo-600',
      icon: '🔬',
      featured: false,
      popularBooks: ['A Brief History of Time', 'The Selfish Gene', 'Cosmos']
    },
    {
      id: 'romance',
      name: 'Romance',
      name_ar: 'الرومانسية',
      name_fr: 'Romance',
      description: 'Love stories that capture the heart and soul',
      description_ar: 'قصص حب تمس القلب والروح',
      description_fr: 'Histoires d\'amour qui captent le cœur et l\'âme',
      count: 20128,
      color: 'from-pink-500 to-pink-600',
      icon: '💕',
      featured: false,
      popularBooks: ['Pride and Prejudice', 'Jane Eyre', 'Wuthering Heights']
    },
    {
      id: 'mystery',
      name: 'Mystery',
      name_ar: 'الغموض',
      name_fr: 'Mystère',
      description: 'Thrilling detective stories and suspenseful mysteries',
      description_ar: 'قصص بوليسية مثيرة وألغاز مشوقة',
      description_fr: 'Histoires de détectives passionnantes et mystères palpitants',
      count: 16158,
      color: 'from-gray-500 to-gray-600',
      icon: '🔍',
      featured: false,
      popularBooks: ['Sherlock Holmes', 'The Da Vinci Code', 'Gone Girl']
    },
    {
      id: 'children',
      name: 'Children',
      name_ar: 'الأطفال',
      name_fr: 'Enfants',
      description: 'Wonderful stories to inspire young minds and imaginations',
      description_ar: 'قصص رائعة لإلهام العقول الصغيرة والخيال',
      description_fr: 'Merveilleuses histoires pour inspirer les jeunes esprits et imaginations',
      count: 57199,
      color: 'from-orange-500 to-orange-600',
      icon: '🧸',
      featured: true,
      popularBooks: ['The Little Prince', 'Alice in Wonderland', 'Winnie the Pooh']
    },
    {
      id: 'textbooks',
      name: 'Textbooks',
      name_ar: 'الكتب المدرسية',
      name_fr: 'Manuels',
      description: 'Educational resources for students and lifelong learners',
      description_ar: 'موارد تعليمية للطلاب والمتعلمين مدى الحياة',
      description_fr: 'Ressources éducatives pour les étudiants et apprenants à vie',
      count: 35522,
      color: 'from-teal-500 to-teal-600',
      icon: '📖',
      featured: false,
      popularBooks: ['Calculus', 'Physics', 'Chemistry']
    },
    {
      id: 'religion',
      name: 'Religion',
      name_ar: 'الدين',
      name_fr: 'Religion',
      description: 'Sacred texts and spiritual wisdom from around the world',
      description_ar: 'نصوص مقدسة وحكمة روحية من جميع أنحاء العالم',
      description_fr: 'Textes sacrés et sagesse spirituelle du monde entier',
      count: 152001,
      color: 'from-amber-500 to-amber-600',
      icon: '⛪',
      featured: false,
      popularBooks: ['The Bible', 'The Quran', 'The Bhagavad Gita']
    },
    {
      id: 'music',
      name: 'Music',
      name_ar: 'الموسيقى',
      name_fr: 'Musique',
      description: 'Books about music theory, history, and great musicians',
      description_ar: 'كتب عن نظرية الموسيقى والتاريخ والموسيقيين العظماء',
      description_fr: 'Livres sur la théorie musicale, l\'histoire et les grands musiciens',
      count: 78805,
      color: 'from-cyan-500 to-cyan-600',
      icon: '🎵',
      featured: false,
      popularBooks: ['The Beatles', 'Mozart', 'Jazz History']
    }
  ]

  return (
    <div className="min-h-screen pt-16 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-slate-900 to-blue-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[{ label: 'Home', href: '/' }]}
            current="Categories"
            onDark
            className="mb-6"
          />
          <div className="text-center mb-16">
            <TranslatedHeading level={1} className="text-4xl md:text-6xl font-bold mb-6">
              <DynamicTranslation>Browse by</DynamicTranslation>
              <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                <DynamicTranslation>Category</DynamicTranslation>
              </span>
            </TranslatedHeading>
            <TranslatedParagraph className="text-xl text-slate-200 dark:text-gray-200 max-w-3xl mx-auto">
              <DynamicTranslation>Explore our vast collection organized by genre and subject matter. Find your next favorite book in any category that interests you.</DynamicTranslation>
            </TranslatedParagraph>
          </div>

          {/* Language Selector */}
          <div className="flex justify-center mb-12">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-2 border border-white/20">
              <div className="flex space-x-2">
                {[
                  { code: 'en', name: 'English', flag: '🇺🇸' },
                  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
                  { code: 'fr', name: 'Français', flag: '🇫🇷' }
                ].map((lang) => (
                  <button
                    key={lang.code}
                    className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 hover:bg-white/20"
                  >
                    <span className="mr-2">{lang.flag}</span>
                    {lang.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {[
              { number: '120,905', label: 'Total Books', icon: '📚' },
              { number: '12', label: 'Categories', icon: '📂' },
              { number: '100K+', label: 'Happy Readers', icon: '👥' },
              { number: '24/7', label: 'Available', icon: '🕐' }
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl mb-2">{stat.icon}</div>
                <div className="text-3xl font-bold text-white">{stat.number}</div>
                <div className="text-slate-200 dark:text-gray-200">
                  <DynamicTranslation>{stat.label}</DynamicTranslation>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-slate-900">
              Featured Categories
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Start your journey with our most popular and beloved categories
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {loading ? (
              // Loading skeleton
              Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl animate-pulse">
                  <div className="w-16 h-16 bg-gray-300 dark:bg-gray-700 rounded-2xl mb-6"></div>
                  <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded mb-3"></div>
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded mb-4"></div>
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
                </div>
              ))
            ) : error ? (
              <div className="col-span-full text-center py-8">
                <p className="text-red-600 dark:text-red-400">Error loading categories: {error}</p>
              </div>
            ) : (
              (categories.length > 0 ? categories : fallbackCategories).filter(cat => cat.featured).map((category, index) => (
              <div key={category.id} className="group relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-300"></div>
                <div className="relative bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 border border-slate-100 dark:border-gray-700">
                  <div className={`w-16 h-16 bg-gradient-to-r ${category.color} rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    {category.icon}
                  </div>

                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {category.name}
                  </h3>

                  <p className="text-slate-600 dark:text-gray-200 mb-6 leading-relaxed">
                    {category.description}
                  </p>

                  <div className="mb-6">
                    <div className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                      {category.count.toLocaleString()}
                    </div>
                    <div className="text-sm text-slate-600 dark:text-gray-300">Books Available</div>
                  </div>

                  <div className="mb-6">
                    <h4 className="font-semibold text-slate-700 dark:text-gray-200 mb-3">Popular Books:</h4>
                    <div className="space-y-1">
                      {category.popularBooks.map((book, bookIndex) => (
                        <div key={bookIndex} className="text-sm text-slate-600 dark:text-gray-300 flex items-center">
                          <div className="w-2 h-2 bg-blue-500 dark:bg-blue-400 rounded-full mr-2"></div>
                          {book}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <Link
                    to={`/books?category=${category.id}`}
                    className="inline-flex items-center justify-center w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <span>Explore {category.name}</span>
                    <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </Link>
                </div>
              </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* All Categories Grid */}
      <section className="py-20 bg-gradient-to-r from-slate-50 to-blue-50 dark:from-gray-800 dark:to-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-slate-900">
              All Categories
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Browse through all our categories to find exactly what you're looking for
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {loading ? (
              // Loading skeleton
              Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg animate-pulse">
                  <div className="w-12 h-12 bg-gray-300 dark:bg-gray-700 rounded-xl mb-4"></div>
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded mb-2"></div>
                  <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
                </div>
              ))
            ) : (
              (categories.length > 0 ? categories : fallbackCategories).map((category, index) => (
              <Link
                key={category.id}
                to={`/books?category=${category.id}`}
                className="group block bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border border-slate-100 dark:border-gray-700"
              >
                <div className={`w-12 h-12 bg-gradient-to-r ${category.color} rounded-xl flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  {category.icon}
                </div>

                <h3 className="font-bold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {category.name}
                </h3>

                <p className="text-sm text-slate-600 dark:text-gray-300 mb-4 line-clamp-2">
                  {category.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700">
                    {category.count.toLocaleString()} books
                  </span>
                  <svg className="w-5 h-5 text-slate-400 dark:text-gray-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
              </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Start Reading?
          </h2>
          <p className="text-xl mb-12 text-blue-100 max-w-2xl mx-auto">
            Choose a category that interests you and discover thousands of amazing books waiting to be read.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link
              to="/books"
              className="inline-flex items-center px-8 py-4 bg-white text-blue-600 rounded-xl font-bold text-lg shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 transition-all duration-300"
            >
              <span>Browse All Books</span>
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <Link
              to="/"
              className="px-8 py-4 border-2 border-white/30 text-white rounded-xl font-bold text-lg hover:bg-white/10 backdrop-blur-sm transition-all duration-300"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
} 
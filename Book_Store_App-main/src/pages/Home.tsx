import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { SearchAutocomplete } from '../components/SearchAutocomplete'
import { useFeaturedBooks, useBestsellers, useNewReleases } from '../hooks/useBooks'
import { useCategories } from '../hooks/useCategories'
import type { Book } from '../types'
import PageLayout from '../components/PageLayout'
import Section, { HeroSection, ContentSection } from '../components/Section'
import {
  DynamicTranslation,
  TranslatedHeading,
  TranslatedParagraph,
  TranslatedButton
} from '../components/DynamicTranslation'

export default function Home() {
  // Use custom hooks for data fetching
  const { books: featuredBooks, loading: featuredLoading } = useFeaturedBooks(6)
  const { books: bestsellers, loading: bestsellersLoading } = useBestsellers(6)
  const { books: newReleases, loading: newReleasesLoading } = useNewReleases(6)
  const { categories, loading: categoriesLoading } = useCategories()

  // Combine all books for search
  const allBooks = [...featuredBooks, ...bestsellers, ...newReleases]

  return (
    <div className="min-h-screen pt-16 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300">
      {/* Hero Section - Professional Style */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 dark:from-gray-900 dark:via-gray-800 dark:to-black text-white">
        {/* 3D Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-20 right-10 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl animate-float-delayed"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse-glow"></div>
        </div>
        
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium border border-white/20">
                <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                Discover Amazing Books
              </div>
              
              <TranslatedHeading level={1} className="text-5xl lg:text-7xl font-bold leading-tight">
                <DynamicTranslation>Your Gateway to</DynamicTranslation>
                <span className="block bg-gradient-to-r from-yellow-300 via-orange-300 to-red-300 bg-clip-text text-transparent">
                  <DynamicTranslation>Literary Excellence</DynamicTranslation>
                </span>
              </TranslatedHeading>

              <TranslatedParagraph className="text-xl text-slate-200 dark:text-gray-200 leading-relaxed max-w-2xl">
                Embark on a journey through curated collections, timeless classics, and contemporary masterpieces.
                Your digital sanctuary for discovering amazing books awaits.
              </TranslatedParagraph>

              {/* Hero Search */}
              <div className="max-w-xl">
                <SearchAutocomplete allBooks={allBooks} variant="hero" />
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/books"
                  className="group px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold text-lg shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 transition-all duration-300 flex items-center justify-center space-x-2"
                >
                  <DynamicTranslation>Explore Library</DynamicTranslation>
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>

                <Link
                  to="/categories"
                  className="px-8 py-4 border-2 border-white/30 text-white rounded-xl font-bold text-lg hover:bg-white/10 backdrop-blur-sm transition-all duration-300 text-center"
                >
                  <DynamicTranslation>Browse Categories</DynamicTranslation>
                </Link>
              </div>
              
              <div className="flex items-center space-x-6 text-sm text-slate-200 dark:text-gray-200">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <DynamicTranslation context="stats">10,000+ Books</DynamicTranslation>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <DynamicTranslation context="stats">Instant PDFs</DynamicTranslation>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 009.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <span>100K+ Readers</span>
                </div>
              </div>
            </div>
            
            {/* Right Content - 3D Book Stack */}
            <div className="relative">
              <div className="relative transform rotate-12 hover:rotate-0 transition-transform duration-500">
                {/* 3D Book Stack */}
                <div className="relative">
                  {/* Book 1 */}
                  <div className="absolute top-0 left-0 w-48 h-64 bg-gradient-to-br from-red-500 to-red-700 rounded-lg shadow-2xl transform rotate-12 hover:rotate-0 transition-all duration-300 hover:-translate-y-2">
                    <div className="p-4 text-white">
                      <div className="text-xs font-bold">FICTION</div>
                      <div className="text-sm mt-2">The Great Gatsby</div>
                    </div>
                  </div>
                  
                  {/* Book 2 */}
                  <div className="absolute top-4 left-8 w-48 h-64 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg shadow-2xl transform rotate-6 hover:rotate-0 transition-all duration-300 hover:-translate-y-2">
                    <div className="p-4 text-white">
                      <div className="text-xs font-bold">SCIENCE</div>
                      <div className="text-sm mt-2">Brief History of Time</div>
                    </div>
                  </div>
                  
                  {/* Book 3 */}
                  <div className="absolute top-8 left-16 w-48 h-64 bg-gradient-to-br from-green-500 to-green-700 rounded-lg shadow-2xl transform hover:rotate-0 transition-all duration-300 hover:-translate-y-2">
                    <div className="p-4 text-white">
                      <div className="text-xs font-bold">PHILOSOPHY</div>
                      <div className="text-sm mt-2">The Republic</div>
                    </div>
                  </div>
                  
                  {/* Book 4 */}
                  <div className="absolute top-12 left-24 w-48 h-64 bg-gradient-to-br from-purple-500 to-purple-700 rounded-lg shadow-2xl transform -rotate-6 hover:rotate-0 transition-all duration-300 hover:-translate-y-2">
                    <div className="p-4 text-white">
                      <div className="text-xs font-bold">HISTORY</div>
                      <div className="text-sm mt-2">Art of War</div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating Quote */}
              <div className="absolute -bottom-10 -right-10 bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 max-w-xs">
                <p className="text-slate-100 dark:text-gray-100 italic text-sm">
                  "A room without books is like a body without a soul."
                </p>
                <p className="text-slate-300 dark:text-gray-300 text-xs mt-2">— Cicero</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Category - Professional Grid */}
      <section className="py-20 bg-white dark:bg-gray-900 transition-colors duration-300">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <TranslatedHeading level={2} className="text-4xl md:text-5xl font-bold mb-6 text-slate-900 dark:text-white">
              Browse by Category
            </TranslatedHeading>
            <TranslatedParagraph className="text-xl text-slate-600 dark:text-gray-200 max-w-3xl mx-auto">
              Explore our diverse collection organized by genre and subject matter
            </TranslatedParagraph>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {[
              { name: 'Fiction', count: '120,905', color: 'from-red-500 to-red-600', icon: '📚' },
              { name: 'Science Fiction', count: '19,665', color: 'from-blue-500 to-blue-600', icon: '🚀' },
              { name: 'Fantasy', count: '13,042', color: 'from-purple-500 to-purple-600', icon: '🐉' },
              { name: 'Biographies', count: '26,120', color: 'from-green-500 to-green-600', icon: '👤' },
              { name: 'History', count: '2,341,132', color: 'from-yellow-500 to-yellow-600', icon: '🏛️' },
              { name: 'Science', count: '93,137', color: 'from-indigo-500 to-indigo-600', icon: '🔬' },
              { name: 'Romance', count: '20,128', color: 'from-pink-500 to-pink-600', icon: '💕' },
              { name: 'Mystery', count: '16,158', color: 'from-gray-500 to-gray-600', icon: '🔍' },
              { name: 'Children', count: '57,199', color: 'from-orange-500 to-orange-600', icon: '🧸' },
              { name: 'Textbooks', count: '35,522', color: 'from-blue-500 to-blue-600', icon: '📘' },
              { name: 'Religion', count: '152,001', color: 'from-yellow-500 to-yellow-600', icon: '🕌' },
              { name: 'Technology', count: '93,137', color: 'from-blue-500 to-blue-600', icon: '💻' },
            ].map((cat, idx) => (
              <Link key={idx} to="/categories" className="group">
                <div className={`relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br ${cat.color} text-white shadow-lg dark:shadow-2xl transform transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:hover:shadow-3xl`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="text-3xl">{cat.icon}</div>
                  </div>
                  <div className="text-2xl font-bold mb-2">
                    <DynamicTranslation context="category">{cat.name}</DynamicTranslation>
                  </div>
                  <div className="text-sm text-white/90 dark:text-white/80">
                    {cat.count} <DynamicTranslation context="stats">books</DynamicTranslation>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Books - Professional Carousel Style */}
      <section className="py-20 bg-gradient-to-r from-slate-50 to-blue-50 dark:from-gray-800 dark:to-gray-900 transition-colors duration-300">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <TranslatedHeading level={2} className="text-4xl md:text-5xl font-bold mb-6 text-slate-900 dark:text-white">
              Trending Books
            </TranslatedHeading>
            <TranslatedParagraph className="text-xl text-slate-600 dark:text-gray-200 max-w-3xl mx-auto">
              Discover what's popular and trending in our community
            </TranslatedParagraph>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredLoading ? (
              // Loading skeleton
              Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg animate-pulse">
                  <div className="w-full h-64 bg-gray-300 dark:bg-gray-700"></div>
                  <div className="p-6">
                    <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded mb-4"></div>
                    <div className="flex justify-between">
                      <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-16"></div>
                      <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-20"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              featuredBooks.slice(0, 4).map((book, index) => (
                <Link key={book.id} to={`/books/${book.id}`} className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                  <img
                    src={book.coverImage || `https://via.placeholder.com/300x400/667eea/ffffff?text=${encodeURIComponent(book.title)}`}
                    alt={`Book cover of ${book.title} by ${book.author}`}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="p-6">
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{book.title}</h3>
                    <p className="text-slate-600 dark:text-gray-200 mb-4">
                      <DynamicTranslation context="content">by</DynamicTranslation> {book.author}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="text-slate-900 dark:text-white font-bold">
                        ${book.price?.physical || book.price || 0}
                      </div>
                      <div className="flex items-center space-x-2">
                        {book.rating && (
                          <div className="flex items-center text-yellow-500">
                            <span className="text-sm">⭐ {book.rating}</span>
                          </div>
                        )}
                        <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-bold hover:shadow-lg transition-shadow">
                          <DynamicTranslation context="button">View Book</DynamicTranslation>
                        </button>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Stats Section - Professional Dashboard Style */}
      <section className="py-20 bg-slate-900 dark:bg-black text-white transition-colors duration-300">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <TranslatedHeading level={2} className="text-4xl md:text-5xl font-bold mb-6">
              Around the Library
            </TranslatedHeading>
            <TranslatedParagraph className="text-xl text-slate-200 dark:text-gray-200 max-w-3xl mx-auto">
              Here's what's happened over the last 28 days. More recent changes.
            </TranslatedParagraph>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { number: "37,203,156", label: "Unique Visitors", icon: "👥" },
              { number: "188,283", label: "New Members", icon: "🎉" },
              { number: "1,222,839", label: "Catalog Edits", icon: "✏️" },
              { number: "253,639", label: "eBooks Borrowed", icon: "📚" }
            ].map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  {stat.icon}
                </div>
                <div className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  {stat.number}
                </div>
                <div className="text-slate-200 dark:text-gray-200 font-medium">
                  <DynamicTranslation context="stats">{stat.label}</DynamicTranslation>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section - Professional Style */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <TranslatedHeading level={2} className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Start Your Reading Journey?
          </TranslatedHeading>
          <TranslatedParagraph className="text-xl mb-12 text-blue-100 max-w-2xl mx-auto">
            Join thousands of readers who have discovered their next favorite book with us.
          </TranslatedParagraph>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link
              to="/books"
              className="inline-flex items-center px-8 py-4 bg-white text-blue-600 rounded-xl font-bold text-lg shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 transition-all duration-300"
            >
              <DynamicTranslation context="button">Start Exploring</DynamicTranslation>
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <Link
              to="/categories"
              className="px-8 py-4 border-2 border-white/30 text-white rounded-xl font-bold text-lg hover:bg-white/10 backdrop-blur-sm transition-all duration-300"
            >
              <DynamicTranslation context="button">Browse Categories</DynamicTranslation>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
} 
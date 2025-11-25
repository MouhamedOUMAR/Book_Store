import { useParams, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { PriceDisplay } from '../components/PriceDisplay'
import { PricingTable } from '../components/PricingTable'
import { currencyManager, Price } from '../lib/currency'
import { useTranslationContent } from '../hooks/useTranslationContent'
import { BooksService } from '../lib/database'
import { generateMockBooks } from '../lib/data'
import { subscribeToRealtime, unsubscribeFromRealtime } from '../lib/supabase'
import AnimatedStars from '../components/AnimatedStars'
import { DynamicTranslation } from '../components/DynamicTranslation'

export default function BookDetail() {
  const { id } = useParams()
  const { t } = useTranslationContent()
  const [book, setBook] = useState<any | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    let isMounted = true
    let bookDetailSubscription: any = null

    const loadBook = async () => {
      try {
        if (id) {
          const dbBook = await BooksService.getBookById(String(id))
          if (isMounted && dbBook) {
            setBook({
              id: dbBook.id,
              title: dbBook.title,
              author: dbBook.author,
              description: dbBook.description,
              rating: dbBook.rating ?? 0,
              review_count: dbBook.reviewCount ?? 0,
              image_url: dbBook.coverImage,
              is_featured: dbBook.featured,
              is_bestseller: dbBook.bestseller,
              category_id: dbBook.category,
              pdf_url: dbBook.samplePages?.[0],
              pages: dbBook.pages,
              language: dbBook.language,
              format: dbBook.format,
              price: dbBook.price // Ensure price object is passed
            })

            // Set up real-time subscription for this specific book
            bookDetailSubscription = subscribeToRealtime('books', 'UPDATE', (payload: any) => {
              if (!isMounted) return
              if (payload.new.id === id) {
                console.log('Real-time update for current book received:', payload.new)
                setBook({
                  id: payload.new.id,
                  title: payload.new.title,
                  author: payload.new.author,
                  description: payload.new.description,
                  rating: payload.new.rating ?? 0,
                  review_count: payload.new.review_count ?? 0,
                  image_url: payload.new.cover_image_url,
                  is_featured: payload.new.featured,
                  is_bestseller: payload.new.bestseller,
                  category_id: payload.new.category,
                  pdf_url: payload.new.sample_pages?.[0],
                  pages: payload.new.pages,
                  language: payload.new.language,
                  format: payload.new.format,
                  price: payload.new.price // Ensure price object is passed
                })
              }
            });

            return
          }
        }
        const mocks = generateMockBooks()
        const fallback = mocks.find((b) => String(b.id) === String(id)) || mocks[0]
        if (isMounted) setBook({
          id: fallback.id,
          title: fallback.title,
          author: fallback.author,
          description: fallback.description,
          rating: fallback.rating ?? 0,
          review_count: fallback.reviewCount ?? 0,
          image_url: fallback.coverImage,
          is_featured: fallback.featured,
          is_bestseller: fallback.bestseller,
          category_id: fallback.category,
          pdf_url: fallback.samplePages?.[0],
          pages: fallback.pages,
          language: fallback.language,
          format: fallback.format,
          price: fallback.price // Ensure price object is passed
        })
      } catch (error) {
        console.error("Failed to fetch book from Supabase, falling back to mock data:", error);
        const mocks = generateMockBooks()
        const fallback = mocks.find((b) => String(b.id) === String(id)) || mocks[0]
        if (isMounted) setBook({
          id: fallback.id,
          title: fallback.title,
          author: fallback.author,
          description: fallback.description,
          rating: fallback.rating ?? 0,
          review_count: fallback.reviewCount ?? 0,
          image_url: fallback.coverImage,
          is_featured: fallback.featured,
          is_bestseller: fallback.bestseller,
          category_id: fallback.category,
          pdf_url: fallback.samplePages?.[0],
          pages: fallback.pages,
          language: fallback.language,
          format: fallback.format,
          price: fallback.price // Ensure price object is passed
        })
      }
    }
    loadBook()
    return () => {
      isMounted = false
      if (bookDetailSubscription) {
        unsubscribeFromRealtime(bookDetailSubscription)
      }
    }
  }, [id])

  // Create pricing tiers dynamically based on fetched book data
  const pricingTiers = []
  if (book) {
    if (book.price?.physical !== undefined) {
      pricingTiers.push({
        name: 'Physical Book',
        price: currencyManager.formatPrice({
          amount: book.price.physical,
          currency: book.price.currency
        } as Price, 'MRU') as any,
        features: [
          'High-quality hardcover edition',
          'Free shipping within Mauritania',
          'Beautiful cover design',
          'Perfect for collection',
          'Includes bookmark'
        ],
        isPopular: true,
        isRecommended: true
      })
    }
    if (book.price?.pdf !== undefined) {
      pricingTiers.push({
        name: 'PDF Download',
        price: currencyManager.formatPrice({
          amount: book.price.pdf,
          currency: book.price.currency,
          isOnSale: book.discount?.percentage ? true : false,
          originalAmount: book.discount?.percentage && book.price.pdf > 0
            ? Math.round(book.price.pdf / (1 - book.discount.percentage / 100))
            : undefined,
          discountType: book.discount?.percentage ? 'percentage' : undefined,
          discount: book.discount?.percentage
        } as Price, 'MRU') as any,
        features: [
          'Instant download after payment',
          'Read on any device',
          'Searchable text',
          'Environmentally friendly',
          'No shipping costs'
        ],
        isPopular: false,
        isRecommended: false
      })
    }
    // Add a premium bundle if both physical and PDF are available
    if (book.price?.physical !== undefined && book.price?.pdf !== undefined) {
      const bundlePrice = (book.price.physical ?? 0) + (book.price.pdf ?? 0)
      const bundleOriginalPrice = (book.originalPrice?.physical ?? 0) + (book.originalPrice?.pdf ?? 0)
      const discountPercentage = bundleOriginalPrice > 0 ? Math.round(((bundleOriginalPrice - bundlePrice) / bundleOriginalPrice) * 100) : 0;

      pricingTiers.push({
        name: 'Premium Bundle',
        price: currencyManager.formatPrice({
          amount: bundlePrice,
          currency: book.price.currency,
          isOnSale: discountPercentage > 0,
          originalAmount: bundleOriginalPrice,
          discountType: discountPercentage > 0 ? 'percentage' : undefined,
          discount: discountPercentage
        } as Price, 'MRU') as any,
        features: [
          'Physical book + PDF download',
          'Exclusive author notes',
          'Limited edition cover',
          'Free shipping included',
          'Digital extras included'
        ],
        isPopular: false,
        isRecommended: false
      })
    }
  }

  const handleTierSelect = (tier: any) => {
    console.log('Selected tier:', tier)
  }

  if (!book) {
    return (
      <div className="min-h-screen pt-16 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center text-slate-600">
          <DynamicTranslation>Loading book...</DynamicTranslation>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-16 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-8">
          <Link 
            to="/books"
            className="inline-flex items-center px-4 py-2 text-slate-600 hover:text-blue-600 transition-colors"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <DynamicTranslation>Back to Books</DynamicTranslation>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Book Image */}
          <div className="space-y-4">
            <div className="aspect-[3/4] overflow-hidden rounded-2xl border border-slate-200 shadow-lg">
              <img
                src={book.image_url}
                alt={book.title}
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Quick Price Display */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900 mb-3"><DynamicTranslation>Quick Order</DynamicTranslation></h3>
              <div className="space-y-3">
                {pricingTiers.slice(0, 2).map((tier, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <span className="font-medium text-slate-700">{tier.name}</span>
                    <PriceDisplay
                      price={tier.price}
                      variant="card"
                      size="sm"
                      showCurrency={true}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Book Details */}
          <div className="space-y-6">
            {/* Badges */}
            <div className="flex gap-2">
              {book.is_featured && (
                <span className="text-xs bg-blue-600 text-white px-3 py-1 rounded-full">
                  <DynamicTranslation>Featured</DynamicTranslation>
                </span>
              )}
              {book.is_bestseller && (
                <span className="text-xs bg-orange-500 text-white px-3 py-1 rounded-full">
                  <DynamicTranslation>Bestseller</DynamicTranslation>
                </span>
              )}
            </div>

            {/* Title and Author */}
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2 text-slate-900">
                {book.title}
              </h1>
              <p className="text-xl text-slate-600">
                <DynamicTranslation>by</DynamicTranslation> {book.author}
              </p>
            </div>

            {/* WhatsApp Contact Button */}
            <a 
              href={`https://wa.me/?text=${encodeURIComponent(currencyManager.createWhatsAppPriceMessage(pricingTiers.map(tier => tier.price), book.title))}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center space-x-3 px-8 py-4 bg-green-500 text-white rounded-xl font-bold text-lg shadow-xl hover:bg-green-600 hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300"
            >
              <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.04 2C7.03 2 3 6.03 3 11.04c0 1.95.61 3.76 1.64 5.23L3.12 21.36l5.31-1.4c1.4-.76 2.97-1.16 4.31-1.16 5.01 0 9.04-4.03 9.04-9.04S17.05 2 12.04 2zm0 16.12c-1.21 0-2.4-.33-3.43-.94l-.24-.14-2.52.66.67-2.46-.16-.25c-.68-1.07-1.04-2.33-1.04-3.66C5.04 7.18 8.18 4.04 12.04 4.04c3.81 0 6.91 3.1 6.91 6.91 0 3.81-3.1 6.91-6.91 6.91zm3.87-4.9c-.21-.11-.49-.24-.77-.38-.28-.14-1.63-.81-1.88-.9-.25-.09-.43-.11-.61.11s-.7 1.1-.85 1.3-.29.24-.54.09c-1.34-.54-2.49-1.47-3.49-3.19-.19-.3-.02-.46.13-.61.13-.13.29-.34.43-.52.14-.19.19-.32.28-.49.09-.17.05-.33-.02-.49s-.61-1.46-.83-1.99c-.22-.52-.44-.45-.61-.46-.14-.02-.3-.02-.46-.02-.21 0-.55.08-.83.33-.29.25-1.1.1-1.34-.35-.24-.44-.8-1.94-.43-2.68.37-.73 1.01-.9 1.37-.9.36 0 .77.02 1.18.05.41.03 1.07-.37 1.58.94s1.78 4.31 1.88 4.54.1.37.05.62-.23.49-.49.77z" />
              </svg>
              <span><DynamicTranslation>Order via WhatsApp</DynamicTranslation></span>
            </a>

            {book.pdf_url && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="w-full flex items-center justify-center space-x-3 px-8 py-4 bg-blue-600 text-white rounded-xl font-bold text-lg shadow-xl hover:bg-blue-700 hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 mt-4"
              >
                <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm-1 7V3.5L18.5 9H13z" />
                </svg>
                <span><DynamicTranslation>Preview PDF</DynamicTranslation></span>
              </button>
            )}

            {/* Rating */}
            <div className="flex items-center gap-2">
              <AnimatedStars rating={book.rating} size="md" />
              <span className="text-slate-600">{book.rating}</span>
              <span className="text-slate-400">({book.review_count} <DynamicTranslation>reviews</DynamicTranslation>)</span>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2"><DynamicTranslation>Description</DynamicTranslation></h3>
              <p className="text-slate-600 leading-relaxed">
                {book.description}
              </p>
            </div>

            {/* Book Details */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-3 rounded-lg">
                <span className="text-sm text-slate-500"><DynamicTranslation>Category</DynamicTranslation></span>
                <p className="font-medium text-slate-900">Fiction</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg">
                <span className="text-sm text-slate-500"><DynamicTranslation>Pages</DynamicTranslation></span>
                <p className="font-medium text-slate-900">{book.pages}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg">
                <span className="text-sm text-slate-500"><DynamicTranslation>Language</DynamicTranslation></span>
                <p className="font-medium text-slate-900">{book.language}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg">
                <span className="text-sm text-slate-500"><DynamicTranslation>Format</DynamicTranslation></span>
                <p className="font-medium text-slate-900">
                  {book.format === 'physical' ? <DynamicTranslation>Physical Book</DynamicTranslation> :
                   book.format === 'pdf' ? <DynamicTranslation>PDF Download</DynamicTranslation> :
                   <DynamicTranslation>Unknown</DynamicTranslation>}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Pricing Section */}
        <div className="mt-16">
          <PricingTable
            bookTitle={book.title}
            pricingTiers={pricingTiers.map(tier => ({...tier, price: tier.price}))}
            onSelectTier={handleTierSelect}
            showWhatsApp={true}
          />
        </div>

        {/* Reviews Section */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-slate-900 mb-8">Customer Reviews</h2>
          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="text-center text-slate-500">
              <p>Reviews will be displayed here</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 
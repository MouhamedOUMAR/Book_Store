import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BooksService } from '../lib/database'
import { generateMockBooks } from '../lib/data'
import { subscribeToRealtime, unsubscribeFromRealtime } from '../lib/supabase'
import BookFlipCard from '../components/BookFlipCard'
import PriceRangeSlider from '../components/PriceRangeSlider'
import {
  DynamicTranslation,
  TranslatedHeading,
  TranslatedParagraph,
  TranslatedButton
} from '../components/DynamicTranslation'

export default function Books() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategories, setSelectedCategories] = useState<string>('all') // Change to array for multi-select
  const [sortBy, setSortBy] = useState('popularity')
  const [viewMode, setViewMode] = useState('grid')
  const [books, setBooks] = useState<any[]>([])
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(10000);
  const [availableAuthors, setAvailableAuthors] = useState<string[]>([]);
  const [selectedAuthors, setSelectedAuthors] = useState<string[]>([]);
  const [availablePublishers, setAvailablePublishers] = useState<string[]>([]);
  const [selectedPublishers, setSelectedPublishers] = useState<string[]>([]);
  const [selectedFormat, setSelectedFormat] = useState<string>('all'); // 'all', 'physical', 'pdf'
  const [presetName, setPresetName] = useState('');
  const [savedPresets, setSavedPresets] = useState<{ name: string; filters: any }[]>([]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    let isMounted = true
    let bookSubscription: any = null

    // Load saved presets from local storage on component mount
    const storedPresets = localStorage.getItem('bookFilterPresets');
    if (storedPresets) {
      setSavedPresets(JSON.parse(storedPresets));
    }

    const loadBooks = async () => {
      try {
        const dbBooks = await BooksService.getBooks()
        if (!isMounted) return
        const mapped = dbBooks.map((b: any) => ({
          id: b.id,
          title: b.title,
          author: b.author,
          category: b.category || 'general',
          image: b.coverImage,
          rating: b.rating ?? 0,
          price: { physical: b.price_physical, pdf: b.price_pdf, currency: b.currency },
          originalPrice: { physical: b.original_price_physical, pdf: b.original_price_pdf, currency: b.currency },
          status: b.availability === 'in-stock' ? 'Available' : 'Checked Out',
          description: b.description,
          pages: b.pages,
          language: b.language,
          format: b.format,
          year: b.publishDate ? new Date(b.publishDate).getFullYear() : undefined,
          pdf_url: b.samplePages?.[0] // Ensure pdf_url is mapped
        }))
        setBooks(mapped)

        // Set initial min/max prices based on fetched books
        if (mapped.length > 0) {
          const allPrices = mapped.flatMap(book => [
            book.price.physical,
            book.price.pdf
          ]).filter(price => price !== undefined && price !== null);
          const currentMin = Math.floor(Math.min(...allPrices as number[]));
          const currentMax = Math.ceil(Math.max(...allPrices as number[]));
          setMinPrice(currentMin);
          setMaxPrice(currentMax);

          // Extract unique authors and publishers
          const uniqueAuthors = Array.from(new Set(mapped.map(book => book.author))).sort();
          const uniquePublishers = Array.from(new Set(mapped.map(book => book.publisher))).sort(); // Assuming publisher exists in data
          setAvailableAuthors(uniqueAuthors);
          setAvailablePublishers(uniquePublishers);
        }

        // Set up real-time subscription for updates to any book
        bookSubscription = subscribeToRealtime('books', '*', (payload: any) => {
          if (!isMounted) return
          console.log('Real-time update received:', payload)
          // Re-fetch all books or update specific book in state
          // For simplicity, we re-fetch all books on any change. 
          // For a large dataset, a more granular update logic would be needed.
          loadBooks(); 
        });

      } catch (error) {
        console.error("Failed to fetch books from Supabase, falling back to mock data:", error);
        const mocks = generateMockBooks()
        if (!isMounted) return
        const mapped = mocks.map((b: any) => ({
          id: b.id,
          title: b.title,
          author: b.author,
          category: b.category || 'general',
          image: b.coverImage,
          rating: b.rating ?? 0,
          price: { physical: b.price_physical, pdf: b.price_pdf, currency: b.currency },
          originalPrice: { physical: b.original_price_physical, pdf: b.original_price_pdf, currency: b.currency },
          status: b.availability === 'in-stock' ? 'Available' : 'Checked Out',
          description: b.description,
          pages: b.pages,
          language: b.language,
          format: b.format,
          year: b.publishDate ? new Date(b.publishDate).getFullYear() : undefined,
          pdf_url: b.samplePages?.[0] // Ensure pdf_url is mapped
        }))
        setBooks(mapped)

        // Set initial min/max prices based on mock books
        if (mapped.length > 0) {
          const allPrices = mapped.flatMap(book => [
            book.price.physical,
            book.price.pdf
          ]).filter(price => price !== undefined && price !== null);
          const currentMin = Math.floor(Math.min(...allPrices as number[]));
          const currentMax = Math.ceil(Math.max(...allPrices as number[]));
          setMinPrice(currentMin);
          setMaxPrice(currentMax);

          // Extract unique authors and publishers from mock data
          const uniqueAuthors = Array.from(new Set(mapped.map(book => book.author))).sort();
          const uniquePublishers = Array.from(new Set(mapped.map(book => book.publisher))).sort();
          setAvailableAuthors(uniqueAuthors);
          setAvailablePublishers(uniquePublishers);
        }
      }
    }

    loadBooks()
    return () => {
      isMounted = false
      if (bookSubscription) {
        unsubscribeFromRealtime(bookSubscription)
      }
    }
  }, [])

  const handleSavePreset = () => {
    if (presetName.trim() === '') return;
    const newPreset = {
      name: presetName,
      filters: {
        searchTerm,
        selectedCategories,
        minPrice,
        maxPrice,
        selectedAuthors,
        selectedPublishers,
        selectedFormat,
      },
    };
    const updatedPresets = [...savedPresets, newPreset];
    setSavedPresets(updatedPresets);
    localStorage.setItem('bookFilterPresets', JSON.stringify(updatedPresets));
    setPresetName(''); // Clear the input
  };

  const handleLoadPreset = (preset: any) => {
    setSearchTerm(preset.filters.searchTerm);
    setSelectedCategories(preset.filters.selectedCategories);
    setMinPrice(preset.filters.minPrice);
    setMaxPrice(preset.filters.maxPrice);
    setSelectedAuthors(preset.filters.selectedAuthors);
    setSelectedPublishers(preset.filters.selectedPublishers);
    setSelectedFormat(preset.filters.selectedFormat);
  };

  const handleDeletePreset = (nameToDelete: string) => {
    const updatedPresets = savedPresets.filter(preset => preset.name !== nameToDelete);
    setSavedPresets(updatedPresets);
    localStorage.setItem('bookFilterPresets', JSON.stringify(updatedPresets));
  };

  const categories = [
    { id: 'all', name: 'All Categories', count: 120905 },
    { id: 'fiction', name: 'Fiction', count: 45678 },
    { id: 'science-fiction', name: 'Science Fiction', count: 19665 },
    { id: 'fantasy', name: 'Fantasy', count: 13042 },
    { id: 'biographies', name: 'Biographies', count: 26120 },
    { id: 'history', name: 'History', count: 34132 },
    { id: 'science', name: 'Science', count: 93137 },
    { id: 'romance', name: 'Romance', count: 20128 },
    { id: 'mystery', name: 'Mystery', count: 16158 },
    { id: 'children', name: 'Children', count: 57199 },
    { id: 'textbooks', name: 'Textbooks', count: 35522 },
    { id: 'religion', name: 'Religion', count: 152001 }
  ]

  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         book.author.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategories === 'all' || (Array.isArray(selectedCategories) && selectedCategories.includes(book.category))
    const bookPrice = book.price.physical ?? book.price.pdf ?? 0;
    const matchesPrice = bookPrice >= minPrice && bookPrice <= maxPrice;
    const matchesAuthor = selectedAuthors.length === 0 || selectedAuthors.includes(book.author);
    const matchesPublisher = selectedPublishers.length === 0 || selectedPublishers.includes(book.publisher); // Assuming book.publisher exists
    const matchesFormat = selectedFormat === 'all' || book.format === selectedFormat;

    return matchesSearch && matchesCategory && matchesPrice && matchesAuthor && matchesPublisher && matchesFormat;
  })

  return (
    <div className="min-h-screen pt-16 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-slate-900 to-blue-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <TranslatedHeading level={1} className="text-4xl md:text-6xl font-bold mb-6">
              <DynamicTranslation>Discover Your Next</DynamicTranslation>
              <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                <DynamicTranslation>Great Read</DynamicTranslation>
              </span>
            </TranslatedHeading>
            <TranslatedParagraph className="text-xl text-slate-200 dark:text-gray-200 max-w-3xl mx-auto">
              <DynamicTranslation>Browse through our extensive collection of books, from timeless classics to contemporary masterpieces</DynamicTranslation>
            </TranslatedParagraph>
          </div>

          {/* Search Bar - Professional Style */}
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="w-6 h-6 text-slate-400 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search for books, authors, or subjects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                <button className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200">
                  <DynamicTranslation>Search</DynamicTranslation>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters and Results */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Mobile Filter Toggle */}
          <div className="lg:hidden mb-6">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-slate-200 dark:border-gray-700 min-h-[44px]"
              aria-expanded={showMobileFilters}
              aria-controls="mobile-filters"
            >
              <span className="font-semibold text-slate-700 dark:text-white"><DynamicTranslation>Filters</DynamicTranslation></span>
              <svg
                className={`w-5 h-5 transition-transform ${showMobileFilters ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          <div className="grid lg:grid-cols-4 gap-8">
            {/* Sidebar Filters */}
            <div className={`lg:col-span-1 ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
              <div id="mobile-filters" className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 sticky top-24 max-h-screen overflow-y-auto border border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6"><DynamicTranslation>Filters</DynamicTranslation></h3>
                
                {/* Category Filter */}
                <div className="mb-8">
                  <h4 className="font-semibold text-slate-700 dark:text-gray-200 mb-4"><DynamicTranslation>Categories</DynamicTranslation></h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {categories.map((category) => (
                      <label key={category.id} className="flex items-center justify-between cursor-pointer group">
                        <div className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            name="category"
                            value={category.id}
                            checked={Array.isArray(selectedCategories) ? selectedCategories.includes(category.id) : selectedCategories === category.id}
                            onChange={(e) => {
                              const { value, checked } = e.target;
                              if (checked) {
                                setSelectedCategories(prev => {
                                  if (prev === 'all') {
                                    return [value];
                                  } else if (Array.isArray(prev)) {
                                    return [...prev, value];
                                  } else {
                                    return [prev, value];
                                  }
                                });
                              } else {
                                setSelectedCategories(prev => {
                                  if (Array.isArray(prev)) {
                                    const newSelection = prev.filter(cat => cat !== value);
                                    return newSelection.length > 0 ? newSelection : 'all';
                                  } else {
                                    return 'all';
                                  }
                                });
                              }
                            }}
                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-slate-700 group-hover:text-blue-600 transition-colors">
                            {category.name}
                          </span>
                        </div>
                        <span className="text-sm text-slate-600 dark:text-gray-300 bg-slate-100 dark:bg-gray-700 px-2 py-1 rounded-full">
                          {category.count.toLocaleString()}
                        </span>
                      </label>
                    ))}
                  </div>

                  {/* Selected Categories as Chips */}
                  {selectedCategories !== 'all' && ( Array.isArray(selectedCategories) && selectedCategories.length > 0) && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {(selectedCategories as string[]).map((categoryChip) => {
                        const categoryName = categories.find(cat => cat.id === categoryChip)?.name || categoryChip;
                        return (
                          <span
                            key={categoryChip}
                            className="flex items-center space-x-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 text-sm font-medium px-3 py-1 rounded-full cursor-pointer"
                            onClick={() => {
                              setSelectedCategories(prev => {
                                const newSelection = (prev as string[]).filter(cat => cat !== categoryChip);
                                return newSelection.length > 0 ? newSelection : 'all';
                              });
                            }}
                          >
                            <span>{categoryName}</span>
                            <svg className="w-3 h-3 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </span>
                        );
                      })}
                      <button
                        onClick={() => setSelectedCategories('all')}
                        className="text-blue-600 dark:text-blue-400 text-sm ml-2 hover:underline"
                      >
                        <DynamicTranslation>Clear All</DynamicTranslation>
                      </button>
                    </div>
                  )}
                </div>

                {/* Author Filter */}
                <div className="mb-8">
                  <h4 className="font-semibold text-slate-700 mb-4"><DynamicTranslation>Authors</DynamicTranslation></h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {availableAuthors.map((author) => (
                      <label key={author} className="flex items-center space-x-3 cursor-pointer">
                        <input
                          type="checkbox"
                          value={author}
                          checked={selectedAuthors.includes(author)}
                          onChange={(e) => {
                            const { value, checked } = e.target;
                            setSelectedAuthors(prev => 
                              checked ? [...prev, value] : prev.filter(a => a !== value)
                            );
                          }}
                          className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-slate-700 hover:text-blue-600 transition-colors">{author}</span>
                      </label>
                    ))}
                  </div>
                  {selectedAuthors.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {selectedAuthors.map((authorChip) => (
                        <span
                          key={authorChip}
                          className="flex items-center space-x-1 bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full cursor-pointer"
                          onClick={() => setSelectedAuthors(prev => prev.filter(a => a !== authorChip))}
                        >
                          <span>{authorChip}</span>
                          <svg className="w-3 h-3 text-blue-600 hover:text-blue-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </span>
                      ))}
                      <button
                        onClick={() => setSelectedAuthors([])}
                        className="text-blue-600 text-sm ml-2 hover:underline"
                      >
                        <DynamicTranslation>Clear All</DynamicTranslation>
                      </button>
                    </div>
                  )}
                </div>

                {/* Publisher Filter */}
                <div className="mb-8">
                  <h4 className="font-semibold text-slate-700 mb-4"><DynamicTranslation>Publishers</DynamicTranslation></h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {availablePublishers.map((publisher) => (
                      <label key={publisher} className="flex items-center space-x-3 cursor-pointer">
                        <input
                          type="checkbox"
                          value={publisher}
                          checked={selectedPublishers.includes(publisher)}
                          onChange={(e) => {
                            const { value, checked } = e.target;
                            setSelectedPublishers(prev => 
                              checked ? [...prev, value] : prev.filter(p => p !== value)
                            );
                          }}
                          className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-slate-700 hover:text-blue-600 transition-colors">{publisher}</span>
                      </label>
                    ))}
                  </div>
                  {selectedPublishers.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {selectedPublishers.map((publisherChip) => (
                        <span
                          key={publisherChip}
                          className="flex items-center space-x-1 bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full cursor-pointer"
                          onClick={() => setSelectedPublishers(prev => prev.filter(p => p !== publisherChip))}
                        >
                          <span>{publisherChip}</span>
                          <svg className="w-3 h-3 text-blue-600 hover:text-blue-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </span>
                      ))}
                      <button
                        onClick={() => setSelectedPublishers([])}
                        className="text-blue-600 text-sm ml-2 hover:underline"
                      >
                        <DynamicTranslation>Clear All</DynamicTranslation>
                      </button>
                    </div>
                  )}
                </div>

                {/* Format Filter */}
                <div className="mb-8">
                  <h4 className="font-semibold text-slate-700 mb-4"><DynamicTranslation>Format</DynamicTranslation></h4>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        name="format"
                        value="all"
                        checked={selectedFormat === 'all'}
                        onChange={(e) => setSelectedFormat(e.target.value)}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500"
                      />
                      <span className="text-slate-700 hover:text-blue-600 transition-colors"><DynamicTranslation>All Formats</DynamicTranslation></span>
                    </label>
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        name="format"
                        value="physical"
                        checked={selectedFormat === 'physical'}
                        onChange={(e) => setSelectedFormat(e.target.value)}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500"
                      />
                      <span className="text-slate-700 hover:text-blue-600 transition-colors"><DynamicTranslation>Physical Books</DynamicTranslation></span>
                    </label>
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        name="format"
                        value="pdf"
                        checked={selectedFormat === 'pdf'}
                        onChange={(e) => setSelectedFormat(e.target.value)}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500"
                      />
                      <span className="text-slate-700 hover:text-blue-600 transition-colors"><DynamicTranslation>PDF Downloads</DynamicTranslation></span>
                    </label>
                  </div>
                </div>

                {/* Price Range Filter */}
                <div className="mb-8">
                  <h4 className="font-semibold text-slate-700 mb-4"><DynamicTranslation>Price Range</DynamicTranslation></h4>
                  <PriceRangeSlider 
                    min={0}
                    max={10000} // Assuming a max price for the slider, adjust as needed
                    initialMin={minPrice}
                    initialMax={maxPrice}
                    onChange={(newMin, newMax) => { setMinPrice(newMin); setMaxPrice(newMax); }}
                  />
                </div>

                {/* Sort Options */}
                <div className="mb-8">
                  <h4 className="font-semibold text-slate-700 mb-4">Sort By</h4>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full p-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="popularity">Popularity</option>
                    <option value="rating">Rating</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                  </select>
                </div>

                {/* View Mode */}
                <div className="mb-8">
                  <h4 className="font-semibold text-slate-700 mb-4">View Mode</h4>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-3 rounded-xl transition-all duration-200 ${
                        viewMode === 'grid'
                          ? 'bg-blue-600 text-white shadow-lg'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-3 rounded-xl transition-all duration-200 ${
                        viewMode === 'list'
                          ? 'bg-blue-600 text-white shadow-lg'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="border-t border-slate-200 pt-6">
                  <h4 className="font-semibold text-slate-700 mb-4">Quick Stats</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Total Books</span>
                      <span className="font-semibold text-slate-900">120,905</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Available Now</span>
                      <span className="font-semibold text-green-600">98,432</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Checked Out</span>
                      <span className="font-semibold text-orange-600">22,473</span>
                    </div>
                  </div>
                </div>

                {/* Saved Filter Presets */}
                <div className="border-t border-slate-200 pt-6 mt-8">
                  <h4 className="font-semibold text-slate-700 mb-4">Saved Presets</h4>
                  <div className="flex flex-col gap-3">
                    <input
                      type="text"
                      placeholder="New preset name"
                      value={presetName}
                      onChange={(e) => setPresetName(e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={handleSavePreset}
                      className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Save Current Filters
                    </button>
                    {savedPresets.length > 0 ? (
                      <ul className="space-y-2 mt-4">
                        {savedPresets.map((preset) => (
                          <li key={preset.name} className="flex items-center justify-between bg-slate-50 p-3 rounded-lg">
                            <span className="text-slate-700 font-medium cursor-pointer hover:text-blue-600 transition-colors"
                              onClick={() => handleLoadPreset(preset)}
                            >
                              {preset.name}
                            </span>
                            <button
                              onClick={() => handleDeletePreset(preset.name)}
                              className="text-red-500 hover:text-red-700 transition-colors"
                              aria-label={`Delete ${preset.name} preset`}
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-600 dark:text-gray-300 text-center mt-4">No saved presets yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Results */}
            <div className="lg:col-span-3">
              {/* Results Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">
                    {filteredBooks.length} Books Found
                  </h2>
                  <p className="text-slate-600">
                    Showing results for "{searchTerm || 'all books'}"
                  </p>
                </div>
                <div className="flex items-center space-x-4 mt-4 sm:mt-0">
                  <span className="text-sm text-slate-600 dark:text-gray-300">Results per page:</span>
                  <select className="p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option>12</option>
                    <option>24</option>
                    <option>48</option>
                  </select>
                </div>
              </div>

              {/* Books Grid/List */}
              <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6' : 'space-y-6'}>
                {filteredBooks.map((book) => (
                  <BookFlipCard key={book.id} book={book} viewMode={viewMode} />
                ))}
              </div>

              {/* Pagination */}
              <div className="flex justify-center mt-12">
                <nav className="flex items-center space-x-2">
                  <button className="px-4 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    Previous
                  </button>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg">1</button>
                  <button className="px-4 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">2</button>
                  <button className="px-4 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">3</button>
                  <span className="px-4 py-2 text-slate-600 dark:text-gray-300">...</span>
                  <button className="px-4 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">10</button>
                  <button className="px-4 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    Next
                  </button>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
} 
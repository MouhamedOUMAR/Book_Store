import React, { memo, useState } from 'react'
import { Link } from 'react-router-dom'
import AnimatedStars from './AnimatedStars'
import { currencyManager, Price } from '../lib/currency'
import BookPreviewModal from './BookPreviewModal'
import { DynamicTranslation, TranslatedButton } from './DynamicTranslation'

interface BookFlipCardProps {
  book: { 
    id: string | number;
    title: string;
    author: string;
    image: string;
    rating: number;
    price: { physical?: number; pdf?: number; currency: string };
    originalPrice?: { physical?: number; pdf?: number; currency: string };
    status: string;
    description: string;
    pages: number;
    language: string;
    format: string;
    year?: number;
    pdf_url?: string; // Add pdf_url to book type
  };
  viewMode: 'grid' | 'list';
}

const BookFlipCard: React.FC<BookFlipCardProps> = memo(({ book, viewMode }) => {
  const isListMode = viewMode === 'list';
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => {
    if (book.pdf_url) {
      setIsModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  // Determine the price to display and its format
  const displayPrice: Price = book.price.physical !== undefined
    ? { amount: book.price.physical, currency: book.price.currency as any }
    : { amount: book.price.pdf!, currency: book.price.currency as any };

  const originalDisplayPrice: Price | undefined = book.originalPrice?.physical !== undefined
    ? { amount: book.originalPrice.physical, currency: book.originalPrice.currency as any }
    : book.originalPrice?.pdf !== undefined
    ? { amount: book.originalPrice.pdf, currency: book.originalPrice.currency as any }
    : undefined;

  const formattedPrice = currencyManager.formatPrice(displayPrice, 'MRU');
  const formattedOriginalPrice = originalDisplayPrice ? currencyManager.formatPrice(originalDisplayPrice, 'MRU') : undefined;

  return (
    <div className={`group relative bg-transparent rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 transform-gpu ${isListMode ? 'flex' : ''}`}>
      <div className={`relative w-full h-full transform-style-preserve-3d transition-transform duration-700 group-hover:rotate-y-180`}>
        {/* Front of the card */}
        <div className={`absolute w-full h-full backface-hidden ${isListMode ? 'flex-shrink-0 w-32' : ''}`}>
          <Link to={`/books/${book.id}`}>
            <img
              src={book.image}
              alt={`Cover of ${book.title} by ${book.author}`}
              className={`${isListMode ? 'w-full h-48' : 'w-full h-64'} object-cover transition-transform duration-300`}
              loading="lazy"
            />
          </Link>
          <div className="absolute top-4 right-4">
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              book.status === 'Read' ? 'bg-green-500 text-white' :
              book.status === 'Borrow' ? 'bg-blue-500 text-white' :
              'bg-orange-500 text-white'
            }`}>
              {book.status}
            </span>
          </div>
          {(formattedOriginalPrice && formattedPrice.isDiscounted) && (
            <div className="absolute top-4 left-4">
              <span className="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-full">
                {formattedPrice.discountPercentage} OFF
              </span>
            </div>
          )}
          {/* Book Info - Front */}
          {!isListMode && (
            <div className="p-6">
              <h3 className="font-bold text-lg text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
                {book.title}
              </h3>
              <p className="text-slate-600 mb-3">by {book.author}</p>
              <div className="flex items-center justify-between mb-4">
                <AnimatedStars rating={book.rating} size="sm" />
                <span className="text-sm text-slate-500 ml-1">({book.rating})</span>
                <div className="text-right">
                  {formattedPrice.isDiscounted ? (
                    <div>
                      <span className="text-lg font-bold text-slate-900">{formattedPrice.formatted}</span>
                      <span className="text-sm text-slate-500 line-through ml-2">{formattedOriginalPrice?.formatted}</span>
                    </div>
                  ) : (
                    <span className="text-lg font-bold text-slate-900">{formattedPrice.formatted}</span>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 text-sm text-slate-500">
                  <span>{book.pages} pages</span>
                  <span>{book.language}</span>
                  <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-full">{book.format === 'physical' ? 'Physical' : book.format === 'pdf' ? 'PDF' : 'Both'}</span>
                </div>
                <Link to={`/books/${book.id}`} className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200">
                  {book.status === 'Read' ? 'Read Now' : 'Get Book'}
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Back of the card */}
        <div className={`absolute w-full h-full rotate-y-180 backface-hidden bg-gradient-to-br from-slate-800 to-slate-900 text-white p-6 rounded-2xl flex flex-col justify-between ${isListMode ? 'flex-shrink-0 w-32' : ''}`}>
          <div>
            <h3 className="font-bold text-lg mb-2 truncate">
              {book.title}
            </h3>
            <p className="text-slate-300 text-sm mb-4">by {book.author}</p>
            <p className="text-slate-400 text-xs line-clamp-6">
              {book.description}
            </p>
          </div>
          <div className="mt-4 flex flex-col items-start">
            <span className="text-xs text-slate-500 mb-1">Quick Info:</span>
            <p className="text-sm text-white">
              <DynamicTranslation context="content">Pages</DynamicTranslation>: {book.pages} | <DynamicTranslation context="content">Language</DynamicTranslation>: {book.language}
            </p>
            <p className="text-sm text-white">
              <DynamicTranslation context="content">Format</DynamicTranslation>: {book.format === 'physical' ? <DynamicTranslation context="content">Physical</DynamicTranslation> : book.format === 'pdf' ? 'PDF' : <DynamicTranslation context="content">Both</DynamicTranslation>} | <DynamicTranslation context="content">Year</DynamicTranslation>: {book.year}
            </p>
            {book.pdf_url && (
              <button
                onClick={handleOpenModal}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                <DynamicTranslation context="button">Preview PDF</DynamicTranslation>
              </button>
            )}
            <Link to={`/books/${book.id}`} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
              <DynamicTranslation context="button">View Details</DynamicTranslation>
            </Link>
          </div>
        </div>

        {/* List view content (always visible, not part of flip) */}
        {isListMode && (
          <div className="p-6 flex-1">
            <Link to={`/books/${book.id}`} className="block">
              <h3 className="font-bold text-lg text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
                {book.title}
              </h3>
            </Link>
            <p className="text-slate-600 mb-3">by {book.author}</p>
            
            <div className="flex items-center justify-between mb-4">
              <AnimatedStars rating={book.rating} size="sm" />
              <span className="text-sm text-slate-500 ml-1">({book.rating})</span>
              <div className="text-right">
                {formattedPrice.isDiscounted ? (
                  <div>
                    <span className="text-lg font-bold text-slate-900">{formattedPrice.formatted}</span>
                    <span className="text-sm text-slate-500 line-through ml-2">{formattedOriginalPrice?.formatted}</span>
                  </div>
                ) : (
                  <span className="text-lg font-bold text-slate-900">{formattedPrice.formatted}</span>
                )}
              </div>
            </div>
            
            <p className="text-slate-600 text-sm mb-4 line-clamp-2">
              {book.description}
            </p>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4 text-sm text-slate-500">
                <span>{book.pages} pages</span>
                <span>{book.language}</span>
                <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-full">{book.format === 'physical' ? 'Physical' : book.format === 'pdf' ? 'PDF' : 'Both'}</span>
              </div>
              <Link to={`/books/${book.id}`} className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200">
                {book.status === 'Read' ? 'Read Now' : 'Get Book'}
              </Link>
            </div>
          </div>
        )}
      </div>
      {book.pdf_url && (
        <BookPreviewModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          pdfUrl={book.pdf_url}
          title={book.title}
        />
      )}
    </div>
  );
});

export default BookFlipCard;
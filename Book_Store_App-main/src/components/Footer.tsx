import { Link } from 'react-router-dom'
import { DynamicTranslation, TranslatedHeading } from './DynamicTranslation'

export default function Footer() {
  return (
    <footer className="bg-slate-900 dark:bg-black text-white border-t border-slate-800 dark:border-gray-800 transition-colors duration-300">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <span className="text-xl font-bold text-white">
                Ktabek
              </span>
            </Link>
            <p className="text-sm text-slate-300 dark:text-gray-400">
              <DynamicTranslation>Your cozy corner for discovering amazing books. Browse curated collections, buy physical copies or instant PDFs.</DynamicTranslation>
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <TranslatedHeading level={3} className="font-semibold text-white"><DynamicTranslation>Quick Links</DynamicTranslation></TranslatedHeading>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="text-slate-300 hover:text-white transition-colors">
                  <DynamicTranslation>Home</DynamicTranslation>
                </Link>
              </li>
              <li>
                <Link to="/categories" className="text-slate-300 hover:text-white transition-colors">
                  <DynamicTranslation>Categories</DynamicTranslation>
                </Link>
              </li>
              <li>
                <Link to="/books" className="text-slate-300 hover:text-white transition-colors">
                  <DynamicTranslation>All Books</DynamicTranslation>
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <TranslatedHeading level={3} className="font-semibold text-white"><DynamicTranslation>Support</DynamicTranslation></TranslatedHeading>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/help" className="text-slate-300 hover:text-white transition-colors">
                  <DynamicTranslation>Help Center</DynamicTranslation>
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-300 hover:text-white transition-colors">
                  <DynamicTranslation>Contact Us</DynamicTranslation>
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-slate-300 hover:text-white transition-colors">
                  <DynamicTranslation>FAQ</DynamicTranslation>
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h3 className="font-semibold text-white"><DynamicTranslation>Legal</DynamicTranslation></h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/privacy" className="text-slate-300 hover:text-white transition-colors">
                  <DynamicTranslation>Privacy Policy</DynamicTranslation>
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-slate-300 hover:text-white transition-colors">
                  <DynamicTranslation>Terms of Service</DynamicTranslation>
                </Link>
              </li>
              <li>
                <Link to="/cookies" className="text-slate-300 hover:text-white transition-colors">
                  <DynamicTranslation>Cookie Policy</DynamicTranslation>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
          <p className="text-sm text-slate-300">
            <DynamicTranslation>© 2025 Ktabek. All rights reserved.</DynamicTranslation>
          </p>
          <p className="text-sm text-slate-300 flex items-center space-x-1">
            <span><DynamicTranslation>Made with</DynamicTranslation></span>
            <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
            </svg>
            <span><DynamicTranslation>, by Progre Technology for book lovers</DynamicTranslation></span>
          </p>
        </div>
      </div>
    </footer>
  )
} 
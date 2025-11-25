import React from 'react'
import { Link } from 'react-router-dom'
import type { Category } from '../types'

interface MegaMenuProps {
	categories: Category[]
	open: boolean
	onClose?: () => void
	className?: string
}

export const MegaMenu: React.FC<MegaMenuProps> = ({ categories, open, onClose, className = '' }) => {
	if (!open) return null

	return (
		<div
			className={`fixed left-0 right-0 top-16 z-40 border-t border-gray-200 dark:border-gray-700 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md shadow-2xl ${className}`}
			onMouseLeave={onClose}
		>
			<div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
				<div className="mb-4 flex items-center justify-between">
					<h3 className="text-sm font-semibold text-slate-700 dark:text-gray-300">Browse categories</h3>
					<Link to="/categories" className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300">
						Browse all →
					</Link>
				</div>
				<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
					{categories.slice(0, 12).map((cat) => (
						<Link
							key={cat.id}
							to={`/books?category=${cat.id}`}
							className="group block p-4 rounded-xl border border-slate-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-lg transition-all duration-200 bg-white dark:bg-gray-800"
						>
							<div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${cat.color || 'from-blue-500 to-indigo-500'} flex items-center justify-center text-lg mb-3`}>
								<span>{cat.icon || '📚'}</span>
							</div>
							<div className="font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
								{cat.name}
							</div>
							<div className="text-sm text-slate-500 dark:text-gray-400 line-clamp-2 mt-1">
								{cat.description}
							</div>
							<div className="mt-3 text-xs text-slate-400 dark:text-gray-500">
								{(cat as any).count ? (cat as any).count.toLocaleString() : ''} books
							</div>
						</Link>
					))}
				</div>
			</div>
		</div>
	)
}

export default MegaMenu 
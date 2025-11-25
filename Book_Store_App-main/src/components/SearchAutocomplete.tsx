import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Book } from '../types'
import { searchBooks } from '../lib/data'
import { useTranslationContent } from '../hooks/useTranslationContent'
import { DynamicTranslation } from './DynamicTranslation'

interface SearchAutocompleteProps {
	allBooks: Book[]
	placeholder?: string
	onSearch?: (query: string) => void
	className?: string
	variant?: 'header' | 'hero'
}

export const SearchAutocomplete: React.FC<SearchAutocompleteProps> = ({ allBooks, placeholder, onSearch, className = '', variant = 'header' }) => {
	const [query, setQuery] = useState('')
	const [open, setOpen] = useState(false)
	const [highlightIndex, setHighlightIndex] = useState(0)
	const containerRef = useRef<HTMLDivElement>(null)
	const listboxId = useRef(`search-suggestions-${Math.random().toString(36).slice(2)}`).current
	const navigate = useNavigate()
	const { t } = useTranslationContent()

	const effectivePlaceholder = placeholder || t('search.placeholder', 'Search for books, authors, or subjects...')
	const searchLabel = t('search.cta', 'Search')
	const seeAllLabel = t('search.seeAll', 'See all results')
	const noImage = 'https://via.placeholder.com/80x112/EEF2FF/475569?text=Book'

	const suggestions = useMemo(() => {
		if (!query.trim()) return []
		return searchBooks(allBooks, query).slice(0, 8)
	}, [allBooks, query])

	useEffect(() => {
		const onClickOutside = (e: MouseEvent) => {
			if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
				setOpen(false)
			}
		}
		document.addEventListener('mousedown', onClickOutside)
		return () => document.removeEventListener('mousedown', onClickOutside)
	}, [])

	const submitSearch = (value?: string) => {
		const q = (value ?? query).trim()
		if (!q) return
		onSearch?.(q)
		setOpen(false)
		navigate(`/books?search=${encodeURIComponent(q)}`)
	}

	const inputBase = variant === 'hero'
		? 'bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-slate-300'
		: 'bg-white/95 border border-slate-200 text-slate-900 placeholder-slate-400'

	return (
		<div className={`relative ${className}`} ref={containerRef}>
			<div className="relative" role="combobox" aria-expanded={open} aria-owns={listboxId} aria-haspopup="listbox">
				<input
					type="text"
					value={query}
					onChange={(e) => {
						setQuery(e.target.value)
						setOpen(true)
					}}
					onFocus={() => setOpen(true)}
					placeholder={effectivePlaceholder}
					className={`w-full pl-12 pr-28 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm ${inputBase}`}
					onKeyDown={(e) => {
						if (e.key === 'Escape') {
							setOpen(false)
							return
						}
						if (!open) return
						if (e.key === 'ArrowDown') {
							e.preventDefault()
							setHighlightIndex((i) => Math.min(i + 1, Math.max(suggestions.length - 1, 0)))
						}
						if (e.key === 'ArrowUp') {
							e.preventDefault()
							setHighlightIndex((i) => Math.max(i - 1, 0))
						}
						if (e.key === 'Enter') {
							e.preventDefault()
							if (suggestions[highlightIndex]) {
								navigate(`/books/${suggestions[highlightIndex].id}`)
								setOpen(false)
							} else {
								submitSearch()
							}
						}
					}}
				/>
				<div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
					<svg className={variant === 'hero' ? 'w-6 h-6 text-slate-200' : 'w-6 h-6 text-slate-400'} fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
					</svg>
				</div>
				{/* Clear button */}
				{query && (
					<button
						onClick={() => setQuery('')}
						className={`absolute inset-y-0 right-20 flex items-center px-2 ${variant === 'hero' ? 'text-white/80 hover:text-white' : 'text-slate-500 hover:text-slate-700'}`}
						aria-label="Clear search"
					>
						×
					</button>
				)}
				<button onClick={() => submitSearch()} className="absolute inset-y-0 right-0 pr-2 flex items-center">
					<span className={`px-4 py-2 rounded-lg font-medium ${variant === 'hero' ? 'bg-white/15 text-white border border-white/20 hover:bg-white/20' : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-md'}`}>
						<DynamicTranslation context="button">{searchLabel}</DynamicTranslation>
					</span>
				</button>
			</div>

			{open && (
				<div id={listboxId} role="listbox" className={`absolute z-50 mt-2 w-full rounded-xl shadow-2xl overflow-hidden ${variant === 'hero' ? 'bg-white/95 backdrop-blur-md border border-white/30' : 'bg-white border border-slate-200'}`}>
					{suggestions.length > 0 ? (
						<ul className="max-h-80 overflow-y-auto">
							{suggestions.map((s, idx) => (
								<li key={s.id} role="option" aria-selected={highlightIndex === idx}>
									<button
										onMouseEnter={() => setHighlightIndex(idx)}
										onClick={() => {
											navigate(`/books/${s.id}`)
											setOpen(false)
										}}
										className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-blue-50 ${highlightIndex === idx ? 'bg-blue-50' : ''}`}
									>
										<img src={(s as any).image || noImage} alt="" className="w-10 h-14 object-cover rounded shadow-sm" />
										<div className="min-w-0">
											<div className="font-medium text-slate-900 truncate">{s.title}</div>
											<div className="text-sm text-slate-500 truncate">{s.author}</div>
										</div>
									</button>
								</li>
							))}
						</ul>
					) : (
						<div className="px-4 py-6 text-center text-sm text-slate-500">{t('search.noResults', 'No results found')}</div>
					)}
					<div className={`flex items-center justify-between px-4 py-3 ${variant === 'hero' ? 'bg-white/80' : 'bg-slate-50'} border-t ${variant === 'hero' ? 'border-white/70' : 'border-slate-200'}`}>
						<div className="text-xs text-slate-500">{suggestions.length} {t('search.results', 'results')}</div>
						<button onClick={() => submitSearch()} className="text-sm font-medium text-blue-600 hover:text-blue-700">{seeAllLabel} →</button>
					</div>
				</div>
			)}
		</div>
	)
}

export default SearchAutocomplete 
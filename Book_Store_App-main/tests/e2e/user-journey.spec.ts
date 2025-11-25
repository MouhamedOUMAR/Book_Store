import { test, expect } from '@playwright/test'

test.describe('User Journey E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the home page before each test
    await page.goto('http://localhost:8083')
  })

  test('complete user journey: browse books and view details', async ({ page }) => {
    // 1. Verify home page loads
    await expect(page.locator('h1')).toContainText('Welcome to Ktabek')
    await expect(page.locator('text=Your Gateway to Knowledge')).toBeVisible()

    // 2. Navigate to books page
    await page.click('text=All Books')
    await expect(page.locator('h1')).toContainText('All Books')
    await expect(page.locator('text=Discover Your Next Great Read')).toBeVisible()

    // 3. Search for a book
    const searchInput = page.locator('input[placeholder*="Search"]')
    await searchInput.fill('fiction')
    await page.waitForTimeout(1000) // Wait for search results

    // 4. Filter by category
    await page.click('text=Fiction')
    await page.waitForTimeout(500)

    // 5. Click on a book card to view details
    const firstBook = page.locator('.book-card').first()
    await expect(firstBook).toBeVisible()
    await firstBook.click()

    // 6. Verify book detail page
    await expect(page.locator('.book-detail')).toBeVisible()
    await expect(page.locator('button:has-text("Add to Cart")')).toBeVisible()
    await expect(page.locator('button:has-text("Add to Wishlist")')).toBeVisible()
  })

  test('navigation and theme switching', async ({ page }) => {
    // 1. Test navigation between pages
    await page.click('text=Book Categories')
    await expect(page.locator('h1')).toContainText('Browse by Category')

    // 2. Test mega menu
    await page.hover('text=Book Categories')
    await expect(page.locator('text=Browse categories')).toBeVisible()

    // 3. Test theme toggle
    const themeToggle = page.locator('[aria-label="Toggle theme"]')
    await themeToggle.click()
    
    // Verify dark mode is applied
    await expect(page.locator('html')).toHaveClass(/dark/)

    // Toggle back to light mode
    await themeToggle.click()
    await expect(page.locator('html')).not.toHaveClass(/dark/)
  })

  test('mobile responsive navigation', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })

    // 1. Verify mobile menu button is visible
    const mobileMenuButton = page.locator('button[aria-label="Open menu"]')
    await expect(mobileMenuButton).toBeVisible()

    // 2. Open mobile menu
    await mobileMenuButton.click()
    await expect(page.locator('text=Home')).toBeVisible()
    await expect(page.locator('text=All Books')).toBeVisible()

    // 3. Navigate using mobile menu
    await page.click('text=All Books')
    await expect(page.locator('h1')).toContainText('All Books')
  })

  test('book filtering and sorting', async ({ page }) => {
    // Navigate to books page
    await page.click('text=All Books')

    // 1. Test category filtering
    await page.click('text=Science')
    await page.waitForTimeout(500)
    
    // Verify filter is applied
    const activeFilter = page.locator('.filter-chip.active')
    await expect(activeFilter).toContainText('Science')

    // 2. Test sorting
    const sortSelect = page.locator('select[aria-label="Sort books"]')
    await sortSelect.selectOption('price-asc')
    await page.waitForTimeout(500)

    // 3. Test price range filter
    const minPriceInput = page.locator('input[aria-label="Min Price"]')
    const maxPriceInput = page.locator('input[aria-label="Max Price"]')
    
    await minPriceInput.fill('10')
    await maxPriceInput.fill('30')
    await page.waitForTimeout(500)

    // 4. Clear all filters
    await page.click('text=Clear All')
    await page.waitForTimeout(500)
    
    // Verify filters are cleared
    await expect(page.locator('.filter-chip.active')).toHaveCount(0)
  })

  test('search functionality', async ({ page }) => {
    // Navigate to books page
    await page.click('text=All Books')

    // 1. Test search by title
    const searchInput = page.locator('input[placeholder*="Search"]')
    await searchInput.fill('Great Gatsby')
    await page.waitForTimeout(1000)

    // Verify search results
    const bookCards = page.locator('.book-card')
    await expect(bookCards).toHaveCount(1)
    await expect(bookCards.first()).toContainText('Great Gatsby')

    // 2. Test search by author
    await searchInput.clear()
    await searchInput.fill('Stephen Hawking')
    await page.waitForTimeout(1000)

    await expect(bookCards.first()).toContainText('Hawking')

    // 3. Test no results
    await searchInput.clear()
    await searchInput.fill('NonexistentBook')
    await page.waitForTimeout(1000)

    await expect(page.locator('text=No books found')).toBeVisible()
    await expect(page.locator('text=Try adjusting your search')).toBeVisible()
  })

  test('categories page functionality', async ({ page }) => {
    // Navigate to categories page
    await page.click('text=Book Categories')

    // 1. Verify categories are displayed
    await expect(page.locator('.category-card')).toHaveCount.greaterThan(0)

    // 2. Click on a category
    const fictionCategory = page.locator('.category-card:has-text("Fiction")').first()
    await fictionCategory.click()

    // 3. Verify navigation to filtered books page
    await expect(page.url()).toContain('/books?category=')
    await expect(page.locator('.filter-chip.active')).toContainText('Fiction')
  })

  test('accessibility features', async ({ page }) => {
    // 1. Test keyboard navigation
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')

    // 2. Test focus management
    const focusedElement = page.locator(':focus')
    await expect(focusedElement).toBeVisible()

    // 3. Test ARIA labels
    const themeToggle = page.locator('[aria-label="Toggle theme"]')
    await expect(themeToggle).toBeVisible()

    const searchInput = page.locator('[aria-label*="Search"]')
    await expect(searchInput).toBeVisible()
  })

  test('error handling', async ({ page }) => {
    // 1. Test 404 page
    await page.goto('http://localhost:8083/non-existent-page')
    await expect(page.locator('text=Page Not Found')).toBeVisible()
    await expect(page.locator('text=Go back to home')).toBeVisible()

    // 2. Test navigation back to home from 404
    await page.click('text=Go back to home')
    await expect(page.locator('h1')).toContainText('Welcome to Ktabek')
  })

  test('performance and loading states', async ({ page }) => {
    // 1. Measure page load time
    const startTime = Date.now()
    await page.goto('http://localhost:8083')
    const loadTime = Date.now() - startTime
    
    // Page should load within 3 seconds
    expect(loadTime).toBeLessThan(3000)

    // 2. Test loading states
    await page.click('text=All Books')
    
    // Check for loading indicators
    const loadingIndicator = page.locator('.loading, .spinner, [data-testid="loading"]')
    // Loading indicator might appear briefly
    
    // Wait for content to load
    await expect(page.locator('.book-card')).toHaveCount.greaterThan(0)
  })

  test('local storage and state persistence', async ({ page }) => {
    // 1. Set theme preference
    const themeToggle = page.locator('[aria-label="Toggle theme"]')
    await themeToggle.click()
    
    // 2. Reload page and verify theme persists
    await page.reload()
    await expect(page.locator('html')).toHaveClass(/dark/)

    // 3. Test search history (if implemented)
    await page.click('text=All Books')
    const searchInput = page.locator('input[placeholder*="Search"]')
    await searchInput.fill('fiction')
    
    // Reload and check if search persists (if implemented)
    await page.reload()
  })
})

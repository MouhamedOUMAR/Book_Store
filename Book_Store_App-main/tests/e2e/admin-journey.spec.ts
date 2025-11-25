import { test, expect } from '@playwright/test'

test.describe('Admin Journey E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the admin login page before each test
    await page.goto('http://localhost:8083/admin/login')
  })

  test('admin login and dashboard access', async ({ page }) => {
    // 1. Verify admin login page loads
    await expect(page.locator('h1')).toContainText('Admin Login')
    await expect(page.locator('input[type="email"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()

    // 2. Attempt login with test credentials
    await page.fill('input[type="email"]', 'admin@ktabek.com')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button[type="submit"]')

    // 3. Verify successful login and redirect to dashboard
    await expect(page.url()).toContain('/admin/dashboard')
    await expect(page.locator('h1')).toContainText('Dashboard')
    
    // 4. Verify admin layout elements
    await expect(page.locator('text=Ktabek')).toBeVisible()
    await expect(page.locator('text=Admin Panel')).toBeVisible()
    await expect(page.locator('nav')).toBeVisible()
  })

  test('admin navigation and sidebar', async ({ page }) => {
    // Login first
    await page.fill('input[type="email"]', 'admin@ktabek.com')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button[type="submit"]')
    await page.waitForURL('**/admin/dashboard')

    // 1. Test sidebar navigation
    await expect(page.locator('text=Dashboard')).toBeVisible()
    await expect(page.locator('text=Books')).toBeVisible()
    await expect(page.locator('text=Orders')).toBeVisible()
    await expect(page.locator('text=Customers')).toBeVisible()
    await expect(page.locator('text=Categories')).toBeVisible()
    await expect(page.locator('text=Analytics')).toBeVisible()
    await expect(page.locator('text=Settings')).toBeVisible()

    // 2. Navigate to Books management
    await page.click('text=Books')
    await expect(page.url()).toContain('/admin/books')
    await expect(page.locator('h1')).toContainText('Books Management')

    // 3. Navigate to Categories management
    await page.click('text=Categories')
    await expect(page.url()).toContain('/admin/categories')
    await expect(page.locator('h1')).toContainText('Categories')

    // 4. Navigate to Settings
    await page.click('text=Settings')
    await expect(page.url()).toContain('/admin/settings')
    await expect(page.locator('h1')).toContainText('Settings')
  })

  test('books management functionality', async ({ page }) => {
    // Login and navigate to books management
    await page.fill('input[type="email"]', 'admin@ktabek.com')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button[type="submit"]')
    await page.waitForURL('**/admin/dashboard')
    await page.click('text=Books')

    // 1. Verify books list is displayed
    await expect(page.locator('.books-table, .book-item')).toBeVisible()

    // 2. Test search functionality
    const searchInput = page.locator('input[placeholder*="Search"]')
    if (await searchInput.isVisible()) {
      await searchInput.fill('fiction')
      await page.waitForTimeout(500)
    }

    // 3. Test add new book button
    const addBookButton = page.locator('button:has-text("Add Book"), button:has-text("Add New Book")')
    if (await addBookButton.isVisible()) {
      await addBookButton.click()
      await expect(page.locator('text=Add New Book, text=Create Book')).toBeVisible()
    }

    // 4. Test book editing (if edit buttons are visible)
    const editButton = page.locator('button:has-text("Edit")').first()
    if (await editButton.isVisible()) {
      await editButton.click()
      await expect(page.locator('text=Edit Book')).toBeVisible()
    }
  })

  test('categories management functionality', async ({ page }) => {
    // Login and navigate to categories management
    await page.fill('input[type="email"]', 'admin@ktabek.com')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button[type="submit"]')
    await page.waitForURL('**/admin/dashboard')
    await page.click('text=Categories')

    // 1. Verify categories are displayed
    await expect(page.locator('.category-card, .category-item')).toHaveCount.greaterThan(0)

    // 2. Test add new category
    const addCategoryButton = page.locator('button:has-text("Add Category"), button:has-text("Add New Category")')
    if (await addCategoryButton.isVisible()) {
      await addCategoryButton.click()
      
      // Fill category form
      await page.fill('input[name="name"]', 'Test Category')
      await page.fill('textarea[name="description"]', 'Test category description')
      await page.fill('input[name="icon"]', '📖')
      
      // Submit form
      await page.click('button[type="submit"]')
      await expect(page.locator('text=Test Category')).toBeVisible()
    }

    // 3. Test category editing
    const editButton = page.locator('button:has-text("Edit")').first()
    if (await editButton.isVisible()) {
      await editButton.click()
      await expect(page.locator('text=Edit Category')).toBeVisible()
    }
  })

  test('admin user menu and logout', async ({ page }) => {
    // Login first
    await page.fill('input[type="email"]', 'admin@ktabek.com')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button[type="submit"]')
    await page.waitForURL('**/admin/dashboard')

    // 1. Test user menu dropdown
    const userMenuButton = page.locator('button:has-text("admin@ktabek.com"), .user-menu-button')
    await userMenuButton.click()

    // 2. Verify dropdown options
    await expect(page.locator('text=Profile')).toBeVisible()
    await expect(page.locator('text=Settings')).toBeVisible()
    await expect(page.locator('text=Sign Out')).toBeVisible()

    // 3. Test logout
    await page.click('text=Sign Out')
    
    // 4. Verify redirect to login page
    await expect(page.url()).toContain('/admin/login')
    await expect(page.locator('h1')).toContainText('Admin Login')
  })

  test('admin dashboard statistics', async ({ page }) => {
    // Login and stay on dashboard
    await page.fill('input[type="email"]', 'admin@ktabek.com')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button[type="submit"]')
    await page.waitForURL('**/admin/dashboard')

    // 1. Verify dashboard statistics cards
    const statsCards = page.locator('.stat-card, .dashboard-card')
    await expect(statsCards).toHaveCount.greaterThan(0)

    // 2. Check for key metrics
    await expect(page.locator('text=Total Books, text=Books')).toBeVisible()
    await expect(page.locator('text=Categories')).toBeVisible()
    await expect(page.locator('text=Orders, text=Total Orders')).toBeVisible()
    await expect(page.locator('text=Customers, text=Total Customers')).toBeVisible()

    // 3. Verify charts or graphs (if present)
    const chartContainer = page.locator('.chart, .graph, canvas')
    if (await chartContainer.isVisible()) {
      await expect(chartContainer).toBeVisible()
    }
  })

  test('admin mobile responsiveness', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })

    // Login
    await page.fill('input[type="email"]', 'admin@ktabek.com')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button[type="submit"]')
    await page.waitForURL('**/admin/dashboard')

    // 1. Verify mobile menu button is visible
    const mobileMenuButton = page.locator('button[aria-label="Open menu"], .mobile-menu-button')
    await expect(mobileMenuButton).toBeVisible()

    // 2. Open mobile menu
    await mobileMenuButton.click()
    await expect(page.locator('text=Dashboard')).toBeVisible()
    await expect(page.locator('text=Books')).toBeVisible()

    // 3. Navigate using mobile menu
    await page.click('text=Categories')
    await expect(page.url()).toContain('/admin/categories')
  })

  test('admin error handling', async ({ page }) => {
    // 1. Test invalid login credentials
    await page.fill('input[type="email"]', 'invalid@example.com')
    await page.fill('input[type="password"]', 'wrongpassword')
    await page.click('button[type="submit"]')

    // Should show error message
    await expect(page.locator('text=Invalid credentials, text=Login failed')).toBeVisible()

    // 2. Test empty form submission
    await page.fill('input[type="email"]', '')
    await page.fill('input[type="password"]', '')
    await page.click('button[type="submit"]')

    // Should show validation errors
    await expect(page.locator('text=Email is required, text=Password is required')).toBeVisible()
  })

  test('admin theme switching', async ({ page }) => {
    // Login first
    await page.fill('input[type="email"]', 'admin@ktabek.com')
    await page.fill('input[type="password"]', 'admin123')
    await page.click('button[type="submit"]')
    await page.waitForURL('**/admin/dashboard')

    // 1. Test theme toggle in admin panel
    const themeToggle = page.locator('[aria-label="Toggle theme"], .theme-toggle')
    if (await themeToggle.isVisible()) {
      await themeToggle.click()
      
      // Verify dark mode is applied
      await expect(page.locator('html, body')).toHaveClass(/dark/)

      // Toggle back to light mode
      await themeToggle.click()
      await expect(page.locator('html, body')).not.toHaveClass(/dark/)
    }
  })

  test('admin unauthorized access protection', async ({ page }) => {
    // 1. Try to access admin dashboard without login
    await page.goto('http://localhost:8083/admin/dashboard')
    
    // Should redirect to login page
    await expect(page.url()).toContain('/admin/login')
    await expect(page.locator('h1')).toContainText('Admin Login')

    // 2. Try to access other admin pages without login
    await page.goto('http://localhost:8083/admin/books')
    await expect(page.url()).toContain('/admin/login')

    await page.goto('http://localhost:8083/admin/categories')
    await expect(page.url()).toContain('/admin/login')
  })
})

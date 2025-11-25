# 🎨 Ktabek Design System Guide

## 📋 **DESIGN SYSTEM OVERVIEW**

This document establishes the comprehensive design standards for the Ktabek Book Store application, ensuring consistency, accessibility, and professional quality across all components and pages.

---

## 🎯 **DESIGN PRINCIPLES**

### **1. Consistency First**
- All components follow standardized patterns
- Consistent spacing, typography, and color usage
- Unified interaction patterns across the application

### **2. Accessibility & Usability**
- WCAG 2.1 AA compliance
- Minimum 44px touch targets for mobile
- Proper color contrast ratios
- Keyboard navigation support

### **3. Mobile-First Responsive Design**
- Progressive enhancement from mobile to desktop
- Flexible layouts that work on all screen sizes
- Touch-friendly interactions

### **4. Performance & Maintainability**
- Reusable component patterns
- Efficient CSS with utility classes
- Minimal bundle size impact

---

## 🏗️ **LAYOUT SYSTEM**

### **Container Standards**
```tsx
// Standard page container
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

// Full-width sections
<section className="py-12 sm:py-16 lg:py-20">

// Content sections
<div className="space-y-8 sm:space-y-12">
```

### **Spacing Scale**
- **xs**: `p-2` (8px)
- **sm**: `p-4` (16px) 
- **md**: `p-6` (24px)
- **lg**: `p-8` (32px)
- **xl**: `p-12` (48px)

### **Responsive Breakpoints**
- **sm**: 640px
- **md**: 768px
- **lg**: 1024px
- **xl**: 1280px
- **2xl**: 1536px

---

## 🎨 **COLOR SYSTEM**

### **Primary Colors**
- **Blue**: `blue-600` (#2563eb) / `blue-400` (#60a5fa) dark
- **Purple**: `purple-600` (#9333ea) / `purple-400` (#a78bfa) dark
- **Slate**: `slate-900` (#0f172a) / `white` dark

### **Semantic Colors**
- **Success**: `green-600` / `green-400` dark
- **Warning**: `yellow-600` / `yellow-400` dark  
- **Error**: `red-600` / `red-400` dark
- **Info**: `blue-600` / `blue-400` dark

### **Background Colors**
- **Page**: `bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100`
- **Card**: `bg-white dark:bg-gray-800`
- **Hero**: `bg-gradient-to-r from-slate-900 to-blue-900`

### **Text Colors**
- **Heading**: `text-gray-900 dark:text-white`
- **Body**: `text-gray-700 dark:text-gray-300`
- **Muted**: `text-gray-500 dark:text-gray-400`
- **Accent**: `text-blue-600 dark:text-blue-400`

---

## 📝 **TYPOGRAPHY SYSTEM**

### **Font Sizes**
- **xs**: `text-xs` (12px)
- **sm**: `text-sm` (14px)
- **base**: `text-base` (16px)
- **lg**: `text-lg` (18px)
- **xl**: `text-xl` (20px)
- **2xl**: `text-2xl` (24px)
- **4xl**: `text-4xl` (36px)
- **6xl**: `text-6xl` (60px)

### **Font Weights**
- **Normal**: `font-normal` (400)
- **Medium**: `font-medium` (500)
- **Semibold**: `font-semibold` (600)
- **Bold**: `font-bold` (700)

### **Responsive Typography**
```tsx
// Responsive heading
<h1 className="text-4xl md:text-6xl font-bold">

// Responsive body text
<p className="text-base lg:text-lg">
```

---

## 🧩 **COMPONENT PATTERNS**

### **Card Component**
```tsx
<div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md hover:-translate-y-1 transition-all duration-200">
```

### **Button Variants**
```tsx
// Primary button
<button className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition-colors min-h-[44px]">

// Secondary button  
<button className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-medium px-4 py-2 rounded-lg transition-colors min-h-[44px]">

// Ghost button
<button className="hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium px-4 py-2 rounded-lg transition-colors min-h-[44px]">
```

### **Input Fields**
```tsx
<input className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[44px]" />
```

---

## 📱 **MOBILE DESIGN STANDARDS**

### **Touch Targets**
- Minimum 44px height and width
- Adequate spacing between interactive elements
- Clear visual feedback on touch

### **Mobile Navigation**
- Collapsible hamburger menu
- Full-screen mobile menu overlay
- Easy thumb navigation zones

### **Responsive Grids**
```tsx
// Responsive grid pattern
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
```

---

## 🌙 **DARK MODE STANDARDS**

### **Implementation Pattern**
```tsx
// Standard dark mode pattern
<div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700">
```

### **Color Mapping**
- `white` → `gray-800`
- `gray-50` → `gray-900`  
- `gray-100` → `gray-800`
- `gray-900` → `white`
- `blue-600` → `blue-400`

---

## ⚡ **ANIMATION & TRANSITIONS**

### **Standard Transitions**
```tsx
// Fast transitions (150ms)
className="transition-all duration-150"

// Normal transitions (200ms)  
className="transition-all duration-200"

// Slow transitions (300ms)
className="transition-all duration-300"
```

### **Hover Effects**
```tsx
// Card hover
className="hover:shadow-md hover:-translate-y-1 transition-all duration-200"

// Button hover
className="hover:bg-blue-700 transition-colors duration-200"
```

---

## 🔧 **UTILITY CLASSES**

### **Common Patterns**
```tsx
// Section spacing
className="py-12 sm:py-16 lg:py-20"

// Container
className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"

// Card
className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700"

// Gradient background
className="bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"
```

---

## ✅ **IMPLEMENTATION CHECKLIST**

### **For Every Component:**
- [ ] Dark mode support implemented
- [ ] Mobile responsiveness tested
- [ ] Touch targets minimum 44px
- [ ] Proper color contrast ratios
- [ ] Consistent spacing patterns
- [ ] Hover/focus states defined
- [ ] Accessibility attributes added
- [ ] Loading states considered

### **For Every Page:**
- [ ] Consistent container usage
- [ ] Proper heading hierarchy
- [ ] Mobile-first responsive design
- [ ] Dark mode compatibility
- [ ] Performance optimized
- [ ] SEO considerations
- [ ] Error states handled

---

## 🚀 **NEXT STEPS**

1. **Component Audit**: Review all existing components against these standards
2. **Refactoring**: Update components to match design system patterns
3. **Documentation**: Create component-specific documentation
4. **Testing**: Comprehensive testing across devices and themes
5. **Maintenance**: Regular design system updates and improvements

This design system ensures the Ktabek application maintains professional quality, accessibility, and consistency across all user touchpoints.

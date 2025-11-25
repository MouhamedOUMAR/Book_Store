<<<<<<< HEAD
# Ktabek Book Store - Digital Library Platform

A modern, professional digital library platform designed to provide an exceptional reading experience for book lovers worldwide.

## 🌟 Features

### 📚 **Professional Book Management**
- **Advanced Search & Filtering** - Find books by title, author, category, or subject
- **Category Organization** - Browse through 12+ carefully curated categories
- **Book Status System** - Track availability with Read, Borrow, and Checked Out status
- **Professional Book Cards** - Beautiful book displays with ratings, prices, and descriptions

### 🎨 **Legendary Design**
- **3D Visual Effects** - Floating book stacks and animated elements
- **Professional Gradients** - Beautiful color schemes inspired by top-tier platforms
- **Responsive Design** - Perfect experience on all devices
- **Smooth Animations** - Professional hover effects and transitions

### 📱 **User Experience**
- **Grid & List Views** - Choose your preferred browsing style
- **Advanced Filtering** - Sort by popularity, rating, price, and more
- **Professional Navigation** - Clean, intuitive interface
- **Mobile-First Design** - Optimized for all screen sizes

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Book_Store_App
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:8080`

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Header.tsx      # Main navigation header
│   └── Footer.tsx      # Site footer
├── pages/              # Main application pages
│   ├── Home.tsx        # Landing page with hero section
│   ├── Books.tsx       # Book catalog with filters
│   ├── Categories.tsx  # Category browsing
│   ├── BookDetail.tsx  # Individual book details
│   └── ResetPassword.tsx # Password reset functionality
├── index.css           # Global styles and animations
└── main.tsx           # Application entry point
```

## 🎯 Business Benefits

### **For Book Lovers**
- **Instant Access** - Download books immediately as PDFs
- **Curated Collections** - Handpicked books from various genres
- **Professional Interface** - Enjoy a premium reading experience
- **Community Features** - Connect with fellow readers

### **For the Business**
- **Scalable Platform** - Built for growth and expansion
- **Professional Branding** - Establishes credibility and trust
- **Revenue Generation** - Multiple monetization opportunities
- **Global Reach** - Access to readers worldwide

## 🛠️ Technology Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS with custom animations
- **Routing**: React Router DOM
- **Build Tool**: Vite
- **Deployment**: Ready for any hosting platform

## 📈 Performance Features

- **Lightning Fast** - Optimized for speed and performance
- **SEO Ready** - Built with search engine optimization in mind
- **Accessibility** - WCAG compliant design
- **Cross-Browser** - Works on all modern browsers

## 🎨 Design Philosophy

Our design is inspired by the best digital library platforms like Open Library and ThriftBooks, but with our own unique touch:

- **Professional Aesthetics** - Clean, modern, and trustworthy
- **User-Centric Design** - Every element serves a purpose
- **Visual Hierarchy** - Clear information architecture
- **Emotional Connection** - Creates a love for reading

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 📞 Support

For business inquiries or technical support, please contact:
- **Email**: [business-email]
- **Phone**: [business-phone]
- **Website**: [business-website]

## 📄 License

This project is proprietary software developed for Ktabek Book Store.

---

**Built with ❤️ for book lovers worldwide**
=======

## Environment Variables

Create a `.env` file in the project root with:

```
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_TRANSLATION_API_KEY=your-translation-api-key
VITE_TRANSLATION_API_URL=your-translation-api-url
```

These are used by `src/lib/supabase.ts` and `src/lib/translation.ts`.

>>>>>>> 8f5e9896918d76d89e44aaa4e3be22328e128c2c

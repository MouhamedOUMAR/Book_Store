// ========================================
// 🌍 TRANSLATION CONTENT SYSTEM
// ========================================

import { Language } from './translation';
import { logger } from './logger';

// ========================================
// 📝 CONTENT INTERFACES
// ========================================

export interface TranslationContent {
  [key: string]: {
    [language in Language]: string;
  };
}

export interface ContentSection {
  id: string;
  title: string;
  description: string;
  content: TranslationContent;
}

// ========================================
// 🎯 CORE TRANSLATION CONTENT
// ========================================

export const CORE_TRANSLATIONS: TranslationContent = {
  // ========================================
  // 🏠 HOME PAGE
  // ========================================
  'home.welcome': {
    en: 'Welcome to Ktabek Bookstore',
    ar: 'مرحباً بكم في مكتبة كتبك',
    fr: 'Bienvenue à la Librairie Ktabek'
  },
  'home.subtitle': {
    en: 'Discover the world through books',
    ar: 'اكتشف العالم من خلال الكتب',
    fr: 'Découvrez le monde à travers les livres'
  },
  'home.cta.primary': {
    en: 'Browse Books',
    ar: 'تصفح الكتب',
    fr: 'Parcourir les Livres'
  },
  'home.cta.secondary': {
    en: 'Learn More',
    ar: 'اعرف المزيد',
    fr: 'En Savoir Plus'
  },
  'home.featured.title': {
    en: 'Featured Books',
    ar: 'كتب مميزة',
    fr: 'Livres en Vedette'
  },
  'home.categories.title': {
    en: 'Browse by Category',
    ar: 'تصفح حسب الفئة',
    fr: 'Parcourir par Catégorie'
  },

  // ========================================
  // 📚 BOOKS
  // ========================================
  'books.title': {
    en: 'All Books',
    ar: 'جميع الكتب',
    fr: 'Tous les Livres'
  },
  'books.search.placeholder': {
    en: 'Search for books, authors, or topics...',
    ar: 'ابحث عن الكتب أو المؤلفين أو المواضيع...',
    fr: 'Rechercher des livres, auteurs ou sujets...'
  },
  'books.filter.title': {
    en: 'Filters',
    ar: 'المرشحات',
    fr: 'Filtres'
  },
  'books.filter.category': {
    en: 'Category',
    ar: 'الفئة',
    fr: 'Catégorie'
  },
  'books.filter.price': {
    en: 'Price Range',
    ar: 'نطاق السعر',
    fr: 'Fourchette de Prix'
  },
  'books.filter.format': {
    en: 'Format',
    ar: 'الشكل',
    fr: 'Format'
  },
  'books.sort.title': {
    en: 'Sort By',
    ar: 'ترتيب حسب',
    fr: 'Trier Par'
  },
  'books.sort.relevance': {
    en: 'Relevance',
    ar: 'الصلة',
    fr: 'Pertinence'
  },
  'books.sort.price.low': {
    en: 'Price: Low to High',
    ar: 'السعر: من الأقل إلى الأعلى',
    fr: 'Prix: Croissant'
  },
  'books.sort.price.high': {
    en: 'Price: High to Low',
    ar: 'السعر: من الأعلى إلى الأقل',
    fr: 'Prix: Décroissant'
  },
  'books.sort.newest': {
    en: 'Newest First',
    ar: 'الأحدث أولاً',
    fr: 'Plus Récent'
  },
  'books.sort.rating': {
    en: 'Highest Rated',
    ar: 'الأعلى تقييماً',
    fr: 'Mieux Noté'
  },

  // ========================================
  // 📖 BOOK DETAILS
  // ========================================
  'book.details.title': {
    en: 'Book Details',
    ar: 'تفاصيل الكتاب',
    fr: 'Détails du Livre'
  },
  'book.details.author': {
    en: 'Author',
    ar: 'المؤلف',
    fr: 'Auteur'
  },
  'book.details.publisher': {
    en: 'Publisher',
    ar: 'الناشر',
    fr: 'Éditeur'
  },
  'book.details.isbn': {
    en: 'ISBN',
    ar: 'الرقم الدولي',
    fr: 'ISBN'
  },
  'book.details.pages': {
    en: 'Pages',
    ar: 'الصفحات',
    fr: 'Pages'
  },
  'book.details.language': {
    en: 'Language',
    ar: 'اللغة',
    fr: 'Langue'
  },
  'book.details.format': {
    en: 'Format',
    ar: 'الشكل',
    fr: 'Format'
  },
  'book.details.availability': {
    en: 'Availability',
    ar: 'التوفر',
    fr: 'Disponibilité'
  },
  'book.details.inStock': {
    en: 'In Stock',
    ar: 'متوفر',
    fr: 'En Stock'
  },
  'book.details.outOfStock': {
    en: 'Out of Stock',
    ar: 'غير متوفر',
    fr: 'Rupture de Stock'
  },
  'book.details.limited': {
    en: 'Limited Stock',
    ar: 'كمية محدودة',
    fr: 'Stock Limité'
  },
  'book.details.price': {
    en: 'Price',
    ar: 'السعر',
    fr: 'Prix'
  },
  'book.details.currency': {
    en: 'MRU',
    ar: 'أوقية',
    fr: 'MRU'
  },
  'book.details.addToCart': {
    en: 'Add to Cart',
    ar: 'أضف إلى السلة',
    fr: 'Ajouter au Panier'
  },
  'book.details.buyNow': {
    en: 'Buy Now',
    ar: 'اشتر الآن',
    fr: 'Acheter Maintenant'
  },
  'book.details.contactWhatsApp': {
    en: 'Contact via WhatsApp',
    ar: 'تواصل عبر واتساب',
    fr: 'Contacter via WhatsApp'
  },
  'book.details.description': {
    en: 'Description',
    ar: 'الوصف',
    fr: 'Description'
  },
  'book.details.reviews': {
    en: 'Reviews',
    ar: 'التقييمات',
    fr: 'Avis'
  },
  'book.details.related': {
    en: 'Related Books',
    ar: 'كتب ذات صلة',
    fr: 'Livres Similaires'
  },

  // ========================================
  // 📦 BOOK DETAIL PAGE
  // ========================================
  'bookDetail.whatsappCta': {
    en: 'Order via WhatsApp',
    ar: 'اطلب عبر الواتساب',
    fr: 'Commander via WhatsApp'
  },
  'bookDetail.previewPdf': {
    en: 'Preview PDF',
    ar: 'معاينة PDF',
    fr: 'Aperçu PDF'
  },

  // ========================================
  // 🏷️ CATEGORIES
  // ========================================
  'categories.title': {
    en: 'Book Categories',
    ar: 'فئات الكتب',
    fr: 'Catégories de Livres'
  },
  'categories.all': {
    en: 'All Categories',
    ar: 'جميع الفئات',
    fr: 'Toutes les Catégories'
  },
  'categories.fiction': {
    en: 'Fiction',
    ar: 'الخيال',
    fr: 'Fiction'
  },
  'categories.nonFiction': {
    en: 'Non-Fiction',
    ar: 'غير الخيال',
    fr: 'Non-Fiction'
  },
  'categories.science': {
    en: 'Science',
    ar: 'العلوم',
    fr: 'Science'
  },
  'categories.history': {
    en: 'History',
    ar: 'التاريخ',
    fr: 'Histoire'
  },
  'categories.philosophy': {
    en: 'Philosophy',
    ar: 'الفلسفة',
    fr: 'Philosophie'
  },
  'categories.religion': {
    en: 'Religion',
    ar: 'الدين',
    fr: 'Religion'
  },
  'categories.literature': {
    en: 'Literature',
    ar: 'الأدب',
    fr: 'Littérature'
  },
  'categories.children': {
    en: 'Children\'s Books',
    ar: 'كتب الأطفال',
    fr: 'Livres pour Enfants'
  },
  'categories.academic': {
    en: 'Academic',
    ar: 'أكاديمي',
    fr: 'Académique'
  },
  'categories.business': {
    en: 'Business',
    ar: 'الأعمال',
    fr: 'Entreprise'
  },
  'categories.selfHelp': {
    en: 'Self-Help',
    ar: 'التطوير الذاتي',
    fr: 'Développement Personnel'
  },

  // ========================================
  // 🛒 CART & ORDERS
  // ========================================
  'cart.title': {
    en: 'Shopping Cart',
    ar: 'سلة التسوق',
    fr: 'Panier d\'Achat'
  },
  'cart.empty': {
    en: 'Your cart is empty',
    ar: 'سلتك فارغة',
    fr: 'Votre panier est vide'
  },
  'cart.items': {
    en: 'items',
    ar: 'عناصر',
    fr: 'articles'
  },
  'cart.subtotal': {
    en: 'Subtotal',
    ar: 'المجموع الفرعي',
    fr: 'Sous-total'
  },
  'cart.total': {
    en: 'Total',
    ar: 'المجموع',
    fr: 'Total'
  },
  'cart.checkout': {
    en: 'Proceed to Checkout',
    ar: 'المتابعة للدفع',
    fr: 'Passer à la Commande'
  },
  'cart.continueShopping': {
    en: 'Continue Shopping',
    ar: 'مواصلة التسوق',
    fr: 'Continuer les Achats'
  },
  'cart.remove': {
    en: 'Remove',
    ar: 'إزالة',
    fr: 'Supprimer'
  },
  'cart.quantity': {
    en: 'Quantity',
    ar: 'الكمية',
    fr: 'Quantité'
  },
  'cart.update': {
    en: 'Update',
    ar: 'تحديث',
    fr: 'Mettre à Jour'
  },

  // ========================================
  // 🔐 AUTHENTICATION
  // ========================================
  'auth.signIn': {
    en: 'Sign In',
    ar: 'تسجيل الدخول',
    fr: 'Se Connecter'
  },
  'auth.signUp': {
    en: 'Sign Up',
    ar: 'إنشاء حساب',
    fr: 'S\'inscrire'
  },
  'auth.signOut': {
    en: 'Sign Out',
    ar: 'تسجيل الخروج',
    fr: 'Se Déconnecter'
  },
  'auth.email': {
    en: 'Email',
    ar: 'البريد الإلكتروني',
    fr: 'E-mail'
  },
  'auth.password': {
    en: 'Password',
    ar: 'كلمة المرور',
    fr: 'Mot de Passe'
  },
  'auth.confirmPassword': {
    en: 'Confirm Password',
    ar: 'تأكيد كلمة المرور',
    fr: 'Confirmer le Mot de Passe'
  },
  'auth.forgotPassword': {
    en: 'Forgot Password?',
    ar: 'نسيت كلمة المرور؟',
    fr: 'Mot de Passe Oublié ?'
  },
  'auth.resetPassword': {
    en: 'Reset Password',
    ar: 'إعادة تعيين كلمة المرور',
    fr: 'Réinitialiser le Mot de Passe'
  },
  'auth.rememberMe': {
    en: 'Remember Me',
    ar: 'تذكرني',
    fr: 'Se Souvenir de Moi'
  },
  'auth.alreadyHaveAccount': {
    en: 'Already have an account?',
    ar: 'لديك حساب بالفعل؟',
    fr: 'Vous avez déjà un compte ?'
  },
  'auth.dontHaveAccount': {
    en: 'Don\'t have an account?',
    ar: 'ليس لديك حساب؟',
    fr: 'Vous n\'avez pas de compte ?'
  },

  // ========================================
  // 👤 USER PROFILE
  // ========================================
  'profile.title': {
    en: 'My Profile',
    ar: 'ملفي الشخصي',
    fr: 'Mon Profil'
  },
  'profile.personalInfo': {
    en: 'Personal Information',
    ar: 'المعلومات الشخصية',
    fr: 'Informations Personnelles'
  },
  'profile.firstName': {
    en: 'First Name',
    ar: 'الاسم الأول',
    fr: 'Prénom'
  },
  'profile.lastName': {
    en: 'Last Name',
    ar: 'اسم العائلة',
    fr: 'Nom de Famille'
  },
  'profile.phone': {
    en: 'Phone Number',
    ar: 'رقم الهاتف',
    fr: 'Numéro de Téléphone'
  },
  'profile.address': {
    en: 'Address',
    ar: 'العنوان',
    fr: 'Adresse'
  },
  'profile.city': {
    en: 'City',
    ar: 'المدينة',
    fr: 'Ville'
  },
  'profile.country': {
    en: 'Country',
    ar: 'البلد',
    fr: 'Pays'
  },
  'profile.save': {
    en: 'Save Changes',
    ar: 'حفظ التغييرات',
    fr: 'Sauvegarder'
  },
  'profile.cancel': {
    en: 'Cancel',
    ar: 'إلغاء',
    fr: 'Annuler'
  },

  // ========================================
  // 📱 WHATSAPP INTEGRATION
  // ========================================
  'whatsapp.contact': {
    en: 'Contact via WhatsApp',
    ar: 'تواصل عبر واتساب',
    fr: 'Contacter via WhatsApp'
  },
  'whatsapp.message': {
    en: 'Send Message',
    ar: 'إرسال رسالة',
    fr: 'Envoyer un Message'
  },
  'whatsapp.order': {
    en: 'Order via WhatsApp',
    ar: 'اطلب عبر واتساب',
    fr: 'Commander via WhatsApp'
  },
  'whatsapp.phone': {
    en: 'WhatsApp Number',
    ar: 'رقم واتساب',
    fr: 'Numéro WhatsApp'
  },
  'whatsapp.available': {
    en: 'Available 24/7',
    ar: 'متاح 24/7',
    fr: 'Disponible 24/7'
  },

  // ========================================
  // 🎨 UI ELEMENTS
  // ========================================
  'ui.loading': {
    en: 'Loading...',
    ar: 'جاري التحميل...',
    fr: 'Chargement...'
  },
  'ui.error': {
    en: 'Error',
    ar: 'خطأ',
    fr: 'Erreur'
  },
  'ui.success': {
    en: 'Success',
    ar: 'نجح',
    fr: 'Succès'
  },
  'ui.warning': {
    en: 'Warning',
    ar: 'تحذير',
    fr: 'Avertissement'
  },
  'ui.info': {
    en: 'Information',
    ar: 'معلومات',
    fr: 'Information'
  },
  'ui.close': {
    en: 'Close',
    ar: 'إغلاق',
    fr: 'Fermer'
  },
  'ui.back': {
    en: 'Back',
    ar: 'رجوع',
    fr: 'Retour'
  },
  'ui.next': {
    en: 'Next',
    ar: 'التالي',
    fr: 'Suivant'
  },
  'ui.previous': {
    en: 'Previous',
    ar: 'السابق',
    fr: 'Précédent'
  },
  'ui.submit': {
    en: 'Submit',
    ar: 'إرسال',
    fr: 'Soumettre'
  },
  'ui.reset': {
    en: 'Reset',
    ar: 'إعادة تعيين',
    fr: 'Réinitialiser'
  },
  'ui.search': {
    en: 'Search',
    ar: 'بحث',
    fr: 'Rechercher'
  },
  'ui.filter': {
    en: 'Filter',
    ar: 'تصفية',
    fr: 'Filtrer'
  },
  'ui.sort': {
    en: 'Sort',
    ar: 'ترتيب',
    fr: 'Trier'
  },
  'ui.view': {
    en: 'View',
    ar: 'عرض',
    fr: 'Voir'
  },
  'ui.edit': {
    en: 'Edit',
    ar: 'تعديل',
    fr: 'Modifier'
  },
  'ui.delete': {
    en: 'Delete',
    ar: 'حذف',
    fr: 'Supprimer'
  },
  'ui.add': {
    en: 'Add',
    ar: 'إضافة',
    fr: 'Ajouter'
  },
  'ui.save': {
    en: 'Save',
    ar: 'حفظ',
    fr: 'Sauvegarder'
  },
  'ui.cancel': {
    en: 'Cancel',
    ar: 'إلغاء',
    fr: 'Annuler'
  },
  'ui.confirm': {
    en: 'Confirm',
    ar: 'تأكيد',
    fr: 'Confirmer'
  },
  'ui.yes': {
    en: 'Yes',
    ar: 'نعم',
    fr: 'Oui'
  },
  'ui.no': {
    en: 'No',
    ar: 'لا',
    fr: 'Non'
  },
  'ui.ok': {
    en: 'OK',
    ar: 'حسناً',
    fr: 'OK'
  },

  // ========================================
  // 🚀 FOOTER & NAVIGATION
  // ========================================
  'footer.about': {
    en: 'About Us',
    ar: 'من نحن',
    fr: 'À Propos'
  },
  'footer.contact': {
    en: 'Contact',
    ar: 'اتصل بنا',
    fr: 'Contact'
  },
  'footer.privacy': {
    en: 'Privacy Policy',
    ar: 'سياسة الخصوصية',
    fr: 'Politique de Confidentialité'
  },
  'footer.terms': {
    en: 'Terms of Service',
    ar: 'شروط الخدمة',
    fr: 'Conditions d\'Utilisation'
  },
  'footer.shipping': {
    en: 'Shipping Info',
    ar: 'معلومات الشحن',
    fr: 'Informations de Livraison'
  },
  'footer.returns': {
    en: 'Returns',
    ar: 'الإرجاع',
    fr: 'Retours'
  },
  'footer.newsletter': {
    en: 'Newsletter',
    ar: 'النشرة الإخبارية',
    fr: 'Newsletter'
  },
  'footer.subscribe': {
    en: 'Subscribe',
    ar: 'اشتراك',
    fr: 'S\'abonner'
  },
  'footer.emailPlaceholder': {
    en: 'Enter your email',
    ar: 'أدخل بريدك الإلكتروني',
    fr: 'Entrez votre e-mail'
  },
  'footer.copyright': {
    en: '© 2024 Ktabek Bookstore. All rights reserved.',
    ar: '© 2024 مكتبة كتبك. جميع الحقوق محفوظة.',
    fr: '© 2024 Librairie Ktabek. Tous droits réservés.'
  },

  // ========================================
  // 🗺️ BREADCRUMBS
  // ========================================
  'breadcrumbs.home': {
    en: 'Home',
    ar: 'الرئيسية',
    fr: 'Accueil'
  },
  'breadcrumbs.books': {
    en: 'Books',
    ar: 'الكتب',
    fr: 'Livres'
  },
  'breadcrumbs.categories': {
    en: 'Categories',
    ar: 'الفئات',
    fr: 'Catégories'
  },
  'breadcrumbs.reset password': {
    en: 'Reset Password',
    ar: 'إعادة تعيين كلمة المرور',
    fr: 'Réinitialiser le Mot de Passe'
  },

  // ========================================
  // 🔐 ADMIN DASHBOARD
  // ========================================
  'admin.dashboard.title': {
    en: 'Admin Dashboard',
    ar: 'لوحة التحكم الإدارية',
    fr: 'Tableau de Bord Admin'
  },
  'admin.dashboard.subtitle': {
    en: 'Welcome back! Here\'s what\'s happening with your book store.',
    ar: 'مرحباً بعودتك! إليك ما يحدث في متجر الكتب الخاص بك.',
    fr: 'Bon retour ! Voici ce qui se passe avec votre librairie.'
  },
  'admin.dashboard.totalBooks': {
    en: 'Total Books',
    ar: 'إجمالي الكتب',
    fr: 'Total des Livres'
  },
  'admin.dashboard.totalOrders': {
    en: 'Total Orders',
    ar: 'إجمالي الطلبات',
    fr: 'Total des Commandes'
  },
  'admin.dashboard.totalRevenue': {
    en: 'Total Revenue',
    ar: 'إجمالي الإيرادات',
    fr: 'Chiffre d\'Affaires Total'
  },
  'admin.dashboard.totalCustomers': {
    en: 'Total Customers',
    ar: 'إجمالي العملاء',
    fr: 'Total des Clients'
  },
  'admin.dashboard.quickActions': {
    en: 'Quick Actions',
    ar: 'إجراءات سريعة',
    fr: 'Actions Rapides'
  },
  'admin.dashboard.recentOrders': {
    en: 'Recent Orders',
    ar: 'الطلبات الحديثة',
    fr: 'Commandes Récentes'
  },
  'admin.dashboard.topBooks': {
    en: 'Top Performing Books',
    ar: 'الكتب الأكثر مبيعاً',
    fr: 'Livres les Plus Performants'
  },
  'admin.dashboard.systemStatus': {
    en: 'System Status',
    ar: 'حالة النظام',
    fr: 'État du Système'
  },
  'admin.login.title': {
    en: 'Admin Portal',
    ar: 'بوابة الإدارة',
    fr: 'Portail Admin'
  },
  'admin.login.subtitle': {
    en: 'Ktabek Book Store Management',
    ar: 'إدارة متجر كتبك',
    fr: 'Gestion de la Librairie Ktabek'
  },
  'admin.login.tooManyAttempts': {
    en: 'Too many login attempts. Please wait before trying again.',
    ar: 'محاولات تسجيل دخول كثيرة جداً. يرجى الانتظار قبل المحاولة مرة أخرى.',
    fr: 'Trop de tentatives de connexion. Veuillez attendre avant de réessayer.'
  },
  'admin.nav.dashboard': {
    en: 'Dashboard',
    ar: 'لوحة التحكم',
    fr: 'Tableau de Bord'
  },
  'admin.nav.books': {
    en: 'Books',
    ar: 'الكتب',
    fr: 'Livres'
  },
  'admin.nav.orders': {
    en: 'Orders',
    ar: 'الطلبات',
    fr: 'Commandes'
  },
  'admin.nav.customers': {
    en: 'Customers',
    ar: 'العملاء',
    fr: 'Clients'
  },
  'admin.nav.categories': {
    en: 'Categories',
    ar: 'الفئات',
    fr: 'Catégories'
  },
  'admin.nav.analytics': {
    en: 'Analytics',
    ar: 'التحليلات',
    fr: 'Analyses'
  },
  'admin.nav.settings': {
    en: 'Settings',
    ar: 'الإعدادات',
    fr: 'Paramètres'
  },

  // ========================================
  // 🧭 NAVIGATION ACCESSIBILITY
  // ========================================
  'navigation.openMobileMenu': {
    en: 'Open mobile menu',
    ar: 'فتح القائمة المحمولة',
    fr: 'Ouvrir le menu mobile'
  },
  'navigation.closeMobileMenu': {
    en: 'Close mobile menu',
    ar: 'إغلاق القائمة المحمولة',
    fr: 'Fermer le menu mobile'
  },
  'navigation.toggleDarkMode': {
    en: 'Toggle dark mode',
    ar: 'تبديل الوضع المظلم',
    fr: 'Basculer en mode sombre'
  }
};

// ========================================
// 🔧 TRANSLATION CONTENT MANAGER
// ========================================

class TranslationContentManager {
  private content: TranslationContent;
  private fallbackLanguage: Language;

  constructor(content: TranslationContent = CORE_TRANSLATIONS, fallbackLanguage: Language = 'en') {
    this.content = content;
    this.fallbackLanguage = fallbackLanguage;
  }

  // Get translation for a specific key and language
  get(key: string, language: Language): string {
    try {
      const translation = this.content[key];
      
      if (!translation) {
        logger.warn(`Translation key not found: ${key}`);
        return key; // Return key as fallback
      }

      const translatedText = translation[language];
      
      if (!translatedText) {
        logger.warn(`Translation not available for ${language}: ${key}`);
        return translation[this.fallbackLanguage] || key;
      }

      return translatedText;
    } catch (error) {
      logger.error(`Error getting translation for key: ${key}`, error);
      return key;
    }
  }

  // Get all translations for a specific key
  getAll(key: string): Partial<Record<Language, string>> | null {
    try {
      return this.content[key] || null;
    } catch (error) {
      logger.error(`Error getting all translations for key: ${key}`, error);
      return null;
    }
  }

  // Check if a translation key exists
  has(key: string): boolean {
    return key in this.content;
  }

  // Get all available translation keys
  getKeys(): string[] {
    return Object.keys(this.content);
  }

  // Get content for a specific language
  getLanguageContent(language: Language): Record<string, string> {
    const result: Record<string, string> = {};
    
    Object.entries(this.content).forEach(([key, translations]) => {
      if (translations[language]) {
        result[key] = translations[language];
      }
    });
    
    return result;
  }

  // Add new translation content
  add(key: string, translations: Partial<Record<Language, string>>): void {
    try {
      this.content[key] = {
        ...this.content[key],
        ...translations
      };
      logger.info(`Added translation for key: ${key}`);
    } catch (error) {
      logger.error(`Error adding translation for key: ${key}`, error);
    }
  }

  // Update existing translation content
  update(key: string, translations: Partial<Record<Language, string>>): void {
    try {
      if (this.content[key]) {
        this.content[key] = {
          ...this.content[key],
          ...translations
        };
        logger.info(`Updated translation for key: ${key}`);
      } else {
        logger.warn(`Translation key not found for update: ${key}`);
      }
    } catch (error) {
      logger.error(`Error updating translation for key: ${key}`, error);
    }
  }

  // Remove translation content
  remove(key: string): boolean {
    try {
      if (this.content[key]) {
        delete this.content[key];
        logger.info(`Removed translation for key: ${key}`);
        return true;
      }
      return false;
    } catch (error) {
      logger.error(`Error removing translation for key: ${key}`, error);
      return false;
    }
  }

  // Get statistics about translations
  getStats(): {
    totalKeys: number;
    languageStats: Record<Language, number>;
    missingTranslations: Record<Language, string[]>;
  } {
    const totalKeys = Object.keys(this.content).length;
    const languageStats: Record<Language, number> = { en: 0, ar: 0, fr: 0 };
    const missingTranslations: Record<Language, string[]> = { en: [], ar: [], fr: [] };

    Object.entries(this.content).forEach(([key, translations]) => {
      Object.keys(SUPPORTED_LANGUAGES).forEach((lang) => {
        if (translations[lang as Language]) {
          languageStats[lang as Language]++;
        } else {
          missingTranslations[lang as Language].push(key);
        }
      });
    });

    return {
      totalKeys,
      languageStats,
      missingTranslations
    };
  }

  // Export content to JSON
  export(): string {
    try {
      return JSON.stringify(this.content, null, 2);
    } catch (error) {
      logger.error('Error exporting translation content', error);
      return '{}';
    }
  }

  // Import content from JSON
  import(jsonContent: string): boolean {
    try {
      const imported = JSON.parse(jsonContent);
      this.content = { ...this.content, ...imported };
      logger.info('Translation content imported successfully');
      return true;
    } catch (error) {
      logger.error('Error importing translation content', error);
      return false;
    }
  }
}

// ========================================
// 🚀 EXPORTS & INSTANCE
// ========================================

// Create global translation content manager instance
export const translationContent = new TranslationContentManager();

// Export types and utilities
export type {
  TranslationContent,
  ContentSection
};

export {
  TranslationContentManager
};

// Default export for convenience
export default translationContent; 
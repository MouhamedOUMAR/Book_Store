// Comprehensive Offline Translation System
// No API keys required - complete translation dictionaries

export type SupportedLanguage = 'ar' | 'en' | 'fr'

export interface TranslationDictionary {
  [key: string]: {
    ar: string
    en: string
    fr: string
  }
}

// Complete translation dictionary for the entire website
export const translations: TranslationDictionary = {
  // Navigation & Header
  'home': { ar: 'الرئيسية', en: 'Home', fr: 'Accueil' },
  'books': { ar: 'الكتب', en: 'Books', fr: 'Livres' },
  'categories': { ar: 'التصنيفات', en: 'Categories', fr: 'Catégories' },
  'admin': { ar: 'الإدارة', en: 'Admin', fr: 'Admin' },
  'search': { ar: 'البحث', en: 'Search', fr: 'Rechercher' },
  'login': { ar: 'تسجيل الدخول', en: 'Login', fr: 'Connexion' },
  'logout': { ar: 'تسجيل الخروج', en: 'Logout', fr: 'Déconnexion' },
  'profile': { ar: 'الملف الشخصي', en: 'Profile', fr: 'Profil' },
  'settings': { ar: 'الإعدادات', en: 'Settings', fr: 'Paramètres' },

  // Hero Section
  'your_gateway_to': { ar: 'بوابتك إلى', en: 'Your Gateway to', fr: 'Votre Porte d\'Entrée vers' },
  'literary_excellence': { ar: 'التميز الأدبي', en: 'Literary Excellence', fr: 'Excellence Littéraire' },
  'discover_your_next': { ar: 'اكتشف قراءتك', en: 'Discover Your Next', fr: 'Découvrez votre Prochain' },
  'great_read': { ar: 'الرائعة القادمة', en: 'Great Read', fr: 'Grande Lecture' },
  'embark_journey': { ar: 'انطلق في رحلة عبر مجموعات منتقاة، وكلاسيكيات خالدة، وتحف معاصرة. ملاذك الرقمي لاكتشاف الكتب المذهلة في انتظارك.', en: 'Embark on a journey through curated collections, timeless classics, and contemporary masterpieces. Your digital sanctuary for discovering amazing books awaits.', fr: 'Embarquez pour un voyage à travers des collections soignées, des classiques intemporels et des chefs-d\'œuvre contemporains. Votre sanctuaire numérique pour découvrir des livres extraordinaires vous attend.' },

  // Buttons & Actions
  'explore_library': { ar: 'استكشف المكتبة', en: 'Explore Library', fr: 'Explorer la Bibliothèque' },
  'browse_categories': { ar: 'تصفح التصنيفات', en: 'Browse Categories', fr: 'Parcourir les Catégories' },
  'get_book': { ar: 'احصل على الكتاب', en: 'Get Book', fr: 'Obtenir le Livre' },
  'view_details': { ar: 'عرض التفاصيل', en: 'View Details', fr: 'Voir les Détails' },
  'preview_pdf': { ar: 'معاينة PDF', en: 'Preview PDF', fr: 'Aperçu PDF' },
  'start_exploring': { ar: 'ابدأ الاستكشاف', en: 'Start Exploring', fr: 'Commencer à Explorer' },
  'add_to_cart': { ar: 'أضف إلى السلة', en: 'Add to Cart', fr: 'Ajouter au Panier' },
  'buy_now': { ar: 'اشتر الآن', en: 'Buy Now', fr: 'Acheter Maintenant' },
  'read_more': { ar: 'اقرأ المزيد', en: 'Read More', fr: 'Lire Plus' },
  'show_more': { ar: 'عرض المزيد', en: 'Show More', fr: 'Afficher Plus' },

  // Page Titles & Sections
  'browse_by_category': { ar: 'تصفح حسب التصنيف', en: 'Browse by Category', fr: 'Parcourir par Catégorie' },
  'trending_books': { ar: 'الكتب الرائجة', en: 'Trending Books', fr: 'Livres Tendance' },
  'around_the_library': { ar: 'حول المكتبة', en: 'Around the Library', fr: 'Autour de la Bibliothèque' },
  'featured_books': { ar: 'الكتب المميزة', en: 'Featured Books', fr: 'Livres en Vedette' },
  'new_arrivals': { ar: 'الوافدون الجدد', en: 'New Arrivals', fr: 'Nouvelles Arrivées' },
  'bestsellers': { ar: 'الأكثر مبيعاً', en: 'Bestsellers', fr: 'Meilleures Ventes' },

  // Descriptions
  'explore_diverse_collection': { ar: 'استكشف مجموعتنا المتنوعة المنظمة حسب النوع والموضوع', en: 'Explore our diverse collection organized by genre and subject matter', fr: 'Explorez notre collection diversifiée organisée par genre et sujet' },
  'discover_popular_trending': { ar: 'اكتشف ما هو شائع ورائج في مجتمعنا', en: 'Discover what\'s popular and trending in our community', fr: 'Découvrez ce qui est populaire et tendance dans notre communauté' },
  'recent_changes_28_days': { ar: 'إليك ما حدث خلال الـ 28 يوماً الماضية. التغييرات الأحدث.', en: 'Here\'s what\'s happened over the last 28 days. More recent changes.', fr: 'Voici ce qui s\'est passé au cours des 28 derniers jours. Changements plus récents.' },
  'browse_extensive_collection': { ar: 'تصفح مجموعتنا الواسعة من الكتب، من الكلاسيكيات الخالدة إلى التحف المعاصرة', en: 'Browse through our extensive collection of books, from timeless classics to contemporary masterpieces', fr: 'Parcourez notre vaste collection de livres, des classiques intemporels aux chefs-d\'œuvre contemporains' },
  'vast_collection_organized': { ar: 'استكشف مجموعتنا الواسعة المنظمة حسب النوع والموضوع. اعثر على كتابك المفضل التالي في أي فئة تهمك.', en: 'Explore our vast collection organized by genre and subject matter. Find your next favorite book in any category that interests you.', fr: 'Explorez notre vaste collection organisée par genre et sujet. Trouvez votre prochain livre préféré dans toute catégorie qui vous intéresse.' },

  // Book Categories
  'fiction': { ar: 'الخيال', en: 'Fiction', fr: 'Fiction' },
  'non_fiction': { ar: 'غير خيالي', en: 'Non-Fiction', fr: 'Non-Fiction' },
  'science_fiction': { ar: 'الخيال العلمي', en: 'Science Fiction', fr: 'Science-Fiction' },
  'mystery': { ar: 'الغموض', en: 'Mystery', fr: 'Mystère' },
  'romance': { ar: 'الرومانسية', en: 'Romance', fr: 'Romance' },
  'thriller': { ar: 'الإثارة', en: 'Thriller', fr: 'Thriller' },
  'fantasy': { ar: 'الفانتازيا', en: 'Fantasy', fr: 'Fantaisie' },
  'biography': { ar: 'السيرة الذاتية', en: 'Biography', fr: 'Biographie' },
  'history': { ar: 'التاريخ', en: 'History', fr: 'Histoire' },
  'science': { ar: 'العلوم', en: 'Science', fr: 'Science' },
  'technology': { ar: 'التكنولوجيا', en: 'Technology', fr: 'Technologie' },
  'business': { ar: 'الأعمال', en: 'Business', fr: 'Affaires' },
  'self_help': { ar: 'تطوير الذات', en: 'Self Help', fr: 'Développement Personnel' },
  'cooking': { ar: 'الطبخ', en: 'Cooking', fr: 'Cuisine' },
  'travel': { ar: 'السفر', en: 'Travel', fr: 'Voyage' },
  'art': { ar: 'الفن', en: 'Art', fr: 'Art' },
  'music': { ar: 'الموسيقى', en: 'Music', fr: 'Musique' },
  'sports': { ar: 'الرياضة', en: 'Sports', fr: 'Sports' },
  'health': { ar: 'الصحة', en: 'Health', fr: 'Santé' },
  'education': { ar: 'التعليم', en: 'Education', fr: 'Éducation' },

  // Book Metadata
  'by': { ar: 'بواسطة', en: 'by', fr: 'par' },
  'author': { ar: 'المؤلف', en: 'Author', fr: 'Auteur' },
  'pages': { ar: 'الصفحات', en: 'Pages', fr: 'Pages' },
  'language': { ar: 'اللغة', en: 'Language', fr: 'Langue' },
  'format': { ar: 'التنسيق', en: 'Format', fr: 'Format' },
  'year': { ar: 'السنة', en: 'Year', fr: 'Année' },
  'publisher': { ar: 'الناشر', en: 'Publisher', fr: 'Éditeur' },
  'isbn': { ar: 'الرقم المعياري', en: 'ISBN', fr: 'ISBN' },
  'price': { ar: 'السعر', en: 'Price', fr: 'Prix' },
  'rating': { ar: 'التقييم', en: 'Rating', fr: 'Note' },
  'reviews': { ar: 'المراجعات', en: 'Reviews', fr: 'Avis' },

  // Format Types
  'physical': { ar: 'مطبوع', en: 'Physical', fr: 'Physique' },
  'digital': { ar: 'رقمي', en: 'Digital', fr: 'Numérique' },
  'pdf': { ar: 'PDF', en: 'PDF', fr: 'PDF' },
  'epub': { ar: 'EPUB', en: 'EPUB', fr: 'EPUB' },
  'audiobook': { ar: 'كتاب صوتي', en: 'Audiobook', fr: 'Livre Audio' },
  'both': { ar: 'كلاهما', en: 'Both', fr: 'Les Deux' },

  // Statistics & Numbers
  'books_count': { en: 'books', es: 'libros', fr: 'livres' },
  'total_books': { en: 'Total Books', es: 'Total de Libros', fr: 'Total des Livres' },
  'new_this_month': { en: 'New This Month', es: 'Nuevos Este Mes', fr: 'Nouveaux Ce Mois' },
  'downloads': { en: 'Downloads', es: 'Descargas', fr: 'Téléchargements' },
  'readers': { en: 'Readers', es: 'Lectores', fr: 'Lecteurs' },
  'categories_available': { en: 'Categories Available', es: 'Categorías Disponibles', fr: 'Catégories Disponibles' },

  // Footer
  'quick_links': { ar: 'روابط سريعة', en: 'Quick Links', fr: 'Liens Rapides' },
  'support': { ar: 'الدعم', en: 'Support', fr: 'Support' },
  'help_center': { ar: 'مركز المساعدة', en: 'Help Center', fr: 'Centre d\'Aide' },
  'contact_us': { ar: 'اتصل بنا', en: 'Contact Us', fr: 'Nous Contacter' },
  'about_us': { ar: 'من نحن', en: 'About Us', fr: 'À Propos' },
  'privacy_policy': { ar: 'سياسة الخصوصية', en: 'Privacy Policy', fr: 'Politique de Confidentialité' },
  'terms_of_service': { ar: 'شروط الخدمة', en: 'Terms of Service', fr: 'Conditions de Service' },

  // Search & Filters
  'search_placeholder': { en: 'Search for books, authors, or subjects...', es: 'Buscar libros, autores o temas...', fr: 'Rechercher des livres, auteurs ou sujets...' },
  'filter_by': { en: 'Filter by', es: 'Filtrar por', fr: 'Filtrer par' },
  'sort_by': { en: 'Sort by', es: 'Ordenar por', fr: 'Trier par' },
  'price_range': { en: 'Price Range', es: 'Rango de Precio', fr: 'Gamme de Prix' },
  'publication_year': { en: 'Publication Year', es: 'Año de Publicación', fr: 'Année de Publication' },
  'no_results': { en: 'No results found', es: 'No se encontraron resultados', fr: 'Aucun résultat trouvé' },
  'showing_results': { en: 'Showing results', es: 'Mostrando resultados', fr: 'Affichage des résultats' },

  // User Account
  'my_account': { en: 'My Account', es: 'Mi Cuenta', fr: 'Mon Compte' },
  'my_library': { en: 'My Library', es: 'Mi Biblioteca', fr: 'Ma Bibliothèque' },
  'wishlist': { en: 'Wishlist', es: 'Lista de Deseos', fr: 'Liste de Souhaits' },

  // Call to Action
  'ready_start_journey': { en: 'Ready to Start Your Reading Journey?', es: '¿Listo para Comenzar tu Viaje de Lectura?', fr: 'Prêt à Commencer votre Voyage de Lecture?' },
  'join_thousands_readers': { en: 'Join thousands of readers who have discovered their next favorite book with us.', es: 'Únete a miles de lectores que han descubierto su próximo libro favorito con nosotros.', fr: 'Rejoignez des milliers de lecteurs qui ont découvert leur prochain livre préféré avec nous.' },

  // Common Words & Phrases
  'and': { en: 'and', es: 'y', fr: 'et' },
  'or': { en: 'or', es: 'o', fr: 'ou' },
  'the': { en: 'the', es: 'el/la', fr: 'le/la' },
  'of': { en: 'of', es: 'de', fr: 'de' },
  'in': { en: 'in', es: 'en', fr: 'dans' },
  'for': { en: 'for', es: 'para', fr: 'pour' },
  'with': { en: 'with', es: 'con', fr: 'avec' },
  'from': { en: 'from', es: 'desde', fr: 'de' },
  'to': { en: 'to', es: 'a', fr: 'à' },
  'more': { en: 'more', es: 'más', fr: 'plus' },
  'all': { en: 'all', es: 'todos', fr: 'tous' },
  'new': { en: 'new', es: 'nuevo', fr: 'nouveau' },
  'popular': { en: 'popular', es: 'popular', fr: 'populaire' },
  'featured': { en: 'featured', es: 'destacado', fr: 'en vedette' },
  'recommended': { en: 'recommended', es: 'recomendado', fr: 'recommandé' },
  'free': { en: 'free', es: 'gratis', fr: 'gratuit' },
  'premium': { en: 'premium', es: 'premium', fr: 'premium' },

  // Loading & Status
  'loading': { en: 'Loading...', es: 'Cargando...', fr: 'Chargement...' },
  'error': { en: 'Error', es: 'Error', fr: 'Erreur' },
  'success': { en: 'Success', es: 'Éxito', fr: 'Succès' },
  'please_wait': { en: 'Please wait', es: 'Por favor espera', fr: 'Veuillez patienter' },
  'try_again': { en: 'Try again', es: 'Intentar de nuevo', fr: 'Réessayer' },

  // Theme & Settings
  'theme': { ar: 'المظهر', en: 'Theme', fr: 'Thème' },
  'light_mode': { ar: 'الوضع الفاتح', en: 'Light Mode', fr: 'Mode Clair' },
  'dark_mode': { ar: 'الوضع المظلم', en: 'Dark Mode', fr: 'Mode Sombre' },
  'system_mode': { ar: 'وضع النظام', en: 'System Mode', fr: 'Mode Système' },
  'translation': { ar: 'الترجمة', en: 'Translation', fr: 'Traduction' },
  'language_settings': { ar: 'إعدادات اللغة', en: 'Language Settings', fr: 'Paramètres de Langue' },

  // Admin & Management
  'dashboard': { ar: 'لوحة التحكم', en: 'Dashboard', fr: 'Tableau de Bord' },
  'manage_books': { ar: 'إدارة الكتب', en: 'Manage Books', fr: 'Gérer les Livres' },
  'add_book': { ar: 'إضافة كتاب', en: 'Add Book', fr: 'Ajouter un Livre' },
  'edit_book': { ar: 'تعديل الكتاب', en: 'Edit Book', fr: 'Modifier le Livre' },
  'delete_book': { ar: 'حذف الكتاب', en: 'Delete Book', fr: 'Supprimer le Livre' },
  'book_title': { ar: 'عنوان الكتاب', en: 'Book Title', fr: 'Titre du Livre' },
  'book_description': { ar: 'وصف الكتاب', en: 'Book Description', fr: 'Description du Livre' },
  'save_changes': { ar: 'حفظ التغييرات', en: 'Save Changes', fr: 'Enregistrer les Modifications' },
  'cancel': { ar: 'إلغاء', en: 'Cancel', fr: 'Annuler' },
  'confirm': { ar: 'تأكيد', en: 'Confirm', fr: 'Confirmer' },
  'delete': { ar: 'حذف', en: 'Delete', fr: 'Supprimer' },
  'edit': { ar: 'تعديل', en: 'Edit', fr: 'Modifier' },
  'update': { ar: 'تحديث', en: 'Update', fr: 'Mettre à Jour' },
  'create': { ar: 'إنشاء', en: 'Create', fr: 'Créer' },

  // Book Details & Information
  'book_details': { ar: 'تفاصيل الكتاب', en: 'Book Details', fr: 'Détails du Livre' },
  'description': { ar: 'الوصف', en: 'Description', fr: 'Description' },
  'specifications': { ar: 'المواصفات', en: 'Specifications', fr: 'Spécifications' },
  'availability': { ar: 'التوفر', en: 'Availability', fr: 'Disponibilité' },
  'in_stock': { ar: 'متوفر', en: 'In Stock', fr: 'En Stock' },
  'out_of_stock': { ar: 'غير متوفر', en: 'Out of Stock', fr: 'Rupture de Stock' },
  'limited_stock': { ar: 'مخزون محدود', en: 'Limited Stock', fr: 'Stock Limité' },
  'add_to_wishlist': { ar: 'أضف إلى المفضلة', en: 'Add to Wishlist', fr: 'Ajouter aux Favoris' },
  'remove_from_wishlist': { ar: 'إزالة من المفضلة', en: 'Remove from Wishlist', fr: 'Retirer des Favoris' },
  'share': { ar: 'مشاركة', en: 'Share', fr: 'Partager' },
  'print': { ar: 'طباعة', en: 'Print', fr: 'Imprimer' },

  // Categories & Filters
  'all_categories': { ar: 'جميع التصنيفات', en: 'All Categories', fr: 'Toutes les Catégories' },
  'filter_by_category': { ar: 'تصفية حسب التصنيف', en: 'Filter by Category', fr: 'Filtrer par Catégorie' },
  'filter_by_price': { ar: 'تصفية حسب السعر', en: 'Filter by Price', fr: 'Filtrer par Prix' },
  'filter_by_author': { ar: 'تصفية حسب المؤلف', en: 'Filter by Author', fr: 'Filtrer par Auteur' },
  'clear_filters': { ar: 'مسح المرشحات', en: 'Clear Filters', fr: 'Effacer les Filtres' },
  'apply_filters': { ar: 'تطبيق المرشحات', en: 'Apply Filters', fr: 'Appliquer les Filtres' },

  // Shopping & Orders
  'shopping_cart': { ar: 'سلة التسوق', en: 'Shopping Cart', fr: 'Panier' },
  'checkout': { ar: 'الدفع', en: 'Checkout', fr: 'Commande' },
  'order_summary': { ar: 'ملخص الطلب', en: 'Order Summary', fr: 'Résumé de Commande' },
  'order_history': { ar: 'تاريخ الطلبات', en: 'Order History', fr: 'Historique des Commandes' },
  'order_details': { ar: 'تفاصيل الطلب', en: 'Order Details', fr: 'Détails de la Commande' },
  'order_status': { ar: 'حالة الطلب', en: 'Order Status', fr: 'Statut de la Commande' },
  'pending': { ar: 'قيد الانتظار', en: 'Pending', fr: 'En Attente' },
  'processing': { ar: 'قيد المعالجة', en: 'Processing', fr: 'En Cours' },
  'shipped': { ar: 'تم الشحن', en: 'Shipped', fr: 'Expédié' },
  'delivered': { ar: 'تم التسليم', en: 'Delivered', fr: 'Livré' },
  'cancelled': { ar: 'ملغي', en: 'Cancelled', fr: 'Annulé' },
  'total': { ar: 'المجموع', en: 'Total', fr: 'Total' },
  'subtotal': { ar: 'المجموع الفرعي', en: 'Subtotal', fr: 'Sous-total' },
  'tax': { ar: 'الضريبة', en: 'Tax', fr: 'Taxe' },
  'shipping': { ar: 'الشحن', en: 'Shipping', fr: 'Livraison' },
  'discount': { ar: 'الخصم', en: 'Discount', fr: 'Remise' },

  // Book Details & Actions
  'loading_book': { ar: 'جاري تحميل الكتاب...', en: 'Loading book...', fr: 'Chargement du livre...' },
  'back_to_books': { ar: 'العودة إلى الكتب', en: 'Back to Books', fr: 'Retour aux Livres' },
  'quick_order': { ar: 'طلب سريع', en: 'Quick Order', fr: 'Commande Rapide' },
  'bestseller': { ar: 'الأكثر مبيعاً', en: 'Bestseller', fr: 'Best-seller' },
  'order_via_whatsapp': { ar: 'اطلب عبر واتساب', en: 'Order via WhatsApp', fr: 'Commander via WhatsApp' },
  'category': { ar: 'التصنيف', en: 'Category', fr: 'Catégorie' },
  'physical_book': { ar: 'كتاب مطبوع', en: 'Physical Book', fr: 'Livre Physique' },
  'pdf_download': { ar: 'تحميل PDF', en: 'PDF Download', fr: 'Téléchargement PDF' },
  'unknown': { ar: 'غير معروف', en: 'Unknown', fr: 'Inconnu' },

  // Navigation & Browsing
  'browse_by': { ar: 'تصفح حسب', en: 'Browse by', fr: 'Parcourir par' },
  'explore_our_vast_collection': { ar: 'استكشف مجموعتنا الواسعة المنظمة حسب النوع والموضوع. اعثر على كتابك المفضل التالي في أي فئة تهمك.', en: 'Explore our vast collection organized by genre and subject matter. Find your next favorite book in any category that interests you.', fr: 'Explorez notre vaste collection organisée par genre et sujet. Trouvez votre prochain livre préféré dans toute catégorie qui vous intéresse.' },
  'happy_readers': { ar: 'قراء سعداء', en: 'Happy Readers', fr: 'Lecteurs Heureux' },
  'available': { ar: 'متاح', en: 'Available', fr: 'Disponible' },

  // Search & Filters
  'browse_through_collection': { ar: 'تصفح مجموعتنا الواسعة من الكتب، من الكلاسيكيات الخالدة إلى التحف المعاصرة', en: 'Browse through our extensive collection of books, from timeless classics to contemporary masterpieces', fr: 'Parcourez notre vaste collection de livres, des classiques intemporels aux chefs-d\'œuvre contemporains' },
  'filters': { ar: 'المرشحات', en: 'Filters', fr: 'Filtres' },
  'authors': { ar: 'المؤلفون', en: 'Authors', fr: 'Auteurs' },
  'publishers': { ar: 'الناشرون', en: 'Publishers', fr: 'Éditeurs' },
  'all_formats': { ar: 'جميع التنسيقات', en: 'All Formats', fr: 'Tous les Formats' },
  'physical_books': { ar: 'الكتب المطبوعة', en: 'Physical Books', fr: 'Livres Physiques' },
  'pdf_downloads': { ar: 'تحميلات PDF', en: 'PDF Downloads', fr: 'Téléchargements PDF' },
  'clear_all': { ar: 'مسح الكل', en: 'Clear All', fr: 'Effacer Tout' },

  // Footer & Legal
  'your_cozy_corner': { ar: 'ركنك المريح لاكتشاف الكتب المذهلة. تصفح المجموعات المنسقة، واشتر النسخ المطبوعة أو ملفات PDF الفورية.', en: 'Your cozy corner for discovering amazing books. Browse curated collections, buy physical copies or instant PDFs.', fr: 'Votre coin douillet pour découvrir des livres incroyables. Parcourez les collections sélectionnées, achetez des copies physiques ou des PDF instantanés.' },
  'all_books': { ar: 'جميع الكتب', en: 'All Books', fr: 'Tous les Livres' },
  'faq': { ar: 'الأسئلة الشائعة', en: 'FAQ', fr: 'FAQ' },
  'legal': { ar: 'قانوني', en: 'Legal', fr: 'Légal' },
  'cookie_policy': { ar: 'سياسة ملفات تعريف الارتباط', en: 'Cookie Policy', fr: 'Politique des Cookies' },
  'all_rights_reserved': { ar: '© 2025 كتابك. جميع الحقوق محفوظة.', en: '© 2025 Ktabek. All rights reserved.', fr: '© 2025 Ktabek. Tous droits réservés.' },
  'made_with': { ar: 'صنع بـ', en: 'Made with', fr: 'Fait avec' },
  'by_progre_technology': { ar: '، بواسطة Progre Technology لعشاق الكتب', en: ', by Progre Technology for book lovers', fr: ', par Progre Technology pour les amoureux des livres' }
}

// Function to get translation for a key
export function getTranslation(key: string, language: SupportedLanguage): string {
  // Ensure key is a string and not null/undefined
  if (!key || typeof key !== 'string') {
    return key || ''
  }

  const translation = translations[key]
  if (!translation) {
    console.warn(`Translation key "${key}" not found`)
    return key // Return the key itself if translation not found
  }
  return translation[language] || translation.ar || translation.en || key
}

// Function to translate text by finding the best matching key
export function translateText(text: string, targetLanguage: SupportedLanguage): string {
  // Ensure text is a string and not null/undefined
  if (!text || typeof text !== 'string') {
    return text || ''
  }

  // If target language is the same as the text's original language, return as is
  // We assume English text as base, so if target is English, return original

  // First, try exact key match
  const normalizedKey = text.toLowerCase().replace(/\s+/g, '_')
  const exactMatch = getTranslation(normalizedKey, targetLanguage)
  if (exactMatch !== normalizedKey) {
    return exactMatch
  }

  // Then try to find by English value (assuming input text is in English)
  for (const [key, translation] of Object.entries(translations)) {
    if (translation.en.toLowerCase() === text.toLowerCase()) {
      return translation[targetLanguage] || translation.ar || text
    }
  }

  // If no translation found, return original text
  return text
}

// Function to get all available languages
export function getAvailableLanguages() {
  return [
    { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
    { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
    { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' }
  ] as const
}

// Function to check if a language is supported
export function isLanguageSupported(language: string): language is SupportedLanguage {
  return ['ar', 'en', 'fr'].includes(language)
}

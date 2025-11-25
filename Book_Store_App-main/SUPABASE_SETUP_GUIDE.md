# 🗄️ Supabase Setup Guide for Ktabek Book Store

## 🚀 **Quick Start**

### **1. Create Supabase Project**
1. Go to [https://supabase.com](https://supabase.com)
2. Sign up/Login with your GitHub account
3. Click "New Project"
4. Choose your organization
5. Enter project details:
   - **Name**: `ktabek-bookstore`
   - **Database Password**: Create a strong password
   - **Region**: Choose closest to your users
6. Click "Create new project"

### **2. Get Your Credentials**
1. Go to **Settings** → **API**
2. Copy your **Project URL** and **anon public key**
3. Create a `.env` file in your project root with:

```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# App Configuration
VITE_APP_NAME=Ktabek Book Store
VITE_APP_VERSION=1.0.0
VITE_APP_ENVIRONMENT=development

# WhatsApp Business Configuration
VITE_WHATSAPP_PHONE=+222-12345678
VITE_WHATSAPP_BUSINESS_NAME=Ktabek Book Store

# Currency Configuration
VITE_DEFAULT_CURRENCY=MRU
VITE_CURRENCY_SYMBOL=UM

# Feature Flags
VITE_ENABLE_REAL_TIME=true
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_DEBUG_MODE=true
```

### **3. Set Up Database Schema**
1. Go to **SQL Editor** in your Supabase dashboard
2. Copy the contents of `database-schema.sql`
3. Paste and run the SQL script
4. Verify all tables are created successfully

## 🗄️ **Database Schema Overview**

### **Core Tables**
- **`users`** - User accounts and profiles
- **`categories`** - Book categories and subcategories  
- **`books`** - Book inventory and details
- **`reviews`** - User book reviews and ratings
- **`orders`** - Customer orders and contact info
- **`order_items`** - Individual items within orders

### **Integration Tables**
- **`whatsapp_integration`** - WhatsApp business settings
- **`book_analytics`** - Daily performance metrics
- **`admin_users`** - Administrative accounts

## 🔐 **Security Features**

### **Row Level Security (RLS)**
- All tables have RLS enabled
- Users can only access their own data
- Admin users have elevated permissions
- Public read access for books and categories

### **Authentication**
- Secure user registration and login
- JWT token-based sessions
- Password strength requirements
- Two-factor authentication ready

## 📱 **Real-Time Features**

### **Live Updates**
- Book availability changes
- New reviews and ratings
- Order status updates
- Inventory changes

### **WebSocket Subscriptions**
- Efficient real-time communication
- Automatic reconnection
- Event filtering by table and operation

## 🌍 **Multi-Language Support**

### **Translation Ready**
- Arabic, English, French support
- RTL layout for Arabic
- Dynamic content switching
- Professional translation APIs

## 💰 **MRU Currency System**

### **Pricing Management**
- Mauritanian Ouguiya (MRU) as primary
- Multi-currency display support
- Dynamic price formatting
- Tax and shipping calculations

## 🎛️ **Admin Dashboard Features**

### **Business Management**
- Book CRUD operations
- Category management
- Order tracking
- Customer database
- Sales analytics
- Inventory management

## 🚀 **Next Steps After Setup**

1. **Test Connection**: Run the app to verify Supabase connection
2. **Add Sample Data**: Insert some test books and categories
3. **Test Real-Time**: Verify live updates work
4. **Configure Auth**: Set up user authentication
5. **Test WhatsApp**: Verify WhatsApp integration

## 🔧 **Troubleshooting**

### **Common Issues**
- **Connection Failed**: Check your URL and API key
- **Table Not Found**: Run the database schema script
- **Permission Denied**: Check RLS policies
- **Real-Time Not Working**: Verify WebSocket connection

### **Support Resources**
- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Discord](https://discord.supabase.com)
- [GitHub Issues](https://github.com/supabase/supabase/issues)

## 📊 **Performance Optimization**

### **Database Indexes**
- Full-text search on book titles
- Composite indexes for common queries
- Efficient sorting and filtering

### **Caching Strategy**
- Client-side data caching
- Optimistic updates
- Background data refresh

---

## ✅ **Setup Complete!**

Once you've completed these steps, your Ktabek Book Store will have:
- 🗄️ **Professional database** with real-time updates
- 🔐 **Secure authentication** and user management
- 📱 **WhatsApp integration** for business sales
- 🌍 **Multi-language support** for global reach
- 💰 **MRU currency system** for local business
- 🎛️ **Admin dashboard** for easy management

**Ready to continue with Phase 1.5?** 🚀 
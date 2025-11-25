# 🔐 **SECURE ADMIN USER CREATION GUIDE**

This guide provides multiple secure methods to create admin users for your Ktabek application.

## 🚨 **SECURITY WARNING**
- **Remove `/admin/setup` route in production!**
- **Change the admin creation secret before deployment!**
- **Use strong passwords for admin accounts!**

---

## 📋 **Method 1: Admin Setup Page (Development Only)**

### **Access:** `http://localhost:8081/admin/setup`

### **Option A: Create New Admin User**
1. **Navigate to:** `/admin/setup`
2. **Select:** "🆕 Create New Admin"
3. **Enter the secret:** `ktabek-admin-secret-2025`
4. **Fill in admin details:**
   - Full Name: `Admin User`
   - Email: `admin@ktabek.com`
   - Role: `Admin (Full Access)`
   - Password: `SecureAdmin123!`
   - Confirm Password: `SecureAdmin123!`
5. **Click:** "🔐 Create Admin User"

### **Option B: Promote Existing User (Recommended if creation fails)**
1. **First register normally** at `/login` with your email
2. **Navigate to:** `/admin/setup`
3. **Select:** "⬆️ Promote Existing User"
4. **Enter the secret:** `ktabek-admin-secret-2025`
5. **Enter your registered email**
6. **Select admin role**
7. **Click:** "⬆️ Promote to Admin"

### **⚠️ Important:**
- This page should be **removed in production**
- Change the secret in `src/utils/adminSetup.ts`

---

## 📋 **Method 2: Browser Console Script**

### **For Development/Testing:**

1. **Open browser console** (F12 → Console)
2. **Paste and run this script:**

```javascript
// 🔐 SECURE ADMIN CREATION SCRIPT
(async function createAdmin() {
  const { createSecureAdminUser } = await import('./src/utils/adminSetup.ts');
  
  const result = await createSecureAdminUser({
    email: 'admin@ktabek.com',
    password: 'SecureAdmin123!',
    name: 'Admin User',
    secret: 'ktabek-admin-secret-2025',
    role: 'admin'
  });
  
  console.log('Admin Creation Result:', result);
})();
```

---

## 📋 **Method 3: Direct Database (Production)**

### **Using Supabase Dashboard:**

1. **Go to:** Supabase Dashboard → Authentication → Users
2. **Click:** "Add user"
3. **Enter:**
   - Email: `admin@ktabek.com`
   - Password: `SecureAdmin123!`
   - User Metadata: `{"role": "admin", "is_admin": true}`
4. **Click:** "Create user"

### **Then run this SQL in Supabase SQL Editor:**

```sql
-- 1. Create user profile
INSERT INTO public.users (auth_user_id, email, name, role, created_at, updated_at)
SELECT 
  id, 
  email, 
  'Admin User', 
  'admin',
  now(),
  now()
FROM auth.users 
WHERE email = 'admin@ktabek.com';

-- 2. Add to admin_users table
INSERT INTO public.admin_users (user_id, role, is_active, permissions, created_at)
SELECT 
  u.id,
  'admin',
  true,
  '{"can_manage_books": true, "can_manage_users": true, "can_manage_orders": true, "can_view_analytics": true}',
  now()
FROM public.users u
WHERE u.email = 'admin@ktabek.com';
```

---

## 📋 **Method 4: Automatic Admin Detection**

### **Email-based Auto-Admin:**
Users with emails containing "admin" are automatically assigned admin role:

- ✅ `admin@ktabek.com`
- ✅ `admin.user@company.com`
- ✅ `site.admin@domain.com`

### **How it works:**
The system automatically detects admin emails during registration and assigns admin privileges.

---

## 🔍 **Verify Admin Creation**

### **Check if user is admin:**

1. **Login with admin credentials**
2. **Navigate to:** `/admin/dashboard`
3. **Should see:** Admin dashboard with full access

### **Or check in database:**

```sql
-- Check admin users
SELECT 
  u.email,
  u.name,
  u.role,
  au.role as admin_role,
  au.is_active,
  au.permissions
FROM public.users u
JOIN public.admin_users au ON u.id = au.user_id
WHERE au.is_active = true;
```

---

## 🛡️ **Security Best Practices**

### **For Production:**

1. **Remove admin setup page:**
   ```typescript
   // Remove this route from App.tsx
   <Route path="/admin/setup" element={<AdminSetup />} />
   ```

2. **Change admin secret:**
   ```typescript
   // In src/utils/adminSetup.ts
   const ADMIN_CREATION_SECRET = 'your-production-secret-here'
   ```

3. **Use environment variables:**
   ```env
   VITE_ADMIN_SECRET=your-super-secure-secret
   ```

4. **Enable 2FA for admin accounts**

5. **Regular security audits**

---

## 🎯 **Admin Roles & Permissions**

### **Admin (Full Access):**
- ✅ Manage books
- ✅ Manage users
- ✅ Manage orders
- ✅ View analytics
- ✅ System settings

### **Moderator (Limited Access):**
- ✅ Manage books
- ✅ Manage orders
- ✅ View analytics
- ❌ Manage users
- ❌ System settings

### **Editor (Content Only):**
- ✅ Manage books
- ❌ Manage users
- ❌ Manage orders
- ❌ View analytics
- ❌ System settings

---

## 🚀 **Quick Start (Development)**

1. **Create first admin:**
   ```bash
   # Navigate to admin setup
   http://localhost:8081/admin/setup
   
   # Use secret: ktabek-admin-secret-2025
   # Email: admin@ktabek.com
   # Password: SecureAdmin123!
   ```

2. **Login as admin:**
   ```bash
   http://localhost:8081/admin/login
   ```

3. **Access admin dashboard:**
   ```bash
   http://localhost:8081/admin/dashboard
   ```

---

## 🚨 **TROUBLESHOOTING: RLS Policy Error**

If you get "**new row violates row-level security policy for table admin_users**":

### **🔧 Quick Fix (Manual SQL):**

1. **Go to Supabase Dashboard** → SQL Editor
2. **Run this SQL** (replace `YOUR_EMAIL` with your registered email):

```sql
-- Find your user ID
SELECT id, email FROM public.users WHERE email = 'YOUR_EMAIL';

-- Insert admin record (replace USER_ID with the ID from above)
INSERT INTO public.admin_users (user_id, role, is_active, permissions, created_at)
VALUES (
  'USER_ID_HERE',
  'admin',
  true,
  '{"can_manage_books": true, "can_manage_users": true, "can_manage_orders": true, "can_view_analytics": true}',
  NOW()
);

-- Update user role
UPDATE public.users SET role = 'admin' WHERE email = 'YOUR_EMAIL';
```

3. **Then login at** `/admin/login` with your credentials

### **🛡️ Fix RLS Policies (Advanced):**

Run the `fix-admin-rls.sql` file in Supabase SQL Editor to fix RLS policies permanently.

---

## 📞 **Support**

If you encounter issues:
1. Check browser console for errors
2. Verify database connection
3. Try the manual SQL fix above
4. Ensure Supabase RLS policies are correct
5. Check admin_users table exists

**Remember:** Always prioritize security in production environments! 🔒

# 🔐 Authentication Setup Guide

This guide explains how to set up real authentication with Supabase for the Ktabek Book Store application.

## ✅ What's Been Implemented

### 🔄 **Removed Demo Credentials**
- ❌ Removed hardcoded demo credentials (`admin@ktabek.com` / `admin123`)
- ❌ Removed "Demo Credentials" section from login page
- ❌ Removed mock authentication logic
- ❌ Removed localStorage-based session management

### 🆕 **Added Real Authentication**
- ✅ **AuthContext** - Complete authentication state management
- ✅ **Supabase Integration** - Real user authentication
- ✅ **Protected Routes** - Admin and user route protection
- ✅ **User Registration** - New user signup functionality
- ✅ **Password Reset** - Email-based password recovery
- ✅ **Role-based Access** - Admin vs regular user permissions

## 🚀 Setup Instructions

### 1. **Database Integration Setup**

Since you already have existing tables, run the **auth-integration-setup.sql** script instead:

```bash
# Copy the contents of auth-integration-setup.sql
# Go to Supabase Dashboard > SQL Editor
# Paste and run the script
```

This script:
- ✅ **Links your existing users table** to Supabase auth.users
- ✅ **Adds auth_user_id column** to connect with Supabase authentication
- ✅ **Sets up Row Level Security** on all your existing tables
- ✅ **Creates admin detection** using your existing admin_users table
- ✅ **Automatic user profile creation** when users sign up
- ✅ **Helper functions** for admin checks and user profiles

### 2. **Create Admin User**

#### Option A: Through Supabase Dashboard
1. Go to **Authentication > Users** in Supabase dashboard
2. Click **"Add user"**
3. Enter admin email (e.g., `admin@ktabek.com`)
4. Set a secure password
5. In **User Metadata**, add: `{"role": "admin"}`

#### Option B: Through Application (Recommended)
1. Register normally through `/login`
2. After registration, update the user in your database:
```sql
-- Update user role
UPDATE public.users SET role = 'admin' WHERE email = 'your-email@example.com';

-- Add to admin_users table
INSERT INTO public.admin_users (user_id, role, is_active)
SELECT id, 'admin', true FROM public.users WHERE email = 'your-email@example.com';
```

#### Option C: Automatic Admin Detection
Users with emails containing "admin" (like `admin@ktabek.com`) will automatically be assigned admin role when they register.

### 3. **Environment Variables**

Ensure your `.env` file has the correct Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## 🔑 How Authentication Works

### **User Flow**
1. **Registration**: `/login` (toggle to signup mode)
2. **Login**: `/login`
3. **Admin Login**: `/admin/login` (same as regular login, but checks for admin role)
4. **Password Reset**: `/reset-password`

### **Admin Detection**
Users are automatically assigned admin role if:
- Email contains "admin" (e.g., `admin@ktabek.com`)
- User metadata has `role: "admin"`
- Manually added to `admin_users` table
- `role` field in `users` table is set to 'admin'

### **Route Protection**
- **Public Routes**: Home, Books, Categories, Login
- **User Routes**: Orders, Profile (requires login)
- **Admin Routes**: Admin Dashboard, Admin Books (requires admin role)

## 🛡️ Security Features

### **Row Level Security (RLS)**
- Users can only access their own data
- Admins have elevated permissions
- Public read access for books/categories

### **Authentication Policies**
- JWT token-based sessions
- Automatic session refresh
- Secure password requirements
- Email verification (optional)

### **Role-based Access Control**
- `user` role: Standard customer access
- `admin` role: Full administrative access
- Automatic role assignment based on email/metadata

## 📱 User Interface

### **Login/Signup Page** (`/login`)
- Toggle between login and signup
- Form validation
- Error handling
- Success messages
- Links to password reset and admin login

### **Admin Login** (`/admin/login`)
- Same authentication as regular login
- Automatically redirects based on user role
- No more demo credentials

### **User Menu**
- Shows real user information
- Displays user role (admin badge)
- Real sign-out functionality
- Login button when not authenticated

### **Protected Routes**
- Automatic redirects for unauthorized access
- Loading states during authentication checks
- Clear error messages for access denied

## 🔧 Testing Authentication

### **Test Regular User**
1. Go to `/login`
2. Click "Create Account"
3. Fill in details and register
4. Check email for verification (if enabled)
5. Login and access user features

### **Test Admin User**
1. Create admin user (see setup instructions)
2. Go to `/admin/login`
3. Login with admin credentials
4. Access admin dashboard and features

### **Test Password Reset**
1. Go to `/reset-password`
2. Enter email address
3. Check email for reset link
4. Follow link to set new password

## 🚨 Important Notes

### **Security Considerations**
- Change default JWT secret in production
- Enable email verification for new users
- Set up proper SMTP for password reset emails
- Use strong passwords for admin accounts
- Regularly review user permissions

### **Production Deployment**
- Set up custom domain for Supabase
- Configure email templates
- Set up monitoring and logging
- Enable 2FA for admin accounts
- Regular security audits

## 🆘 Troubleshooting

### **Common Issues**

**"User not found" error:**
- Check if user exists in Supabase Auth
- Verify email/password combination
- Check if account needs email verification

**"Access denied" for admin:**
- Verify user has `role: "admin"` in metadata or database
- Check RLS policies are correctly applied
- Ensure admin user is properly created

**Authentication not persisting:**
- Check browser localStorage/cookies
- Verify Supabase session configuration
- Check for JavaScript errors in console

**Password reset not working:**
- Verify SMTP settings in Supabase
- Check email templates are configured
- Ensure redirect URLs are whitelisted

### **Debug Steps**
1. Check browser console for errors
2. Verify Supabase connection in Network tab
3. Check user data in Supabase dashboard
4. Test authentication flow step by step
5. Review RLS policies and permissions

## ✅ Verification Checklist

- [ ] Database tables created successfully
- [ ] Admin user created and has admin role
- [ ] Regular user can register and login
- [ ] Admin can access admin dashboard
- [ ] Password reset emails are sent
- [ ] User menu shows correct information
- [ ] Protected routes work correctly
- [ ] Sign out functionality works
- [ ] No demo credentials visible anywhere
- [ ] All authentication flows tested

## 🎉 Success!

Your Ktabek Book Store now has:
- ✅ Real user authentication
- ✅ Secure admin access
- ✅ Role-based permissions
- ✅ Password recovery
- ✅ Protected routes
- ✅ No more demo credentials

Users can now create real accounts, and admins can securely manage the bookstore!

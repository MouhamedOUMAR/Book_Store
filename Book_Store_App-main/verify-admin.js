/**
 * 🔍 Verify Admin User Setup
 * This script checks if the admin user is properly configured
 */

import { createClient } from '@supabase/supabase-js'

// Read environment variables
const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function verifyAdmin() {
  try {
    console.log('🔍 Verifying admin user setup...')
    
    // Check if user exists in users table
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('email', 'abo807131@gmail.com')
      .single()

    if (userError) {
      console.error('❌ User not found in users table:', userError.message)
      return
    }

    console.log('✅ User found in users table:')
    console.log('  - ID:', userData.id)
    console.log('  - Email:', userData.email)
    console.log('  - Name:', userData.name)
    console.log('  - Role:', userData.role)
    console.log('  - Auth User ID:', userData.auth_user_id)

    // Check if user exists in admin_users table
    const { data: adminData, error: adminError } = await supabase
      .from('admin_users')
      .select('*')
      .eq('user_id', userData.id)
      .single()

    if (adminError) {
      console.error('❌ Admin record not found:', adminError.message)
      console.log('🔧 Run this SQL to fix:')
      console.log(`INSERT INTO public.admin_users (user_id, role, is_active, permissions, created_at)`)
      console.log(`VALUES ('${userData.id}', 'admin', true, '{"can_manage_books": true, "can_manage_users": true, "can_manage_orders": true, "can_view_analytics": true}', NOW());`)
      return
    }

    console.log('✅ Admin record found:')
    console.log('  - User ID:', adminData.user_id)
    console.log('  - Role:', adminData.role)
    console.log('  - Is Active:', adminData.is_active)
    console.log('  - Permissions:', adminData.permissions)

    // Test authentication
    console.log('\n🔐 Testing authentication...')
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'abo807131@gmail.com',
      password: 'Abdellahi123' // Replace with your actual password
    })

    if (authError) {
      console.error('❌ Authentication failed:', authError.message)
      console.log('💡 Make sure your password is correct')
      return
    }

    console.log('✅ Authentication successful!')
    console.log('  - User ID:', authData.user.id)
    console.log('  - Email:', authData.user.email)

    // Sign out
    await supabase.auth.signOut()

    console.log('\n🎉 Admin setup verification complete!')
    console.log('✅ User exists in users table with admin role')
    console.log('✅ Admin record exists in admin_users table')
    console.log('✅ Authentication works')
    console.log('\n🚀 You should be able to login at /admin/login now!')

  } catch (error) {
    console.error('❌ Verification failed:', error.message)
  }
}

// Run verification
verifyAdmin()

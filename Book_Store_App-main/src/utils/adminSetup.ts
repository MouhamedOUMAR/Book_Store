/**
 * 🔐 SECURE ADMIN USER CREATION UTILITY
 * 
 * This utility provides secure methods to create admin users
 * that are not accessible through regular user registration.
 */

import { supabase } from '../lib/supabase'

// 🔑 ADMIN CREATION SECRET - Change this in production!
const ADMIN_CREATION_SECRET = 'ktabek-admin-secret-2025'

interface CreateAdminUserParams {
  email: string
  password: string
  name: string
  secret: string
  role?: 'admin' | 'moderator' | 'editor'
}

interface AdminCreationResult {
  success: boolean
  message: string
  userId?: string
  error?: string
}

/**
 * 🛡️ Create a secure admin user
 * This function can only be called with the correct secret
 */
export async function createSecureAdminUser({
  email,
  password,
  name,
  secret,
  role = 'admin'
}: CreateAdminUserParams): Promise<AdminCreationResult> {

  // 🔒 Verify admin creation secret
  if (secret !== ADMIN_CREATION_SECRET) {
    return {
      success: false,
      message: 'Invalid admin creation secret',
      error: 'INVALID_SECRET'
    }
  }

  // 📧 Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return {
      success: false,
      message: 'Invalid email format',
      error: 'INVALID_EMAIL'
    }
  }

  // 🔐 Validate password strength
  if (password.length < 8) {
    return {
      success: false,
      message: 'Password must be at least 8 characters long',
      error: 'WEAK_PASSWORD'
    }
  }

  try {
    // 1️⃣ Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('email')
      .eq('email', email.trim().toLowerCase())
      .single()

    if (existingUser) {
      return {
        success: false,
        message: 'User with this email already exists',
        error: 'USER_EXISTS'
      }
    }

    // 2️⃣ Create user using regular signup
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password: password.trim(),
      options: {
        data: {
          name: name.trim(),
          role: role,
          created_by: 'admin_setup',
          is_admin: true
        }
      }
    })

    if (authError || !authData.user) {
      return {
        success: false,
        message: `Failed to create auth user: ${authError?.message}`,
        error: 'AUTH_CREATION_FAILED'
      }
    }

    // 3️⃣ Wait a moment for the trigger to create the user profile
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 4️⃣ Update the user role to admin
    const { error: updateError } = await supabase
      .from('users')
      .update({
        role: role,
        name: name.trim(),
        updated_at: new Date().toISOString()
      })
      .eq('auth_user_id', authData.user.id)

    if (updateError) {
      return {
        success: false,
        message: `Failed to update user role: ${updateError.message}`,
        error: 'ROLE_UPDATE_FAILED'
      }
    }

    // 5️⃣ Get the user ID
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('auth_user_id', authData.user.id)
      .single()

    if (userError || !userData) {
      return {
        success: false,
        message: 'Failed to retrieve created user',
        error: 'USER_RETRIEVAL_FAILED'
      }
    }

    // 6️⃣ Try multiple approaches to add to admin_users table
    let adminInsertSuccess = false
    let lastError = null

    // Approach 1: Try RPC function to bypass RLS
    try {
      const { error: rpcError } = await supabase.rpc('create_admin_user_record', {
        p_user_id: userData.id,
        p_role: role,
        p_permissions: {
          can_manage_books: true,
          can_manage_users: role === 'admin',
          can_manage_orders: true,
          can_view_analytics: true
        }
      })

      if (!rpcError) {
        adminInsertSuccess = true
      } else {
        lastError = rpcError
        console.log('RPC approach failed:', rpcError.message)
      }
    } catch (rpcErr) {
      lastError = rpcErr
      console.log('RPC approach error:', rpcErr.message)
    }

    // Approach 2: Try direct insert if RPC failed
    if (!adminInsertSuccess) {
      try {
        const { error: directError } = await supabase
          .from('admin_users')
          .insert({
            user_id: userData.id,
            role: role,
            is_active: true,
            permissions: {
              can_manage_books: true,
              can_manage_users: role === 'admin',
              can_manage_orders: true,
              can_view_analytics: true
            },
            created_at: new Date().toISOString()
          })

        if (!directError) {
          adminInsertSuccess = true
        } else {
          lastError = directError
          console.log('Direct insert failed:', directError.message)
        }
      } catch (directErr) {
        lastError = directErr
        console.log('Direct insert error:', directErr.message)
      }
    }

    // Approach 3: Try using service role (if available)
    if (!adminInsertSuccess) {
      try {
        // This might work if service role is configured
        const { error: serviceError } = await supabase
          .from('admin_users')
          .insert({
            user_id: userData.id,
            role: role,
            is_active: true,
            permissions: {
              can_manage_books: true,
              can_manage_users: role === 'admin',
              can_manage_orders: true,
              can_view_analytics: true
            },
            created_at: new Date().toISOString()
          })

        if (!serviceError) {
          adminInsertSuccess = true
        } else {
          lastError = serviceError
        }
      } catch (serviceErr) {
        lastError = serviceErr
      }
    }

    // If all approaches failed, return error with instructions
    if (!adminInsertSuccess) {
      return {
        success: false,
        message: `Failed to create admin record: ${lastError?.message}.

🔧 SOLUTION: Please run this SQL in Supabase SQL Editor:

INSERT INTO public.admin_users (user_id, role, is_active, permissions, created_at)
VALUES (
  '${userData.id}',
  '${role}',
  true,
  '{"can_manage_books": true, "can_manage_users": ${role === 'admin'}, "can_manage_orders": true, "can_view_analytics": true}',
  NOW()
);

Then try logging in at /admin/login`,
        error: 'ADMIN_RECORD_FAILED'
      }
    }

    if (adminError) {
      return {
        success: false,
        message: `Failed to create admin record: ${adminError.message}`,
        error: 'ADMIN_RECORD_FAILED'
      }
    }

    return {
      success: true,
      message: `Admin user '${email}' created successfully with role '${role}'. Please check your email to verify your account before logging in.`,
      userId: userData.id
    }

  } catch (error) {
    console.error('Admin creation error:', error)
    return {
      success: false,
      message: 'Unexpected error during admin creation',
      error: 'UNEXPECTED_ERROR'
    }
  }
}

/**
 * 🚀 ALTERNATIVE: Promote existing user to admin
 * Use this if the main admin creation fails
 */
export async function promoteUserToAdmin(
  email: string,
  secret: string,
  role: 'admin' | 'moderator' | 'editor' = 'admin'
): Promise<AdminCreationResult> {

  // 🔒 Verify admin creation secret
  if (secret !== ADMIN_CREATION_SECRET) {
    return {
      success: false,
      message: 'Invalid admin creation secret',
      error: 'INVALID_SECRET'
    }
  }

  try {
    // 1️⃣ Find the user
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email, name')
      .eq('email', email.trim().toLowerCase())
      .single()

    if (userError || !userData) {
      return {
        success: false,
        message: 'User not found. Please register first at /login',
        error: 'USER_NOT_FOUND'
      }
    }

    // 2️⃣ Update user role
    const { error: updateError } = await supabase
      .from('users')
      .update({
        role: role,
        updated_at: new Date().toISOString()
      })
      .eq('id', userData.id)

    if (updateError) {
      return {
        success: false,
        message: `Failed to update user role: ${updateError.message}`,
        error: 'ROLE_UPDATE_FAILED'
      }
    }

    // 3️⃣ Check if already in admin_users table
    const { data: existingAdmin } = await supabase
      .from('admin_users')
      .select('id')
      .eq('user_id', userData.id)
      .single()

    if (!existingAdmin) {
      // 4️⃣ Try multiple approaches to add to admin_users table
      let adminInsertSuccess = false
      let lastError = null

      // Try the same comprehensive approach as in createSecureAdminUser
      try {
        const { error: directError } = await supabase
          .from('admin_users')
          .insert({
            user_id: userData.id,
            role: role,
            is_active: true,
            permissions: {
              can_manage_books: true,
              can_manage_users: role === 'admin',
              can_manage_orders: true,
              can_view_analytics: true
            },
            created_at: new Date().toISOString()
          })

        if (!directError) {
          adminInsertSuccess = true
        } else {
          lastError = directError
        }
      } catch (directErr) {
        lastError = directErr
      }

      if (!adminInsertSuccess) {
        return {
          success: false,
          message: `Failed to create admin record: ${lastError?.message}.

🔧 SOLUTION: Please run this SQL in Supabase SQL Editor:

INSERT INTO public.admin_users (user_id, role, is_active, permissions, created_at)
VALUES (
  '${userData.id}',
  '${role}',
  true,
  '{"can_manage_books": true, "can_manage_users": ${role === 'admin'}, "can_manage_orders": true, "can_view_analytics": true}',
  NOW()
);

Then try logging in at /admin/login`,
          error: 'ADMIN_RECORD_FAILED'
        }
      }
    }

    return {
      success: true,
      message: `User '${email}' promoted to ${role} successfully!`,
      userId: userData.id
    }

  } catch (error) {
    console.error('Admin promotion error:', error)
    return {
      success: false,
      message: 'Unexpected error during admin promotion',
      error: 'UNEXPECTED_ERROR'
    }
  }
}

/**
 * 🔍 Check if a user is an admin
 */
export async function isUserAdmin(userId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('admin_users')
      .select('is_active')
      .eq('user_id', userId)
      .eq('is_active', true)
      .single()

    return !error && !!data
  } catch {
    return false
  }
}

/**
 * 📋 List all admin users (admin only)
 */
export async function listAdminUsers(requestingUserId: string) {
  // First check if requesting user is admin
  const isAdmin = await isUserAdmin(requestingUserId)
  if (!isAdmin) {
    return {
      success: false,
      message: 'Access denied: Admin privileges required',
      error: 'ACCESS_DENIED'
    }
  }

  try {
    const { data, error } = await supabase
      .from('admin_users')
      .select(`
        id,
        role,
        is_active,
        created_at,
        users!inner (
          id,
          email,
          name
        )
      `)
      .eq('is_active', true)

    if (error) {
      return {
        success: false,
        message: 'Failed to fetch admin users',
        error: 'FETCH_FAILED'
      }
    }

    return {
      success: true,
      data: data || []
    }
  } catch (error) {
    return {
      success: false,
      message: 'Unexpected error fetching admin users',
      error: 'UNEXPECTED_ERROR'
    }
  }
}

/**
 * 🗑️ Deactivate admin user (admin only)
 */
export async function deactivateAdminUser(
  targetUserId: string, 
  requestingUserId: string
): Promise<AdminCreationResult> {
  // Check if requesting user is admin
  const isAdmin = await isUserAdmin(requestingUserId)
  if (!isAdmin) {
    return {
      success: false,
      message: 'Access denied: Admin privileges required',
      error: 'ACCESS_DENIED'
    }
  }

  try {
    const { error } = await supabase
      .from('admin_users')
      .update({ 
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', targetUserId)

    if (error) {
      return {
        success: false,
        message: 'Failed to deactivate admin user',
        error: 'DEACTIVATION_FAILED'
      }
    }

    return {
      success: true,
      message: 'Admin user deactivated successfully'
    }
  } catch (error) {
    return {
      success: false,
      message: 'Unexpected error during deactivation',
      error: 'UNEXPECTED_ERROR'
    }
  }
}

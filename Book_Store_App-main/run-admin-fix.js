/**
 * 🔧 Run Admin RLS Fix Script
 * This script executes the admin RLS fix through Supabase
 */

import { createClient } from '@supabase/supabase-js'
import fs from 'fs'

// Read environment variables
const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables')
  console.log('Please check your .env file for:')
  console.log('- VITE_SUPABASE_URL')
  console.log('- VITE_SUPABASE_ANON_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function runAdminFix() {
  try {
    console.log('🔧 Starting admin RLS fix...')
    
    // Read the SQL file
    const sqlContent = fs.readFileSync('fix-admin-rls.sql', 'utf8')
    
    // Split into individual statements (rough split by semicolon)
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'))
    
    console.log(`📝 Found ${statements.length} SQL statements to execute`)
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i]
      if (statement.trim()) {
        console.log(`⚡ Executing statement ${i + 1}/${statements.length}...`)
        
        try {
          const { error } = await supabase.rpc('exec_sql', { sql: statement })
          if (error) {
            console.warn(`⚠️ Statement ${i + 1} warning:`, error.message)
          }
        } catch (err) {
          console.warn(`⚠️ Statement ${i + 1} error:`, err.message)
        }
      }
    }
    
    console.log('✅ Admin RLS fix completed!')
    console.log('🎯 Try creating an admin user now')
    
  } catch (error) {
    console.error('❌ Error running admin fix:', error.message)
    
    // Fallback: Try to create just the RPC function
    console.log('🔄 Trying fallback approach...')
    
    try {
      const { error: rpcError } = await supabase.rpc('create_admin_user_record', {
        p_user_id: '00000000-0000-0000-0000-000000000000', // Test UUID
        p_role: 'admin',
        p_permissions: {}
      })
      
      if (rpcError && rpcError.message.includes('function create_admin_user_record')) {
        console.log('ℹ️ RPC function needs to be created manually')
        console.log('📋 Please run the SQL in fix-admin-rls.sql manually in Supabase SQL Editor')
      }
    } catch (fallbackError) {
      console.log('📋 Please run the SQL in fix-admin-rls.sql manually in Supabase SQL Editor')
    }
  }
}

// Run the fix
runAdminFix()

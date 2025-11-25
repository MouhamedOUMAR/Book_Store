// Simple test to verify Supabase connection
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://xxdovwriignytlotrsqu.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh4ZG92d3JpaWdueXRsb3Ryc3F1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUwODgyNzksImV4cCI6MjA3MDY2NDI3OX0.FvE6Kfc88s5c5fxJECBpJQ4vu5jL9ABq8qZHLW6_B68'

const supabase = createClient(supabaseUrl, supabaseKey)

async function testConnection() {
  console.log('🔍 Testing Supabase connection...')
  
  try {
    // Test 1: Basic connection
    console.log('1. Testing basic connection...')
    const { data: authData, error: authError } = await supabase.auth.getSession()
    if (authError) {
      console.error('❌ Auth test failed:', authError.message)
    } else {
      console.log('✅ Auth connection working')
    }

    // Test 2: Database query
    console.log('2. Testing database query...')
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('count')
      .limit(1)
    
    if (userError) {
      console.error('❌ Users table query failed:', userError.message)
    } else {
      console.log('✅ Users table accessible')
    }

    // Test 3: Check if auth_user_id column exists
    console.log('3. Checking users table structure...')
    const { data: tableData, error: tableError } = await supabase
      .from('users')
      .select('auth_user_id')
      .limit(1)
    
    if (tableError) {
      console.error('❌ auth_user_id column missing:', tableError.message)
      console.log('💡 You may need to run the auth-integration-setup.sql script')
    } else {
      console.log('✅ auth_user_id column exists')
    }

    // Test 4: Check books table
    console.log('4. Testing books table...')
    const { data: booksData, error: booksError } = await supabase
      .from('books')
      .select('count')
      .limit(1)
    
    if (booksError) {
      console.error('❌ Books table query failed:', booksError.message)
    } else {
      console.log('✅ Books table accessible')
    }

    console.log('\n🎉 Connection test complete!')
    
  } catch (error) {
    console.error('💥 Unexpected error:', error)
  }
}

testConnection()

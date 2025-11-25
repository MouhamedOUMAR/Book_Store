// Simple database connection test
import { supabase, testSupabaseConnection, checkDatabaseHealth } from './src/lib/supabase.js';

async function testDatabase() {
  console.log('🔍 Testing Supabase Database Connection...\n');
  
  try {
    // Test basic connection
    console.log('1. Testing basic connection...');
    const isConnected = await testSupabaseConnection();
    console.log(`   Connection status: ${isConnected ? '✅ Connected' : '❌ Failed'}\n`);
    
    // Test database health
    console.log('2. Checking database health...');
    const health = await checkDatabaseHealth();
    console.log(`   Health status: ${health.status}`);
    console.log(`   Message: ${health.message}`);
    if (health.responseTime) {
      console.log(`   Response time: ${health.responseTime.toFixed(2)}ms`);
    }
    console.log('');
    
    // Test basic query
    console.log('3. Testing basic query...');
    const { data, error } = await supabase.from('books').select('*').limit(5);
    
    if (error) {
      console.log(`   ❌ Query failed: ${error.message}`);
      console.log(`   Error details:`, error);
    } else {
      console.log(`   ✅ Query successful`);
      console.log(`   Records found: ${data?.length || 0}`);
      if (data && data.length > 0) {
        console.log(`   Sample record:`, data[0]);
      }
    }
    console.log('');
    
    // Test authentication
    console.log('4. Testing authentication...');
    const { data: authData, error: authError } = await supabase.auth.getUser();
    
    if (authError) {
      console.log(`   ⚠️  Auth check: ${authError.message}`);
    } else {
      console.log(`   ✅ Auth system working`);
      console.log(`   Current user: ${authData.user ? authData.user.email : 'None (anonymous)'}`);
    }
    console.log('');
    
    // Test table structure
    console.log('5. Checking table structure...');
    const tables = ['books', 'categories', 'orders', 'customers'];
    
    for (const table of tables) {
      try {
        const { data, error } = await supabase.from(table).select('*').limit(1);
        if (error) {
          console.log(`   ❌ Table '${table}': ${error.message}`);
        } else {
          console.log(`   ✅ Table '${table}': Available`);
        }
      } catch (err) {
        console.log(`   ❌ Table '${table}': Error - ${err.message}`);
      }
    }
    
  } catch (error) {
    console.error('❌ Database test failed:', error);
  }
}

// Run the test
testDatabase().then(() => {
  console.log('\n🏁 Database test completed');
  process.exit(0);
}).catch((error) => {
  console.error('\n💥 Database test crashed:', error);
  process.exit(1);
});

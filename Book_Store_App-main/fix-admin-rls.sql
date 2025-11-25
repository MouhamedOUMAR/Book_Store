-- ========================================
-- 🔐 FIX ADMIN RLS POLICIES
-- ========================================
-- This script fixes RLS policies for admin user creation

-- 1️⃣ Create RPC function to bypass RLS for admin creation
CREATE OR REPLACE FUNCTION create_admin_user_record(
  p_user_id UUID,
  p_role TEXT DEFAULT 'admin',
  p_permissions JSONB DEFAULT '{}'::jsonb
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER -- This allows the function to bypass RLS
AS $$
BEGIN
  -- Insert into admin_users table with elevated privileges
  INSERT INTO public.admin_users (user_id, role, is_active, permissions, created_at)
  VALUES (
    p_user_id,
    p_role,
    true,
    p_permissions,
    NOW()
  );
END;
$$;

-- 2️⃣ Update RLS policies for admin_users table
-- Drop existing policies if they exist
DROP POLICY IF EXISTS "admin_users_select_policy" ON public.admin_users;
DROP POLICY IF EXISTS "admin_users_insert_policy" ON public.admin_users;
DROP POLICY IF EXISTS "admin_users_update_policy" ON public.admin_users;
DROP POLICY IF EXISTS "admin_users_delete_policy" ON public.admin_users;

-- Enable RLS on admin_users table
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Create new policies that allow admin creation
CREATE POLICY "admin_users_select_policy" ON public.admin_users
  FOR SELECT
  USING (true); -- Allow all users to read admin status (needed for auth checks)

CREATE POLICY "admin_users_insert_policy" ON public.admin_users
  FOR INSERT
  WITH CHECK (true); -- Allow inserts (will be controlled by application logic)

CREATE POLICY "admin_users_update_policy" ON public.admin_users
  FOR UPDATE
  USING (
    -- Allow updates by admins or the user themselves
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.user_id = auth.uid() AND au.is_active = true
    )
    OR user_id = (
      SELECT id FROM public.users WHERE auth_user_id = auth.uid()
    )
  );

CREATE POLICY "admin_users_delete_policy" ON public.admin_users
  FOR DELETE
  USING (
    -- Only allow deletes by admins
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.user_id = auth.uid() AND au.is_active = true
    )
  );

-- 3️⃣ Update users table RLS policies to allow admin operations
-- Drop existing policies if they exist
DROP POLICY IF EXISTS "users_select_policy" ON public.users;
DROP POLICY IF EXISTS "users_insert_policy" ON public.users;
DROP POLICY IF EXISTS "users_update_policy" ON public.users;
DROP POLICY IF EXISTS "users_delete_policy" ON public.users;

-- Enable RLS on users table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create new policies for users table
CREATE POLICY "users_select_policy" ON public.users
  FOR SELECT
  USING (
    -- Users can see their own data, admins can see all
    auth_user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.user_id = id AND au.is_active = true
    )
  );

CREATE POLICY "users_insert_policy" ON public.users
  FOR INSERT
  WITH CHECK (
    -- Allow inserts for new user registration
    auth_user_id = auth.uid()
    OR auth_user_id IS NOT NULL -- Allow system inserts
  );

CREATE POLICY "users_update_policy" ON public.users
  FOR UPDATE
  USING (
    -- Users can update their own data, admins can update any
    auth_user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.admin_users au
      JOIN public.users u ON au.user_id = u.id
      WHERE u.auth_user_id = auth.uid() AND au.is_active = true
    )
  );

CREATE POLICY "users_delete_policy" ON public.users
  FOR DELETE
  USING (
    -- Only admins can delete users
    EXISTS (
      SELECT 1 FROM public.admin_users au
      JOIN public.users u ON au.user_id = u.id
      WHERE u.auth_user_id = auth.uid() AND au.is_active = true
    )
  );

-- 4️⃣ Grant necessary permissions
-- Grant execute permission on the RPC function to authenticated users
GRANT EXECUTE ON FUNCTION create_admin_user_record(UUID, TEXT, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION create_admin_user_record(UUID, TEXT, JSONB) TO anon;

-- Grant permissions on tables
GRANT SELECT, INSERT, UPDATE ON public.users TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.admin_users TO authenticated;

-- 5️⃣ Create helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_uuid UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.admin_users au
    JOIN public.users u ON au.user_id = u.id
    WHERE u.auth_user_id = user_uuid 
    AND au.is_active = true
  );
END;
$$;

-- Grant execute permission on helper function
GRANT EXECUTE ON FUNCTION is_admin(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION is_admin(UUID) TO anon;

-- 6️⃣ Update the user creation trigger to handle admin assignment
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_role TEXT := 'user';
BEGIN
  -- Check if email contains 'admin' for auto-admin assignment
  IF NEW.email LIKE '%admin%' THEN
    user_role := 'admin';
  END IF;

  -- Check user metadata for role
  IF NEW.raw_user_meta_data->>'role' IS NOT NULL THEN
    user_role := NEW.raw_user_meta_data->>'role';
  END IF;

  -- Insert user profile
  INSERT INTO public.users (auth_user_id, email, name, role, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    user_role,
    NOW(),
    NOW()
  );

  -- If admin, also add to admin_users table
  IF user_role = 'admin' THEN
    INSERT INTO public.admin_users (user_id, role, is_active, created_at)
    SELECT id, 'admin', true, NOW()
    FROM public.users 
    WHERE auth_user_id = NEW.id;
  END IF;

  RETURN NEW;
END;
$$;

-- Recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 7️⃣ Success message
DO $$
BEGIN
  RAISE NOTICE '✅ Admin RLS policies fixed successfully!';
  RAISE NOTICE '🔧 RPC function created: create_admin_user_record()';
  RAISE NOTICE '🛡️ RLS policies updated for users and admin_users tables';
  RAISE NOTICE '🎯 Admin creation should now work properly';
END $$;

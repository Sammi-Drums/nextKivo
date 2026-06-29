import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

function createSessionClient() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { cookies: { get(name) { return cookieStore.get(name)?.value; } } }
  );
}

/**
 * GET /api/team — List all admin team members
 *
 * Joins admins with users to get email, status, last_login.
 * Sorted with you (the current user) first, then alphabetically.
 */
export async function GET() {
  const supabase = createSessionClient();
  const { data: { user: currentUser } } = await supabase.auth.getUser();
  if (!currentUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data, error } = await supabase
    .from('admins')
    .select(`
      *,
      user:users(email, status, last_login, role)
    `)
    .order('created_at', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({
    team: data,
    currentUserId: currentUser.id,
  });
}

/**
 * POST /api/team — Create a new admin team member
 *
 * Two roles available:
 *   - admin: regular admin (can do most things)
 *   - super_admin: full access (can manage the team itself)
 *
 * Only super_admins should be able to add new team members.
 * We check the requesting user's role first.
 */
export async function POST(request) {
  const sessionClient = createSessionClient();
  const { data: { user: currentUser } } = await sessionClient.auth.getUser();
  if (!currentUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const adminClient = createAdminClient();

  // Verify the requesting user is a super_admin
  const { data: requestingUser } = await adminClient
    .from('users')
    .select('role')
    .eq('id', currentUser.id)
    .single();

  if (requestingUser?.role !== 'super_admin') {
    return NextResponse.json(
      { error: 'Only super admins can add team members' },
      { status: 403 }
    );
  }

  const body = await request.json();
  const { email, full_name, position, role } = body;

  if (!email || !full_name) {
    return NextResponse.json(
      { error: 'Email and full name are required' },
      { status: 400 }
    );
  }

  if (role !== 'admin' && role !== 'super_admin') {
    return NextResponse.json(
      { error: 'Role must be either "admin" or "super_admin"' },
      { status: 400 }
    );
  }

  try {
    // Generate a temporary password
    const tempPassword = 'Kivo' + Math.random().toString(36).slice(-8) + '!';

    // Step 1: Create Supabase Auth account
    const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: { full_name, role },
    });

    if (authError) {
      return NextResponse.json(
        { error: 'Failed to create auth account: ' + authError.message },
        { status: 500 }
      );
    }

    const newUserId = authData.user.id;
    const username = full_name.toLowerCase().replace(/\s+/g, '.');

    // Step 2: Insert into users table
    const { error: userError } = await adminClient.from('users').insert({
      id: newUserId,
      username,
      password_hash: 'managed_by_supabase_auth',
      email,
      role,
      status: 'active',
    });

    if (userError) {
      await adminClient.auth.admin.deleteUser(newUserId);
      return NextResponse.json({ error: userError.message }, { status: 500 });
    }

    // Step 3: Insert into admins table
    const { data: admin, error: adminError } = await adminClient
      .from('admins')
      .insert({
        user_id: newUserId,
        full_name,
        position: position || (role === 'super_admin' ? 'Super Administrator' : 'Administrator'),
      })
      .select()
      .single();

    if (adminError) {
      return NextResponse.json({ error: adminError.message }, { status: 500 });
    }

    return NextResponse.json({
      admin,
      credentials: { email, temporary_password: tempPassword },
      message: 'Admin team member created successfully',
    }, { status: 201 });

  } catch (err) {
    return NextResponse.json({ error: 'Server error: ' + err.message }, { status: 500 });
  }
}

/**
 * PATCH /api/team — Update a team member's status
 *
 * Used to suspend or reactivate other admins.
 * You cannot suspend yourself.
 */
export async function PATCH(request) {
  const sessionClient = createSessionClient();
  const { data: { user: currentUser } } = await sessionClient.auth.getUser();
  if (!currentUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const adminClient = createAdminClient();

  // Verify super admin
  const { data: requestingUser } = await adminClient
    .from('users')
    .select('role')
    .eq('id', currentUser.id)
    .single();

  if (requestingUser?.role !== 'super_admin') {
    return NextResponse.json(
      { error: 'Only super admins can modify team members' },
      { status: 403 }
    );
  }

  const body = await request.json();
  const { user_id, new_status } = body;

  if (user_id === currentUser.id) {
    return NextResponse.json(
      { error: 'You cannot change your own status' },
      { status: 400 }
    );
  }

  if (!['active', 'suspended'].includes(new_status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  const { error } = await adminClient
    .from('users')
    .update({ status: new_status })
    .eq('id', user_id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ message: `Admin ${new_status === 'active' ? 'reactivated' : 'suspended'}` });
}

import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// Master key client — bypasses RLS
function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

// Session client — respects RLS
function createSessionClient() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) { return cookieStore.get(name)?.value; },
      },
    }
  );
}

/**
 * GET /api/drivers/[id]
 * 
 * Fetches ONE driver with ALL their related data:
 * - City name (from cities table)
 * - User account info (from users table)
 * - Vehicles (from vehicles table)
 * - Emergency contacts (from emergency_contacts table)
 * - Approval history (from driver_approval_logs table, with admin name)
 */
export async function GET(request, { params }) {
  const supabase = createSessionClient();

  // Check authentication
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // params.id comes from the [id] folder name
  const driverId = params.id;

  // Fetch the driver with all related data in ONE query
  const { data: driver, error } = await supabase
    .from('drivers')
    .select(`
      *,
      city:cities(city_name),
      user:users(email, username, status, last_login),
      vehicles(*),
      emergency_contacts(*),
      approval_logs:driver_approval_logs(
        id,
        action,
        remarks,
        created_at,
        admin:admins(full_name)
      )
    `)
    .eq('id', driverId)
    .order('created_at', { referencedTable: 'driver_approval_logs', ascending: false })
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json({ driver });
}

/**
 * PATCH /api/drivers/[id]
 * 
 * Updates a driver's status. Used for:
 * - Approving a pending driver
 * - Rejecting a pending driver
 * - Suspending an active driver
 * - Reactivating a suspended driver
 * 
 * Every action gets logged in driver_approval_logs
 * so there's a full audit trail of who did what and when.
 */
export async function PATCH(request, { params }) {
  const sessionClient = createSessionClient();

  // Check authentication
  const { data: { user: currentUser } } = await sessionClient.auth.getUser();
  if (!currentUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const driverId = params.id;
  const body = await request.json();
  const { action, remarks } = body;

  // Validate the action
  const validActions = ['approved', 'rejected', 'suspended', 'reactivated'];
  if (!validActions.includes(action)) {
    return NextResponse.json(
      { error: `Invalid action. Must be one of: ${validActions.join(', ')}` },
      { status: 400 }
    );
  }

  const adminClient = createAdminClient();

  // Look up the admin record for the current user
  const { data: adminRecord } = await adminClient
    .from('admins')
    .select('id, full_name')
    .eq('user_id', currentUser.id)
    .single();

  if (!adminRecord) {
    return NextResponse.json({ error: 'Admin record not found' }, { status: 403 });
  }

  // Map the action to the correct field updates
  // This is the BUSINESS LOGIC — what should change for each action
  let updates = {};
  switch (action) {
    case 'approved':
      updates = {
        approval_status: 'approved',
        driver_status: 'active',
        approved_by: adminRecord.id,
        approved_at: new Date().toISOString(),
      };
      break;
    case 'rejected':
      updates = {
        approval_status: 'rejected',
        driver_status: 'inactive',
      };
      break;
    case 'suspended':
      updates = {
        driver_status: 'suspended',
      };
      break;
    case 'reactivated':
      updates = {
        driver_status: 'active',
      };
      break;
  }

  // Add the updated_at timestamp
  updates.updated_at = new Date().toISOString();

  try {
    // Step 1: Update the driver record
    const { data: updatedDriver, error: updateError } = await adminClient
      .from('drivers')
      .update(updates)
      .eq('id', driverId)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json({ error: 'Failed to update: ' + updateError.message }, { status: 500 });
    }

    // Step 2: Write to the audit log
    // This is the AUDIT TRAIL — a permanent record of every action
    const { error: logError } = await adminClient
      .from('driver_approval_logs')
      .insert({
        driver_id: driverId,
        admin_id: adminRecord.id,
        action: action,
        remarks: remarks || null,
      });

    if (logError) {
      // Log failed but update succeeded — not ideal but not fatal
      console.error('Failed to write audit log:', logError.message);
    }

    return NextResponse.json({
      driver: updatedDriver,
      logged_by: adminRecord.full_name,
      message: `Driver ${action} successfully`,
    });

  } catch (err) {
    return NextResponse.json({ error: 'Server error: ' + err.message }, { status: 500 });
  }
}

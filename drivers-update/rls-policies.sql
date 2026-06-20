-- ============================================================
-- KIVO RIDES — RLS Policies (Admin Dashboard)
-- Run this in Supabase SQL Editor
-- ============================================================

-- Allow authenticated users to read all tables
-- (The Next.js middleware already ensures only logged-in admins reach the dashboard)

-- USERS
CREATE POLICY "Admins can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert users"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can update users"
  ON users FOR UPDATE
  TO authenticated
  USING (true);

-- ADMINS
CREATE POLICY "Admins can view all admins"
  ON admins FOR SELECT
  TO authenticated
  USING (true);

-- CITIES
CREATE POLICY "Admins can view cities"
  ON cities FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage cities"
  ON cities FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- DRIVERS
CREATE POLICY "Admins can view all drivers"
  ON drivers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert drivers"
  ON drivers FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can update drivers"
  ON drivers FOR UPDATE
  TO authenticated
  USING (true);

-- VEHICLES
CREATE POLICY "Admins can view vehicles"
  ON vehicles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert vehicles"
  ON vehicles FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can update vehicles"
  ON vehicles FOR UPDATE
  TO authenticated
  USING (true);

-- DRIVER DOCUMENTS
CREATE POLICY "Admins can view documents"
  ON driver_documents FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert documents"
  ON driver_documents FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- EMERGENCY CONTACTS
CREATE POLICY "Admins can view emergency contacts"
  ON emergency_contacts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert emergency contacts"
  ON emergency_contacts FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- DRIVER APPROVAL LOGS
CREATE POLICY "Admins can view approval logs"
  ON driver_approval_logs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert approval logs"
  ON driver_approval_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- PASSENGERS
CREATE POLICY "Admins can view passengers"
  ON passengers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert passengers"
  ON passengers FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- TRIPS
CREATE POLICY "Admins can view trips"
  ON trips FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert trips"
  ON trips FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can update trips"
  ON trips FOR UPDATE
  TO authenticated
  USING (true);

-- PAYMENTS
CREATE POLICY "Admins can view payments"
  ON payments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert payments"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- WALLETS
CREATE POLICY "Admins can view wallets"
  ON wallets FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage wallets"
  ON wallets FOR ALL
  TO authenticated
  USING (true);

-- TRANSACTIONS
CREATE POLICY "Admins can view transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert transactions"
  ON transactions FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- PROMOTIONS
CREATE POLICY "Admins can view promotions"
  ON promotions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage promotions"
  ON promotions FOR ALL
  TO authenticated
  USING (true);

-- OPERATING ZONES
CREATE POLICY "Admins can view zones"
  ON operating_zones FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage zones"
  ON operating_zones FOR ALL
  TO authenticated
  USING (true);

-- PAYOUTS
CREATE POLICY "Admins can view payouts"
  ON payouts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage payouts"
  ON payouts FOR ALL
  TO authenticated
  USING (true);

-- NOTIFICATIONS
CREATE POLICY "Admins can view notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage notifications"
  ON notifications FOR ALL
  TO authenticated
  USING (true);

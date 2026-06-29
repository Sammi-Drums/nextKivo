'use client';

import { useState, useEffect } from 'react';
import { IconCoin, IconReceipt, IconChartBar, IconTrendingUp, IconRefresh } from '@tabler/icons-react';
import PageHeader from '@/components/layout/PageHeader';
import StatCard from '@/components/ui/StatCard';

export default function RevenuePage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/transactions');
      const data = await res.json();
      setTransactions(data.transactions || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  // Calculate stats from real payment data
  const successful = transactions.filter((t) => t.payment_status === 'successful');
  const totalRevenue = successful.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const totalTrips = successful.length;
  const avgFare = totalTrips > 0 ? Math.round(totalRevenue / totalTrips) : 0;

  // Commission calculation (15% platform fee)
  const commissionRate = 0.15;
  const platformEarnings = Math.round(totalRevenue * commissionRate);
  const driverPayouts = totalRevenue - platformEarnings;

  // Group by payment method
  const byMethod = successful.reduce((acc, t) => {
    const method = t.payment_method || 'unknown';
    acc[method] = (acc[method] || 0) + Number(t.amount || 0);
    return acc;
  }, {});

  const methodLabels = { cash: '💵 Cash', mobile_money: '📱 Mobile Money', card: '💳 Card' };

  return (
    <>
      <PageHeader
        title="Revenue"
        subtitle="Platform earnings breakdown"
        actions={
          <button className="btn btn-outline" onClick={fetchData}>
            <IconRefresh size={16} /> Refresh
          </button>
        }
      />

      {loading ? (
        <div className="text-center py-10 text-t2">Loading revenue data…</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard color="primary" icon={<IconCoin size={22} />}
              value={`${totalRevenue.toLocaleString()} FCFA`}
              label="Total Revenue" trend={`From ${totalTrips} completed trips`} />
            <StatCard color="warn" icon={<IconReceipt size={22} />}
              value={`${platformEarnings.toLocaleString()} FCFA`}
              label="Platform Earnings (15%)" trend="Commission collected" />
            <StatCard color="info" icon={<IconChartBar size={22} />}
              value={`${driverPayouts.toLocaleString()} FCFA`}
              label="Driver Payouts (85%)" trend="Owed to drivers" />
            <StatCard color="danger" icon={<IconTrendingUp size={22} />}
              value={`${avgFare.toLocaleString()} FCFA`}
              label="Average Fare" trend="Per completed trip" />
          </div>

          {/* Revenue by payment method */}
          <div className="card mb-6">
            <h3 className="font-semibold mb-4">Revenue by Payment Method</h3>
            {Object.keys(byMethod).length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {Object.entries(byMethod).map(([method, amount]) => (
                  <div key={method} className="bg-s2 rounded-r p-4">
                    <div className="text-lg mb-1">{methodLabels[method] || method}</div>
                    <div className="text-xl font-extrabold">{Number(amount).toLocaleString()} FCFA</div>
                    <div className="text-xs text-t2 mt-1">
                      {totalRevenue > 0 ? Math.round((amount / totalRevenue) * 100) : 0}% of total
                    </div>
                    {/* Simple progress bar */}
                    <div className="w-full bg-s3 rounded-full h-1.5 mt-2">
                      <div
                        className="bg-primary rounded-full h-1.5 transition-all duration-500"
                        style={{ width: `${totalRevenue > 0 ? (amount / totalRevenue) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-t2 text-sm text-center py-6">No revenue data yet. Complete some trips to see earnings.</p>
            )}
          </div>

          {/* Commission breakdown */}
          <div className="card">
            <h3 className="font-semibold mb-4">Commission Breakdown</h3>
            <div className="bg-s2 rounded-r p-4">
              <div className="flex items-center justify-between py-2 border-b border-br">
                <span className="text-t2">Gross Revenue</span>
                <span className="font-semibold">{totalRevenue.toLocaleString()} FCFA</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-br">
                <span className="text-t2">Platform Commission (15%)</span>
                <span className="font-semibold text-primary">- {platformEarnings.toLocaleString()} FCFA</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-t2 font-semibold">Net Driver Earnings</span>
                <span className="font-extrabold text-lg">{driverPayouts.toLocaleString()} FCFA</span>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/ui/Card';
import { getWaterAnalytics } from '../services/waterService';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';
import { Droplets, TrendingUp, Layers, PieChart as PieIcon } from 'lucide-react';

export const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#16A34A', '#2563EB', '#D97706', '#9333EA', '#059669', '#DC2626'];

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        setLoading(true);
        const res = await getWaterAnalytics();
        if (res.success) setAnalytics(res.data);
      } catch (err) {
        console.error('[AnalyticsPage] Error loading analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, []);

  return (
    <Layout title="Water Consumption Analytics & Efficiency">
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading analytics metrics...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Top Row: Bar Chart & Pie Chart */}
          <div className="grid-2">
            <Card style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <Layers color="var(--color-primary)" size={20} />
                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Water Volume Consumed by Land Parcel</h3>
              </div>
              <div style={{ width: '100%', height: 300 }}>
                {analytics?.landBreakdown?.length === 0 ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-muted)' }}>
                    No water usage recorded yet.
                  </div>
                ) : (
                  <ResponsiveContainer>
                    <BarChart data={analytics?.landBreakdown || []} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="landName" tick={{ fontSize: 12, fill: '#64748B' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                      <Tooltip formatter={(val) => [`${val.toLocaleString()} Liters`, 'Water Volume']} />
                      <Bar dataKey="totalVolumeLiters" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>

            <Card style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <PieIcon color="var(--color-primary)" size={20} />
                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Water Volume Distribution by Source</h3>
              </div>
              <div style={{ width: '100%', height: 300 }}>
                {analytics?.sourceBreakdown?.length === 0 ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-muted)' }}>
                    No water usage recorded yet.
                  </div>
                ) : (
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={analytics?.sourceBreakdown || []}
                        dataKey="totalVolumeLiters"
                        nameKey="_id"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        innerRadius={50}
                        paddingAngle={4}
                        label={({ name, percent }) => `${name.replace('_', ' ')} (${(percent * 100).toFixed(0)}%)`}
                      >
                        {(analytics?.sourceBreakdown || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => [`${val.toLocaleString()} Liters`, 'Volume']} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>
          </div>

          {/* Bottom Row: 30-Day Trend Chart */}
          <Card style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <TrendingUp color="var(--color-primary)" size={20} />
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Daily Water Consumption Trend (Last 30 Days)</h3>
                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Liters delivered per calendar day</span>
              </div>
            </div>
            <div style={{ width: '100%', height: 300 }}>
              {analytics?.dailyTrend?.length === 0 ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-muted)' }}>
                  No historical usage trend data available.
                </div>
              ) : (
                <ResponsiveContainer>
                  <AreaChart data={analytics?.dailyTrend || []} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                    <defs>
                      <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#16A34A" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="_id" tick={{ fontSize: 12, fill: '#64748B' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                    <Tooltip formatter={(val) => [`${val.toLocaleString()} Liters`, 'Volume']} />
                    <Area type="monotone" dataKey="totalVolume" stroke="#16A34A" strokeWidth={3} fillOpacity={1} fill="url(#colorVolume)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>

        </div>
      )}
    </Layout>
  );
};

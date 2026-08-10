import React, { useEffect, useState, useContext } from 'react';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { AuthContext } from '../context/AuthContext';
import { getDashboardStats, getUpcomingIrrigations, getAgronomicRecommendations } from '../services/dashboardService';
import { updateScheduleStatus } from '../services/scheduleService';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import {
  MapPin,
  Sprout,
  CalendarDays,
  Droplets,
  Users,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  Plus,
  Calendar,
  Cpu,
  ShieldCheck,
  Zap,
  Layers,
  PieChart as PieIcon,
  Sparkles,
  FileBarChart,
} from 'lucide-react';

// ============================================================================
// FARMER DASHBOARD COMPONENT
// ============================================================================
const FarmerDashboard = ({ stats, upcoming, alerts, onComplete, loading }) => {
  const { user } = useContext(AuthContext);

  return (
    <div>
      {/* Welcome Banner */}
      <Card mint style={{ marginBottom: '24px', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles color="var(--color-primary)" size={20} />
              <h2 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-text-dark)' }}>
                Welcome back, {user?.name || 'Farmer'}!
              </h2>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
              Manage your land parcels, crop water requirements, and automated irrigation schedules.
            </p>
          </div>

          {/* Farmer Quick Actions Bar */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link to="/lands">
              <Button variant="secondary" style={{ fontSize: '13px', padding: '8px 14px' }}>
                <Plus size={16} /> Add Land
              </Button>
            </Link>
            <Link to="/crops">
              <Button variant="secondary" style={{ fontSize: '13px', padding: '8px 14px' }}>
                <Plus size={16} /> Add Crop
              </Button>
            </Link>
            <Link to="/schedules">
              <Button style={{ fontSize: '13px', padding: '8px 14px' }}>
                <Cpu size={16} /> Generate Schedule
              </Button>
            </Link>
            <Link to="/calendar">
              <Button variant="outline" style={{ fontSize: '13px', padding: '8px 14px' }}>
                <Calendar size={16} /> Calendar
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* KPI Summary Cards */}
      <div className="grid-4" style={{ marginBottom: '24px' }}>
        <Card mint>
          <div className="stat-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Total Land Area</div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: '4px' }}>
                {loading ? '...' : `${stats?.totalLandAreaAcres || 0} Acres`}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>{stats?.totalLandsCount || 0} Parcels</span>
            </div>
            <div className="stat-icon">
              <MapPin size={24} />
            </div>
          </div>
        </Card>

        <Card mint>
          <div className="stat-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Active Crops</div>
              <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: '4px' }}>
                {loading ? '...' : stats?.activeCropsCount || 0}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-primary-hover)', fontWeight: 600 }}>Active Growing</span>
            </div>
            <div className="stat-icon" style={{ background: '#DCFCE7' }}>
              <Sprout size={24} />
            </div>
          </div>
        </Card>

        <Card mint>
          <div className="stat-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Today's Irrigations</div>
              <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: '4px' }}>
                {loading ? '...' : stats?.todaysIrrigationsCount || 0}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>{stats?.upcomingSchedulesCount || 0} Pending Total</span>
            </div>
            <div className="stat-icon" style={{ background: '#EFF6FF', color: '#2563EB' }}>
              <CalendarDays size={24} />
            </div>
          </div>
        </Card>

        <Card mint>
          <div className="stat-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Water Consumed</div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: '4px' }}>
                {loading ? '...' : `${(stats?.totalWaterUsedLiters || 0).toLocaleString()} L`}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 600 }}>
                💧 ~{(stats?.waterSavedLiters || 0).toLocaleString()} L Saved
              </span>
            </div>
            <div className="stat-icon" style={{ background: '#F3E8FF', color: '#9333EA' }}>
              <Droplets size={24} />
            </div>
          </div>
        </Card>
      </div>

      {/* Main Grid Section */}
      <div className="grid-3" style={{ marginBottom: '24px' }}>
        
        {/* Left Column: Upcoming Irrigation Timeline (Spans 2 columns) */}
        <div style={{ gridColumn: 'span 2' }}>
          <Card style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Upcoming Scheduled Irrigations</h3>
                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Next 5 runs for your farm parcels</span>
              </div>
              <Link to="/schedules" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                View All <ArrowUpRight size={16} />
              </Link>
            </div>

            {upcoming.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', color: 'var(--color-text-muted)', background: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
                No pending irrigation runs scheduled. Use the Schedule Generator to create automated runs.
              </div>
            ) : (
              <div className="ag-table-container">
                <table className="ag-table">
                  <thead>
                    <tr>
                      <th>Land & Soil</th>
                      <th>Crop & Stage</th>
                      <th>Scheduled Date</th>
                      <th>Start Time</th>
                      <th>Target Water</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcoming.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--color-text-dark)' }}>{item.landId?.name || 'Land'}</div>
                          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>
                            {item.landId?.soilType} soil
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--color-primary-hover)' }}>{item.cropId?.name || 'Crop'}</div>
                          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>
                            {item.cropId?.growthStage?.replace('_', ' ')}
                          </div>
                        </td>
                        <td>{new Date(item.scheduledDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</td>
                        <td style={{ fontWeight: 600 }}>{item.startTime}</td>
                        <td style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{item.waterVolumeLiters.toLocaleString()} L</td>
                        <td>
                          <Button
                            variant="secondary"
                            style={{ padding: '4px 10px', fontSize: '12px' }}
                            onClick={() => onComplete(item._id)}
                          >
                            <CheckCircle2 size={14} /> Complete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Agronomic Soil Insights */}
        <div>
          <Card mint style={{ height: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <div style={{ padding: '6px', background: '#FFFFFF', borderRadius: '8px', color: 'var(--color-primary)' }}>
                <Zap size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Agronomic Insights</h3>
                <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Internal DB parameters</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 'var(--radius-sm)',
                    padding: '12px 14px',
                    border: '1px solid var(--color-card-mint-border)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-dark)' }}>{alert.title}</span>
                    <span style={{ fontSize: '10px', background: 'var(--color-primary-subtle)', color: 'var(--color-primary-hover)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                      {alert.badge}
                    </span>
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--color-text-medium)', lineHeight: 1.4 }}>{alert.message}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
};

// ============================================================================
// ADMIN DASHBOARD COMPONENT
// ============================================================================
const AdminDashboard = ({ stats, loading }) => {
  const COLORS = ['#16A34A', '#2563EB', '#D97706', '#9333EA', '#059669', '#DC2626'];

  return (
    <div>
      {/* Admin Welcome Header & Quick Action Buttons */}
      <Card style={{ marginBottom: '24px', padding: '24px', borderLeft: '4px solid #DC2626' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck color="#DC2626" size={24} />
              <h2 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-text-dark)' }}>
                System Administration Overview
              </h2>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
              Monitor system-wide farmer accounts, agricultural land allocations, and total water consumption.
            </p>
          </div>

          {/* Admin Quick Action Navigation Bar */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link to="/admin/farmers">
              <Button style={{ fontSize: '13px', padding: '8px 14px', background: '#2563EB' }}>
                <Users size={16} /> Manage Farmers
              </Button>
            </Link>
            <Link to="/lands">
              <Button variant="secondary" style={{ fontSize: '13px', padding: '8px 14px' }}>
                <MapPin size={16} /> Manage Lands
              </Button>
            </Link>
            <Link to="/crops">
              <Button variant="secondary" style={{ fontSize: '13px', padding: '8px 14px' }}>
                <Sprout size={16} /> Manage Crops
              </Button>
            </Link>
            <Link to="/reports">
              <Button variant="outline" style={{ fontSize: '13px', padding: '8px 14px' }}>
                <FileBarChart size={16} /> System Reports
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* Admin KPI Stat Grid */}
      <div className="grid-4" style={{ marginBottom: '24px' }}>
        <Card mint>
          <div className="stat-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Total Farmers</div>
              <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: '4px' }}>
                {loading ? '...' : stats?.totalFarmers || 0}
              </div>
              <span style={{ fontSize: '11px', color: '#2563EB', fontWeight: 600 }}>System Registered</span>
            </div>
            <div className="stat-icon" style={{ background: '#EFF6FF', color: '#2563EB' }}>
              <Users size={24} />
            </div>
          </div>
        </Card>

        <Card mint>
          <div className="stat-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>System Lands</div>
              <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: '4px' }}>
                {loading ? '...' : stats?.totalLands || 0}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Parcels Configured</span>
            </div>
            <div className="stat-icon">
              <MapPin size={24} />
            </div>
          </div>
        </Card>

        <Card mint>
          <div className="stat-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Active Schedules</div>
              <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: '4px' }}>
                {loading ? '...' : stats?.activeSchedules || 0}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>{stats?.totalSchedules || 0} Total Runs</span>
            </div>
            <div className="stat-icon" style={{ background: '#DCFCE7' }}>
              <CalendarDays size={24} />
            </div>
          </div>
        </Card>

        <Card mint>
          <div className="stat-card">
            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>System Water Consumption</div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-text-dark)', marginTop: '4px' }}>
                {loading ? '...' : `${(stats?.totalWaterUsageLiters || 0).toLocaleString()} L`}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 600 }}>
                🌱 ~{(stats?.systemWaterSavedLiters || 0).toLocaleString()} L Saved
              </span>
            </div>
            <div className="stat-icon" style={{ background: '#F3E8FF', color: '#9333EA' }}>
              <Droplets size={24} />
            </div>
          </div>
        </Card>
      </div>

      {/* Admin Analytical Grid */}
      <div className="grid-2" style={{ marginBottom: '24px' }}>
        {/* Recent Farmer Registrations Table */}
        <Card style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Recent Farmer Registrations</h3>
            <Link to="/admin/farmers" style={{ fontSize: '13px', color: '#2563EB', fontWeight: 600, textDecoration: 'none' }}>
              View Directory <ArrowUpRight size={16} />
            </Link>
          </div>

          {!stats?.recentRegistrations || stats.recentRegistrations.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--color-text-muted)', background: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
              No farmer registrations found.
            </div>
          ) : (
            <div className="ag-table-container">
              <table className="ag-table">
                <thead>
                  <tr>
                    <th>Farmer Name</th>
                    <th>Email</th>
                    <th>Farm Name</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentRegistrations.map((farmer) => (
                    <tr key={farmer._id}>
                      <td style={{ fontWeight: 700 }}>{farmer.name}</td>
                      <td style={{ fontSize: '12px' }}>{farmer.email}</td>
                      <td>{farmer.farmName || 'My Farm'}</td>
                      <td>{new Date(farmer.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* System Irrigation Method Distribution Chart */}
        <Card style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <PieIcon color="var(--color-primary)" size={20} />
            <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Irrigation Method Distribution</h3>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            {!stats?.methodDistribution || stats.methodDistribution.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-muted)' }}>
                No method distribution data.
              </div>
            ) : (
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={stats.methodDistribution}
                    dataKey="count"
                    nameKey="method"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    innerRadius={45}
                    paddingAngle={4}
                    label={({ method, count }) => `${method} (${count})`}
                  >
                    {stats.methodDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

    </div>
  );
};

// ============================================================================
// MAIN DASHBOARD SWITCHER PAGE
// ============================================================================
export const DashboardPage = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [upcoming, setUpcoming] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, upcomingRes, alertsRes] = await Promise.all([
        getDashboardStats(),
        getUpcomingIrrigations(),
        getAgronomicRecommendations(),
      ]);
      if (statsRes.success) setStats(statsRes.data);
      if (upcomingRes.success) setUpcoming(upcomingRes.data);
      if (alertsRes.success) setAlerts(alertsRes.data);
    } catch (err) {
      console.error('[DashboardPage] Error loading overview data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleCompleteSchedule = async (scheduleId) => {
    try {
      await updateScheduleStatus(scheduleId, { status: 'completed' });
      loadDashboardData();
    } catch (err) {
      alert('Failed to update schedule: ' + err.message);
    }
  };

  const isAdmin = user?.role === 'admin';
  const pageTitle = isAdmin ? 'Admin Control Dashboard' : 'Farmer Control Dashboard';

  return (
    <Layout title={pageTitle}>
      {isAdmin ? (
        <AdminDashboard stats={stats} loading={loading} />
      ) : (
        <FarmerDashboard
          stats={stats}
          upcoming={upcoming}
          alerts={alerts}
          onComplete={handleCompleteSchedule}
          loading={loading}
        />
      )}
    </Layout>
  );
};

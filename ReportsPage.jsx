import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { getSummaryReport } from '../services/reportService';
import { FileBarChart, Printer, Calendar, Droplets, MapPin, CheckCircle2 } from 'lucide-react';

export const ReportsPage = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchReport = async () => {
    try {
      setLoading(true);
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await getSummaryReport(params);
      if (res.success) setReport(res.data);
    } catch (err) {
      console.error('[ReportsPage] Error generating report:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <Layout title="Farm Reports & Compliance Summary">
      {/* Filter Bar */}
      <Card style={{ marginBottom: '24px', padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-medium)' }}>From:</span>
              <input
                type="date"
                className="form-input"
                style={{ width: 'auto', padding: '6px 10px', fontSize: '13px' }}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-medium)' }}>To:</span>
              <input
                type="date"
                className="form-input"
                style={{ width: 'auto', padding: '6px 10px', fontSize: '13px' }}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <Button variant="secondary" onClick={fetchReport} style={{ padding: '6px 14px', fontSize: '13px' }}>
              Generate Report
            </Button>
          </div>

          <Button onClick={handlePrint}>
            <Printer size={16} /> Print / Export PDF
          </Button>
        </div>
      </Card>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Compiling report data...</div>
      ) : !report ? (
        <div className="ag-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
          No report data compiled.
        </div>
      ) : (
        <div id="printable-report" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Printable Report Header */}
          <Card mint style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-text-dark)' }}>
                  {report.farmName || 'Irrigation Schedule Report'}
                </h2>
                <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                  Farmer / Manager: <strong>{report.farmerName}</strong>
                </div>
              </div>
              <div style={{ textAlign: 'right', fontSize: '12px', color: 'var(--color-text-muted)' }}>
                <div>Report Generated:</div>
                <div style={{ fontWeight: 600, color: 'var(--color-text-dark)' }}>
                  {new Date(report.reportGeneratedAt).toLocaleString()}
                </div>
              </div>
            </div>
          </Card>

          {/* Key Summary Cards */}
          <div className="grid-4">
            <Card>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 600 }}>PARCELS MANAGED</div>
              <div style={{ fontSize: '24px', fontWeight: 700, marginTop: '4px' }}>{report.totals?.totalLands}</div>
            </Card>
            <Card>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 600 }}>ACTIVE CROPS</div>
              <div style={{ fontSize: '24px', fontWeight: 700, marginTop: '4px', color: 'var(--color-primary-hover)' }}>{report.totals?.totalCrops}</div>
            </Card>
            <Card>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 600 }}>SCHEDULED RUNS</div>
              <div style={{ fontSize: '24px', fontWeight: 700, marginTop: '4px' }}>{report.totals?.totalSchedulesCount}</div>
            </Card>
            <Card>
              <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 600 }}>EXECUTED WATER VOLUME</div>
              <div style={{ fontSize: '22px', fontWeight: 700, marginTop: '4px', color: 'var(--color-primary)' }}>
                {(report.totals?.totalExecutedVolumeLiters || 0).toLocaleString()} L
              </div>
            </Card>
          </div>

          {/* Water Usage by Land Parcel Breakdown */}
          <Card style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>Water Delivery Breakdown by Land Parcel</h3>
            <div className="ag-table-container">
              <table className="ag-table">
                <thead>
                  <tr>
                    <th>Land Parcel</th>
                    <th>Total Water Delivered (Liters)</th>
                    <th>Share %</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(report.landWaterSummary || {}).length === 0 ? (
                    <tr>
                      <td colSpan={3} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>No usage recorded in date range</td>
                    </tr>
                  ) : (
                    Object.entries(report.landWaterSummary).map(([landName, volume]) => {
                      const sharePct = report.totals?.totalExecutedVolumeLiters > 0
                        ? ((volume / report.totals.totalExecutedVolumeLiters) * 100).toFixed(1)
                        : '0.0';
                      return (
                        <tr key={landName}>
                          <td style={{ fontWeight: 600 }}>{landName}</td>
                          <td style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{volume.toLocaleString()} L</td>
                          <td style={{ fontWeight: 600 }}>{sharePct}%</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>

        </div>
      )}
    </Layout>
  );
};

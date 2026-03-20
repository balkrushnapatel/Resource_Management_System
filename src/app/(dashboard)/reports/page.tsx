"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import styles from './Reports.module.css';

interface AnalyticsData {
    stats: {
        resourceCount: number;
        activeBookings: number;
        pendingMaintenance: number;
        utilization: number;
    };
    usageByType: Array<{
        name: string;
        percentage: number;
    }>;
    recentActivity: Array<{
        time: string;
        user: string;
        resource: string;
        action: string;
    }>;
}

export default function ReportsPage() {
    const { user } = useAuth();
    const role = user?.role || 'guest';
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);

    if (role !== 'admin' && role !== 'approver') {
        return (
            <div className={styles.container}>
                <header className={styles.header}>
                    <h1>Access Denied</h1>
                </header>
                <div className="glass-panel" style={{ padding: 40, textAlign: 'center' }}>
                    <p>You do not have permission to view system reports.</p>
                </div>
            </div>
        );
    }

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const res = await fetch('/api/analytics');
            if (res.ok) {
                const json = await res.json();
                setData(json);
            }
        } catch (e) {
            console.error('Failed to fetch analytics:', e);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if (!data) return;

        // Prepare CSV data from live state
        const csvData = [
            ['Category', 'Value'],
            ['Total Resources', data.stats.resourceCount],
            ['Active Bookings', data.stats.activeBookings],
            ['Pending Maintenance', data.stats.pendingMaintenance],
            ['Avg. Utilization (%)', data.stats.utilization],
            [],
            ['Resource Type Usage', 'Percentage'],
            ...data.usageByType.map(u => [u.name, `${u.percentage}%`]),
            [],
            ['Recent Activity Log'],
            ['Time', 'User', 'Action', 'Resource'],
            ...data.recentActivity.map(a => [a.time, a.user, a.action, a.resource])
        ];

        const csvContent = csvData.map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `Resource_Management_Report_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        alert('Report exported successfully! Check your downloads.');
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1>Reports & Analysis</h1>
                    <p className={styles.subtitle}>Insights into resource usage and operations.</p>
                </div>
                <button
                    className="btn btn-secondary"
                    onClick={handleExport}
                    disabled={loading}
                >
                    {loading ? 'Processing...' : 'Export Data'}
                </button>
            </header>

            <div className={styles.summaryGrid}>
                <div className={`${styles.card} glass-panel`}>
                    <h3>Total Bookings (Active)</h3>
                    <div className={styles.value}>{loading ? '...' : data?.stats.activeBookings}</div>
                    <div className={styles.trend}>Live data from database</div>
                </div>
                <div className={`${styles.card} glass-panel`}>
                    <h3>Maintenance Items</h3>
                    <div className={styles.value}>{loading ? '...' : data?.stats.pendingMaintenance}</div>
                    <div className={styles.trend}>Pending attention</div>
                </div>
                <div className={`${styles.card} glass-panel`}>
                    <h3>Avg. Utilization</h3>
                    <div className={styles.value}>{loading ? '...' : `${data?.stats.utilization}%`}</div>
                    <div className={styles.trend}>Based on current occupancy</div>
                </div>
            </div>

            <div className={styles.chartsGrid}>
                <div className={`${styles.card} glass-panel`}>
                    <h2>Resource Usage by Type</h2>
                    <div className={styles.chartContainer}>
                        {loading ? <p>Calculating metrics...</p> :
                            data?.usageByType.length === 0 ? <p>No type data available.</p> :
                                data?.usageByType.map((type, i) => (
                                    <div key={i} className={styles.barGroup}>
                                        <div className={styles.barLabel}>{type.name}</div>
                                        <div className={styles.barTrack}>
                                            <div
                                                className={styles.barFill}
                                                style={{
                                                    width: `${type.percentage}%`,
                                                    backgroundColor: type.percentage > 70 ? 'var(--warning-color)' : 'var(--primary-color)'
                                                }}
                                            ></div>
                                        </div>
                                        <div className={styles.barValue}>{type.percentage}%</div>
                                    </div>
                                ))
                        }
                    </div>
                </div>

                <div className={`${styles.card} glass-panel`}>
                    <h2>Recent Activity Log</h2>
                    <div className={styles.list}>
                        {loading ? <p>Fetching logs...</p> :
                            data?.recentActivity.length === 0 ? <p>No recent logs.</p> :
                                data?.recentActivity.map((log, i) => (
                                    <div key={i} className={styles.logItem}>
                                        <div className={styles.logTime}>{log.time}</div>
                                        <div className={styles.logContent}>
                                            <strong>{log.user}</strong> {log.action} for <strong>{log.resource}</strong>.
                                        </div>
                                    </div>
                                ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './Dashboard.module.css';

interface DashboardData {
    stats: {
        resourceCount: number;
        activeBookings: number;
        pendingMaintenance: number;
        utilization: number;
    };
    recentActivity: Array<{
        time: string;
        user: string;
        resource: string;
        action: string;
    }>;
}

export default function DashboardPage() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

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

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1>Dashboard</h1>
                    <p className={styles.subtitle}>Welcome back, here's what's happening today.</p>
                </div>
                <Link href="/bookings" className="btn btn-primary">Create Booking</Link>
            </header>

            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <h3>Total Resources</h3>
                    <div className={styles.value}>{loading ? '...' : data?.stats.resourceCount}</div>
                    <div className={styles.trend}>Available in system</div>
                </div>
                <div className={styles.statCard}>
                    <h3>Active Bookings</h3>
                    <div className={styles.value}>{loading ? '...' : data?.stats.activeBookings}</div>
                    <div className={styles.trend}>Currently approved</div>
                </div>
                <div className={styles.statCard}>
                    <h3>Resource Utilization</h3>
                    <div className={`${styles.value} ${styles.warning}`}>{loading ? '...' : `${data?.stats.utilization}%`}</div>
                    <div className={styles.trend}>Current occupancy</div>
                </div>
                <div className={styles.statCard}>
                    <h3>Pending Maintenance</h3>
                    <div className={`${styles.value} ${styles.danger}`}>{loading ? '...' : data?.stats.pendingMaintenance}</div>
                    <div className={styles.trend}>Requires attention</div>
                </div>
            </div>

            <div className={styles.contentGrid}>
                <div className={`${styles.card} glass-panel`}>
                    <div className={styles.cardHeader}>
                        <h2>Action Required</h2>
                        <Link href="/bookings" className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '4px 12px' }}>View All</Link>
                    </div>
                    <div className={styles.list}>
                        {loading ? <p style={{ padding: 20 }}>Loading...</p> :
                            (!data?.stats.pendingMaintenance && !data?.stats.activeBookings) ?
                                <p style={{ padding: 20, fontStyle: 'italic' }}>No immediate actions required.</p> :
                                <div style={{ padding: 20 }}>
                                    <p>System is operational. Check <strong>Maintenance</strong> and <strong>Bookings</strong> tabs for details.</p>
                                </div>
                        }
                    </div>
                </div>

                <div className={`${styles.card} glass-panel`}>
                    <div className={styles.cardHeader}>
                        <h2>Recent Activity</h2>
                    </div>
                    <div className={styles.list}>
                        {loading ? <p style={{ padding: 20 }}>Loading...</p> :
                            data?.recentActivity.length === 0 ?
                                <p style={{ padding: 20, fontStyle: 'italic' }}>No recent activity found.</p> :
                                data?.recentActivity.map((activity, i) => (
                                    <div key={i} className={styles.listItem}>
                                        <div className={styles.itemContent}>
                                            <div className={styles.itemTitle}>
                                                <strong>{activity.user}</strong> {activity.action} for <strong>{activity.resource}</strong>
                                            </div>
                                            <div className={styles.itemMeta}>{activity.time} Today</div>
                                        </div>
                                    </div>
                                ))
                        }
                    </div>
                </div>
            </div>
        </div>
    );
}

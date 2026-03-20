"use client";

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import styles from './Sidebar.module.css';

export default function Sidebar() {
    const { user } = useAuth();
    const role = user?.role || 'guest';

    return (
        <aside className={styles.sidebar}>
            <div className={styles.header}>
                ResourceMgr
            </div>
            <nav className={styles.nav}>
                <Link href="/dashboard" className={`${styles.link} ${styles.active}`}>
                    Dashboard
                </Link>
                <Link href="/resources" className={styles.link}>
                    Resources
                </Link>
                {(role === 'admin' || role === 'user' || role === 'approver') && (
                    <Link href="/bookings" className={styles.link}>
                        Bookings
                    </Link>
                )}

                {(role === 'admin' || role === 'maintenance') && (
                    <Link href="/maintenance" className={styles.link}>
                        Maintenance
                    </Link>
                )}

                {(role === 'admin' || role === 'approver') && (
                    <Link href="/reports" className={styles.link}>
                        Reports
                    </Link>
                )}

                <Link href="/settings" className={styles.link}>
                    Settings
                </Link>
            </nav>
            <div className={styles.footer}>
                <div className={styles.userInfo}>
                    <div className={styles.userRole}>{role.toUpperCase()}</div>
                    <div className={styles.userName}>{user?.name}</div>
                </div>
                <Link href="/login" className={styles.link} style={{ color: 'var(--danger-color)' }}>
                    Logout
                </Link>
            </div>
        </aside>
    );
}

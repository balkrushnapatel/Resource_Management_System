"use client";

import { useAuth } from '@/context/AuthContext';
import styles from './Navbar.module.css';

export default function Navbar() {
    const { user } = useAuth();

    return (
        <nav className={styles.navbar}>
            <div className={styles.brand}>
                RMS
            </div>
            <div className={styles.userSection}>
                <span>{user?.name || 'Guest'}</span>
                <div className={styles.avatar}>
                    {user?.name
                        ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
                        : 'G'}
                </div>
            </div>
        </nav>
    );
}

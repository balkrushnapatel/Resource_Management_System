"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import styles from './Settings.module.css';

export default function SettingsPage() {
    const { user, updateUser } = useAuth();

    // Initialize profile with default empty strings
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        role: '',
        department: 'IT Support' // Default as it's not in DB yet
    });

    // Update profile state when user data is available
    useEffect(() => {
        if (user) {
            setProfile(prev => ({
                ...prev,
                name: user.name || '',
                email: user.email || '',
                role: user.role || 'guest'
            }));
        }
    }, [user]);

    const [password, setPassword] = useState({
        current: '',
        new: '',
        confirm: ''
    });

    const [loading, setLoading] = useState(false);

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('/api/users/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: user?.id,
                    name: profile.name,
                    email: profile.email
                })
            });

            if (res.ok) {
                const updatedUser = await res.json();
                updateUser(updatedUser);
                alert('Profile updated successfully');
            } else {
                alert('Failed to update profile');
            }
        } catch (error) {
            console.error(error);
            alert('Error updating profile');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password.new !== password.confirm) {
            alert('Passwords do not match');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch('/api/users/password', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: user?.id,
                    currentPassword: password.current,
                    newPassword: password.new
                })
            });

            const data = await res.json();

            if (res.ok) {
                alert('Password updated successfully');
                setPassword({ current: '', new: '', confirm: '' });
            } else {
                alert(data.error || 'Failed to update password');
            }
        } catch (error) {
            console.error(error);
            alert('Error updating password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1>Settings</h1>
                    <p className={styles.subtitle}>Manage your account and preferences.</p>
                </div>
            </header>

            <div className={styles.grid}>
                <div className={`${styles.card} glass-panel`}>
                    <h2>Profile Information</h2>
                    <form className={styles.form} onSubmit={handleProfileUpdate}>
                        <div className={styles.avatarSection}>
                            <div className={styles.avatar}>
                                {profile.name ? profile.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'JD'}
                            </div>
                            {/* <button type="button" className={styles.uploadBtn}>Change Photo</button> */}
                        </div>

                        <div className={styles.formGroup}>
                            <label>Full Name</label>
                            <input
                                type="text"
                                value={profile.name}
                                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                className={styles.input}
                                required
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Email Address</label>
                            <input
                                type="email"
                                value={profile.email}
                                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                className={styles.input}
                                required
                            />
                        </div>

                        <div className={styles.row}>
                            <div className={styles.formGroup}>
                                <label>Role</label>
                                <input
                                    type="text"
                                    value={profile.role.toUpperCase()}
                                    disabled
                                    className={`${styles.input} ${styles.disabled}`}
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Department (Local)</label>
                                <input
                                    type="text"
                                    value={profile.department}
                                    onChange={(e) => setProfile({ ...profile, department: e.target.value })}
                                    className={styles.input}
                                />
                            </div>
                        </div>

                        <button className="btn btn-primary" disabled={loading}>
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </form>
                </div>

                <div className={`${styles.card} glass-panel`}>
                    <h2>Security</h2>
                    <form className={styles.form} onSubmit={handlePasswordUpdate}>
                        <div className={styles.formGroup}>
                            <label>Current Password</label>
                            <input
                                type="password"
                                value={password.current}
                                onChange={(e) => setPassword({ ...password, current: e.target.value })}
                                className={styles.input}
                                required
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>New Password</label>
                            <input
                                type="password"
                                value={password.new}
                                onChange={(e) => setPassword({ ...password, new: e.target.value })}
                                className={styles.input}
                                required
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Confirm New Password</label>
                            <input
                                type="password"
                                value={password.confirm}
                                onChange={(e) => setPassword({ ...password, confirm: e.target.value })}
                                className={styles.input}
                                required
                            />
                        </div>

                        <button className="btn btn-secondary" disabled={loading}>
                            {loading ? 'Updating...' : 'Update Password'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import styles from './MaintenanceDetail.module.css';

interface MaintenanceDetail {
    id: number;
    resourceName: string;
    resourceType?: string;
    building?: string;
    description: string;
    date: string;
    status: string;
    priority: string;
    assignedTo?: string;
}

export default function MaintenanceDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const [task, setTask] = useState<MaintenanceDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const id = params?.id;
    const role = user?.role || 'guest';

    useEffect(() => {
        if (id) fetchTask();
    }, [id]);

    const fetchTask = async () => {
        try {
            const res = await fetch(`/api/maintenance/${id}`);
            if (res.ok) {
                const data = await res.json();
                setTask(data);
            } else {
                setError('Maintenance task not found.');
            }
        } catch (e) {
            console.error(e);
            setError('Connection error');
        } finally {
            setLoading(false);
        }
    };

    const markComplete = async () => {
        try {
            const res = await fetch(`/api/maintenance/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'COMPLETED' })
            });
            if (res.ok) {
                fetchTask();
            } else {
                alert('Failed to update status');
            }
        } catch (e) {
            console.error(e);
            alert('Error updating status');
        }
    };

    if (loading) return <div className={styles.container}>Loading details...</div>;
    if (error) return <div className={styles.container}>{error}</div>;
    if (!task) return <div className={styles.container}>Task not found.</div>;

    const getStatusClass = (status: string) => {
        const s = status.toLowerCase().replace(' ', '_');
        if (s === 'completed') return styles.completed;
        if (s === 'in_progress') return styles.in_progress;
        if (s === 'scheduled') return styles.scheduled;
        return styles.pending;
    };

    const getPriorityClass = (priority: string) => {
        const p = priority.toLowerCase();
        if (p === 'high') return styles.high;
        if (p === 'medium') return styles.medium;
        return styles.low;
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div className={styles.breadcrumbs}>
                    <Link href="/maintenance">Maintenance</Link> &gt; <span>Task #{task.id}</span>
                </div>
                <div className={styles.titleRow}>
                    <h1>{task.resourceName} - Maintenance</h1>
                    <div className={`${styles.statusBadge} ${getStatusClass(task.status)}`}>
                        {task.status}
                    </div>
                </div>
                <p className={styles.description}>{task.description}</p>
            </header>

            <div className={styles.mainGrid}>
                <div className={styles.infoCol}>
                    <div className={`${styles.card} glass-panel`}>
                        <h3>Maintenance Details</h3>
                        <div className={styles.detailRow}>
                            <span className={styles.label}>Resource</span>
                            <span className={styles.value}>{task.resourceName}</span>
                        </div>
                        {task.resourceType && (
                            <div className={styles.detailRow}>
                                <span className={styles.label}>Resource Type</span>
                                <span className={styles.value}>{task.resourceType}</span>
                            </div>
                        )}
                        {task.building && (
                            <div className={styles.detailRow}>
                                <span className={styles.label}>Building</span>
                                <span className={styles.value}>{task.building}</span>
                            </div>
                        )}
                        <div className={styles.detailRow}>
                            <span className={styles.label}>Priority</span>
                            <span className={`${styles.priorityBadge} ${getPriorityClass(task.priority)}`}>
                                {task.priority}
                            </span>
                        </div>
                        <div className={styles.detailRow}>
                            <span className={styles.label}>Scheduled Date</span>
                            <span className={styles.value}>{new Date(task.date).toLocaleDateString()}</span>
                        </div>
                        {task.assignedTo && (
                            <div className={styles.detailRow}>
                                <span className={styles.label}>Assigned To</span>
                                <span className={styles.value}>{task.assignedTo}</span>
                            </div>
                        )}
                    </div>

                    <div className={`${styles.card} glass-panel`}>
                        <h3>Actions</h3>
                        <div className={styles.actions}>
                            {task.status.toLowerCase() !== 'completed' && (role === 'admin' || role === 'maintenance') && (
                                <button
                                    className="btn btn-primary"
                                    style={{ width: '100%' }}
                                    onClick={markComplete}
                                >
                                    Mark Complete
                                </button>
                            )}
                            <button
                                className="btn btn-secondary"
                                style={{ width: '100%' }}
                                onClick={() => router.back()}
                            >
                                Back to List
                            </button>
                        </div>
                    </div>
                </div>

                <div className={styles.reportCol}>
                    <div className={`${styles.card} glass-panel`}>
                        <h3>Issue Report</h3>
                        <div style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                            <p><strong>System Log:</strong> Issue reported on {new Date(task.date).toLocaleString()}.</p>
                            <p style={{ marginTop: '12px' }}>
                                This maintenance task was initiated due to: <em>{task.description}</em>.
                                {task.status.toLowerCase() === 'completed'
                                    ? " The work has been verified and marked as resolved."
                                    : " Work is currently being tracked and will be updated upon completion."
                                }
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

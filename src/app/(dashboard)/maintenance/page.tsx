"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import MaintenanceCard from '@/components/maintenance/MaintenanceCard';
import Modal from '@/components/ui/Modal';
import ReportIssueForm from '@/components/maintenance/ReportIssueForm';
import styles from './Maintenance.module.css';

interface MaintenanceTask {
    id: number;
    resourceName: string;
    type: string;
    date: string;
    status: 'Scheduled' | 'In Progress' | 'Completed' | 'Pending';
    priority: 'Low' | 'Medium' | 'High';
    assignedTo?: string;
}

export default function MaintenancePage() {
    const { user } = useAuth();
    const role = user?.role || 'guest';
    const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    if (role !== 'admin' && role !== 'maintenance') {
        return (
            <div className={styles.container}>
                <header className={styles.header}>
                    <h1>Access Denied</h1>
                </header>
                <div className="glass-panel" style={{ padding: 40, textAlign: 'center' }}>
                    <p>You do not have permission to access the Maintenance dashboard.</p>
                </div>
            </div>
        );
    }

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await fetch('/api/maintenance');
            if (res.ok) {
                const data = await res.json();
                setTasks(data);
            } else {
                setError('Failed to load maintenance tasks');
            }
        } catch (err) {
            console.error(err);
            setError('Connection error');
        } finally {
            setLoading(false);
        }
    };

    const handleReportIssue = async (formData: any) => {
        try {
            const res = await fetch('/api/maintenance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                fetchTasks();
                setIsModalOpen(false);
            } else {
                alert('Failed to report issue');
            }
        } catch (e) {
            alert('Error reporting issue');
        }
    };

    const handleUpdate = () => {
        fetchTasks();
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1>Maintenance</h1>
                    <p className={styles.subtitle}>Track repairs and scheduled servicing.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>Report Issue</button>
            </header>

            <div className={styles.filters}>
                <div className={styles.stat}>
                    <span className={styles.statLabel}>Pending</span>
                    <span className={styles.statValue}>{tasks.filter(t => t.status === 'Pending' || t.status === 'Scheduled').length}</span>
                </div>
                <div className={styles.stat}>
                    <span className={styles.statLabel}>In Progress</span>
                    <span className={styles.statValue}>{tasks.filter(t => t.status === 'In Progress').length}</span>
                </div>
                <div className={styles.stat}>
                    <span className={styles.statLabel}>Completed</span>
                    <span className={styles.statValue}>{tasks.filter(t => t.status === 'Completed').length}</span>
                </div>
            </div>

            {loading && <div style={{ padding: 20 }}>Loading tasks...</div>}
            {error && <div style={{ padding: 20, color: 'red' }}>{error}</div>}

            <div className={styles.grid}>
                {tasks.map((task) => (
                    <MaintenanceCard key={task.id} task={task} onUpdate={handleUpdate} />
                ))}
            </div>

            {!loading && tasks.length === 0 && !error && (
                <div style={{ padding: 20, fontStyle: 'italic' }}>No maintenance tasks found.</div>
            )}

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Report Maintenance Issue"
            >
                <ReportIssueForm
                    onCancel={() => setIsModalOpen(false)}
                    onSubmit={handleReportIssue}
                />
            </Modal>
        </div>
    );
}

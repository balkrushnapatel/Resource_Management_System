import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import styles from './MaintenanceCard.module.css';

interface MaintenanceProps {
    id: number;
    resourceName: string;
    type: string;
    date: string;
    assignedTo?: string;
    status: 'Scheduled' | 'In Progress' | 'Completed' | 'Pending';
    priority: 'Low' | 'Medium' | 'High';
}

export default function MaintenanceCard({ task, onUpdate }: { task: MaintenanceProps, onUpdate?: () => void }) {
    const { user } = useAuth();
    const role = user?.role || 'guest';

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Completed': return 'var(--success-color)';
            case 'In Progress': return 'var(--primary-color)';
            case 'Scheduled': return 'var(--text-secondary)';
            case 'Pending': return 'var(--warning-color)';
            default: return 'var(--text-secondary)';
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'High': return 'var(--danger-color)';
            case 'Medium': return 'var(--warning-color)';
            case 'Low': return 'var(--success-color)';
            default: return 'var(--text-secondary)';
        }
    };

    const markComplete = async () => {
        try {
            const res = await fetch(`/api/maintenance/${task.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'COMPLETED' })
            });
            if (res.ok) {
                onUpdate?.();
            } else {
                alert('Failed to update status');
            }
        } catch (e) {
            console.error(e);
            alert('Error updating status');
        }
    };

    return (
        <div className={`${styles.card} glass-panel`}>
            <div className={styles.header}>
                <div className={styles.priority} style={{ backgroundColor: getPriorityColor(task.priority) }}>
                    {task.priority} Priority
                </div>
                <div className={styles.status} style={{ color: getStatusColor(task.status) }}>
                    {task.status}
                </div>
            </div>

            <h3 className={styles.title}>{task.type}</h3>
            <div className={styles.subtitle}>at {task.resourceName}</div>

            <div className={styles.meta}>
                <div className={styles.metaRow}>
                    <span>📅 Date:</span>
                    <span>{new Date(task.date).toLocaleDateString()}</span>
                </div>
                {task.assignedTo && (
                    <div className={styles.metaRow}>
                        <span>👤 Assigned to:</span>
                        <span>{task.assignedTo}</span>
                    </div>
                )}
            </div>

            <div className={styles.footer}>
                {task.status !== 'Completed' && (role === 'admin' || role === 'maintenance') && (
                    <button
                        className="btn btn-primary"
                        style={{ width: '100%', fontSize: '0.9rem' }}
                        onClick={markComplete}
                    >
                        Mark Complete
                    </button>
                )}
                {task.status === 'Completed' && (
                    <Link
                        href={`/maintenance/${task.id}`}
                        className="btn btn-secondary"
                        style={{ width: '100%', fontSize: '0.9rem', textAlign: 'center', display: 'block' }}
                    >
                        View Details
                    </Link>
                )}
            </div>
        </div>
    );
}

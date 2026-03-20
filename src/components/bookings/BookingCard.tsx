import { useAuth } from '@/context/AuthContext';
import styles from './BookingCard.module.css';

interface BookingProps {
    id: number;
    resourceName: string;
    user: string;
    date: string;
    startTime: string;
    endTime: string;
    status: 'Approved' | 'Pending' | 'Rejected' | 'Completed';
}

export default function BookingCard({ booking, onUpdate }: { booking: BookingProps; onUpdate?: () => void }) {
    const { user } = useAuth();
    const role = user?.role || 'guest';

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Approved': return 'var(--success-color)';
            case 'Pending': return 'var(--warning-color)';
            case 'Rejected': return 'var(--danger-color)';
            case 'Completed': return 'var(--text-secondary)';
            default: return 'var(--text-secondary)';
        }
    };

    const updateStatus = async (newStatus: string) => {
        try {
            const res = await fetch(`/api/bookings/${booking.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus.toUpperCase() })
            });
            if (res.ok) {
                onUpdate?.();
            } else {
                alert('Failed to update booking status');
            }
        } catch (e) {
            console.error(e);
            alert('Error updating booking');
        }
    };

    return (
        <div className={`${styles.card} glass-panel`}>
            <div className={styles.header}>
                <div className={styles.dateBadge}>
                    <span className={styles.day}>{new Date(booking.date).getDate()}</span>
                    <span className={styles.month}>{new Date(booking.date).toLocaleString('default', { month: 'short' })}</span>
                </div>
                <div className={styles.status} style={{ color: getStatusColor(booking.status), borderColor: getStatusColor(booking.status) }}>
                    {booking.status}
                </div>
            </div>

            <div className={styles.content}>
                <h3 className={styles.resourceName}>{booking.resourceName}</h3>
                <p className={styles.time}>{booking.startTime} - {booking.endTime}</p>
                <div className={styles.user}>
                    <div className={styles.avatar}>{booking.user.charAt(0)}</div>
                    <span>{booking.user}</span>
                </div>
            </div>

            <div className={styles.footer}>
                {booking.status === 'Pending' && (role === 'admin' || role === 'approver') && (
                    <div className={styles.actions}>
                        <button
                            className={`${styles.actionBtn} ${styles.approve}`}
                            onClick={() => updateStatus('APPROVED')}
                        >
                            Approve
                        </button>
                        <button
                            className={`${styles.actionBtn} ${styles.reject}`}
                            onClick={() => updateStatus('REJECTED')}
                        >
                            Reject
                        </button>
                    </div>
                )}
                {(booking.status === 'Approved' || booking.status === 'Completed' || booking.status === 'Rejected') && (
                    <button
                        className="btn btn-secondary"
                        style={{ width: '100%', fontSize: '0.9rem' }}
                        onClick={() => alert(`Showing details for booking: ${booking.id}\nResource: ${booking.resourceName}`)}
                    >
                        View Details
                    </button>
                )}
            </div>
        </div>
    );
}

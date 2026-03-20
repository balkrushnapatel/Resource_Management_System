import Link from 'next/link';
import styles from './ResourceCard.module.css';

interface ResourceProps {
    id: number;
    name: string;
    type: string;
    building: string;
    floor: number;
    status: string;
    capacity?: number;
}

export default function ResourceCard({ resource }: { resource: ResourceProps }) {
    const getStatusColor = (status: string) => {
        const s = status.toLowerCase();
        if (s === 'available') return 'var(--success-color)';
        if (s === 'occupied') return 'var(--danger-color)';
        if (s === 'maintenance') return 'var(--warning-color)';
        return 'var(--text-secondary)';
    };

    return (
        <div className={`${styles.card} glass-panel`}>
            <div className={styles.header}>
                <div className={styles.typeBadge}>{resource.type}</div>
                <div className={styles.status} style={{ color: getStatusColor(resource.status) }}>
                    <span className={styles.dot} style={{ backgroundColor: getStatusColor(resource.status) }}></span>
                    {resource.status}
                </div>
            </div>

            <h3 className={styles.title}>{resource.name}</h3>

            <div className={styles.details}>
                <div className={styles.detailRow}>
                    <span>Building:</span>
                    <span>{resource.building} (Floor {resource.floor})</span>
                </div>
                {resource.capacity && (
                    <div className={styles.detailRow}>
                        <span>Capacity:</span>
                        <span>{resource.capacity} People</span>
                    </div>
                )}
            </div>

            <div className={styles.footer}>
                <Link
                    href={`/resources/${resource.id}`}
                    className="btn btn-secondary"
                    style={{ width: '100%', fontSize: '0.9rem', textAlign: 'center', display: 'block' }}
                >
                    View Details
                </Link>
            </div>
        </div>
    );
}

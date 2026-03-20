"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Modal from '@/components/ui/Modal';
import ReportIssueForm from '@/components/maintenance/ReportIssueForm';
import { useParams } from 'next/navigation';
import ItemList from '@/components/resources/ItemList';
import NewBookingModal from '@/components/bookings/NewBookingModal';
import styles from './ResourceDetail.module.css';

interface ResourceDetail {
    id: number;
    name: string;
    type: string;
    building: string;
    floor: number;
    capacity: number;
    status: string;
    description?: string;
    facilities?: any[];
    cupboards?: any[];
}

export default function ResourceDetailPage() {
    const params = useParams();
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
    const [resource, setResource] = useState<ResourceDetail | null>(null);
    const [loading, setLoading] = useState(true);

    const id = params?.id;

    useEffect(() => {
        if (id) fetchResource();
    }, [id]);

    const fetchResource = async () => {
        try {
            const res = await fetch(`/api/resources/${id}`);
            if (res.ok) {
                const data = await res.json();
                setResource(data);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleBookingSubmit = async (data: any) => {
        try {
            await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...data, resourceId: id })
            });
            alert('Booking Request Sent!');
            setIsBookingModalOpen(false);
        } catch {
            alert('Failed to send booking request');
        }
    };

    const handleIssueSubmit = async (formData: any) => {
        try {
            const res = await fetch('/api/maintenance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                alert('Issue reported successfully. Resource status updated.');
                setIsIssueModalOpen(false);
                fetchResource(); // Refresh to show MAINTENANCE status
            } else {
                alert('Failed to report issue');
            }
        } catch (e) {
            alert('Error reporting issue');
        }
    };

    if (loading) return <div className={styles.container}>Loading details...</div>;
    if (!resource) return <div className={styles.container}>Resource not found.</div>;

    // Temporary fallback for lists until API returns them (or they are empty)
    const FACILITIES = resource.facilities || [];
    const CUPBOARDS = resource.cupboards || []; // Need to ensure API returns this

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div className={styles.breadcrumbs}>
                    <Link href="/resources">Resources</Link> &gt; <span>{resource.name}</span>
                </div>
                <div className={styles.titleRow}>
                    <h1>{resource.name}</h1>
                    <div className={`${styles.statusBadge} ${resource.status === 'AVAILABLE' ? styles.success : styles.warning}`}>
                        {resource.status}
                    </div>
                </div>
                <p className={styles.description}>{resource.description}</p>
            </header>

            <div className={styles.mainGrid}>
                <div className={styles.infoCol}>
                    <div className={`${styles.card} glass-panel`}>
                        <h3>Details</h3>
                        <div className={styles.detailRow}>
                            <span className={styles.label}>Type</span>
                            <span className={styles.value}>{resource.type}</span>
                        </div>
                        <div className={styles.detailRow}>
                            <span className={styles.label}>Building</span>
                            <span className={styles.value}>{resource.building}</span>
                        </div>
                        <div className={styles.detailRow}>
                            <span className={styles.label}>Floor</span>
                            <span className={styles.value}>{resource.floor}</span>
                        </div>
                        <div className={styles.detailRow}>
                            <span className={styles.label}>Capacity</span>
                            <span className={styles.value}>{resource.capacity} People</span>
                        </div>
                    </div>

                    <div className={`${styles.card} glass-panel`}>
                        <h3>Actions</h3>
                        <div className={styles.actions}>
                            <button
                                className="btn btn-primary"
                                style={{ width: '100%' }}
                                onClick={() => setIsBookingModalOpen(true)}
                            >
                                Book Resource
                            </button>
                            <button
                                className="btn btn-secondary"
                                style={{ width: '100%' }}
                                onClick={() => setIsIssueModalOpen(true)}
                            >
                                Report Issue
                            </button>
                        </div>
                    </div>
                </div>

                <div className={styles.listsCol}>
                    <ItemList title="Facilities" items={FACILITIES} type="facility" />
                    <ItemList title="Cupboards & Shelves" items={CUPBOARDS} type="cupboard" />
                </div>
            </div>

            <NewBookingModal
                isOpen={isBookingModalOpen}
                onClose={() => setIsBookingModalOpen(false)}
                resourceName={resource.name}
                onSubmit={handleBookingSubmit}
            />

            <Modal
                isOpen={isIssueModalOpen}
                onClose={() => setIsIssueModalOpen(false)}
                title={`Report Issue: ${resource.name}`}
            >
                <ReportIssueForm
                    onCancel={() => setIsIssueModalOpen(false)}
                    onSubmit={handleIssueSubmit}
                    initialResourceId={resource.id}
                />
            </Modal>
        </div>
    );
}

"use client";

import { useState, useEffect } from 'react';
import BookingCard from '@/components/bookings/BookingCard';
import Modal from '@/components/ui/Modal';
import NewBookingForm from '@/components/bookings/NewBookingForm';
import styles from './Bookings.module.css';

interface Booking {
    id: number;
    resourceName: string;
    user: string;
    date: string;
    startTime: string;
    endTime: string;
    status: 'Approved' | 'Pending' | 'Rejected' | 'Completed';
}

export default function BookingsPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filter, setFilter] = useState('All');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const res = await fetch('/api/bookings');
            if (res.ok) {
                const data = await res.json();
                setBookings(data);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleNewBooking = async (data: any) => {
        try {
            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                fetchBookings();
                setIsModalOpen(false);
            }
        } catch (e) {
            alert('Error creating booking');
        }
    };

    const filteredBookings = filter === 'All'
        ? bookings
        : bookings.filter(b => b.status === (filter === 'Upcoming' ? 'Approved' : filter));

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1>Bookings</h1>
                    <p className={styles.subtitle}>Track and manage resource reservations.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>New Booking</button>
            </header>

            <div className={styles.tabs}>
                <button
                    className={`${styles.tab} ${filter === 'All' ? styles.activeTab : ''}`}
                    onClick={() => setFilter('All')}
                >
                    All Bookings
                </button>
                <button
                    className={`${styles.tab} ${filter === 'Pending' ? styles.activeTab : ''}`}
                    onClick={() => setFilter('Pending')}
                >
                    Pending Approval
                </button>
                <button
                    className={`${styles.tab} ${filter === 'Upcoming' ? styles.activeTab : ''}`}
                    onClick={() => setFilter('Upcoming')}
                >
                    Upcoming
                </button>
                <button
                    className={`${styles.tab} ${filter === 'Completed' ? styles.activeTab : ''}`}
                    onClick={() => setFilter('Completed')}
                >
                    Past
                </button>
            </div>

            {loading && <div style={{ padding: 20 }}>Loading bookings...</div>}

            <div className={styles.grid}>
                {filteredBookings.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} onUpdate={fetchBookings} />
                ))}
            </div>

            {!loading && filteredBookings.length === 0 && (
                <div style={{ padding: 20, fontStyle: 'italic' }}>No bookings found.</div>
            )}

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Create New Booking"
            >
                <NewBookingForm
                    onCancel={() => setIsModalOpen(false)}
                    onSubmit={handleNewBooking}
                />
            </Modal>
        </div>
    );
}

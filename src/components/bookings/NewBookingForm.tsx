"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import styles from '@/components/resources/Form.module.css'; // Reusing styles

interface Resource {
    id: number;
    name: string;
}

interface NewBookingFormProps {
    onCancel: () => void;
    onSubmit: (data: any) => void;
}

export default function NewBookingForm({ onCancel, onSubmit }: NewBookingFormProps) {
    const { user } = useAuth();
    const [resources, setResources] = useState<Resource[]>([]);
    const [formData, setFormData] = useState({
        resourceId: '',
        date: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '10:00'
    });

    useEffect(() => {
        fetchResources();
    }, []);

    const fetchResources = async () => {
        try {
            const res = await fetch('/api/resources');
            if (res.ok) {
                const data = await res.json();
                setResources(data);
            }
        } catch (e) {
            console.error('Error fetching resources:', e);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({
            ...formData,
            userId: user?.id
        });
    };

    return (
        <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
                <label htmlFor="resourceId">Resource</label>
                <select
                    id="resourceId"
                    name="resourceId"
                    value={formData.resourceId}
                    onChange={handleChange}
                    required
                    className={styles.select}
                >
                    <option value="">Select Resource</option>
                    {resources.map(r => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                </select>
            </div>

            <div className={styles.row}>
                <div className={styles.formGroup}>
                    <label htmlFor="date">Date</label>
                    <input
                        type="date"
                        id="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        required
                        className={styles.input}
                    />
                </div>
            </div>

            <div className={styles.row}>
                <div className={styles.formGroup}>
                    <label htmlFor="startTime">Start Time</label>
                    <input
                        type="time"
                        id="startTime"
                        name="startTime"
                        value={formData.startTime}
                        onChange={handleChange}
                        required
                        className={styles.input}
                    />
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="endTime">End Time</label>
                    <input
                        type="time"
                        id="endTime"
                        name="endTime"
                        value={formData.endTime}
                        onChange={handleChange}
                        required
                        className={styles.input}
                    />
                </div>
            </div>

            <div className={styles.formGroup}>
                <label htmlFor="user">Booked By</label>
                <input
                    type="text"
                    id="user"
                    name="user"
                    value={user?.name || 'Guest'}
                    disabled
                    className={styles.input}
                    style={{ backgroundColor: '#f1f5f9' }}
                />
            </div>

            <div className={styles.actions}>
                <button type="button" className="btn btn-secondary" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                    Submit Request
                </button>
            </div>
        </form>
    );
}

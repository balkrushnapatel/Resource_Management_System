"use client";

import { useState, useEffect } from 'react';
import styles from '../resources/Form.module.css';

interface Resource {
    id: number;
    name: string;
}

interface ReportIssueFormProps {
    onCancel: () => void;
    onSubmit: (data: any) => void;
    initialResourceId?: string | number;
}

export default function ReportIssueForm({ onCancel, onSubmit, initialResourceId }: ReportIssueFormProps) {
    const [resources, setResources] = useState<Resource[]>([]);
    const [formData, setFormData] = useState({
        resourceId: initialResourceId?.toString() || '',
        description: '',
        priority: 'MEDIUM',
        date: new Date().toISOString().split('T')[0]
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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
                <label htmlFor="resourceId">Select Resource</label>
                <select
                    id="resourceId"
                    name="resourceId"
                    value={formData.resourceId}
                    onChange={handleChange}
                    required
                    className={styles.select}
                >
                    <option value="">Choose a resource...</option>
                    {resources.map(r => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                </select>
            </div>

            <div className={styles.formGroup}>
                <label htmlFor="description">Issue Description</label>
                <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe the maintenance issue..."
                    required
                    className={styles.input}
                    style={{ minHeight: '100px', paddingTop: '10px' }}
                />
            </div>

            <div className={styles.row}>
                <div className={styles.formGroup}>
                    <label htmlFor="priority">Priority</label>
                    <select
                        id="priority"
                        name="priority"
                        value={formData.priority}
                        onChange={handleChange}
                        className={styles.select}
                    >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                    </select>
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="date">Scheduled Date</label>
                    <input
                        type="date"
                        id="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        className={styles.input}
                    />
                </div>
            </div>

            <div className={styles.actions}>
                <button type="button" className="btn btn-secondary" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                    Report Issue
                </button>
            </div>
        </form>
    );
}

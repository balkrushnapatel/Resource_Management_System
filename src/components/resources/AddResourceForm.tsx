"use client";

import { useState } from 'react';
import styles from './Form.module.css';

interface AddResourceFormProps {
    onCancel: () => void;
    onSubmit: (data: any) => void;
}

export default function AddResourceForm({ onCancel, onSubmit }: AddResourceFormProps) {
    const [formData, setFormData] = useState({
        name: '',
        type: '',
        building: '',
        floor: '',
        capacity: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, this would validate and send data to API
        console.log('Submitting resource:', formData);
        onSubmit(formData);
    };

    return (
        <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
                <label htmlFor="name">Resource Name</label>
                <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Lecture Hall 101"
                    required
                    className={styles.input}
                />
            </div>

            <div className={styles.row}>
                <div className={styles.formGroup}>
                    <label htmlFor="type">Type</label>
                    <select
                        id="type"
                        name="type"
                        value={formData.type}
                        onChange={handleChange}
                        required
                        className={styles.select}
                    >
                        <option value="">Select Type</option>
                        <option value="Classroom">Classroom</option>
                        <option value="Lab">Lab</option>
                        <option value="Auditorium">Auditorium</option>
                        <option value="Meeting Room">Meeting Room</option>
                    </select>
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="capacity">Capacity</label>
                    <input
                        type="number"
                        id="capacity"
                        name="capacity"
                        value={formData.capacity}
                        onChange={handleChange}
                        placeholder="0"
                        min="1"
                        className={styles.input}
                    />
                </div>
            </div>

            <div className={styles.row}>
                <div className={styles.formGroup}>
                    <label htmlFor="building">Building</label>
                    <select
                        id="building"
                        name="building"
                        value={formData.building}
                        onChange={handleChange}
                        required
                        className={styles.select}
                    >
                        <option value="">Select Building</option>
                        <option value="Science Block">Science Block</option>
                        <option value="Admin Block">Admin Block</option>
                        <option value="Library">Library</option>
                        <option value="Tech Hub">Tech Hub</option>
                    </select>
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="floor">Floor</label>
                    <input
                        type="number"
                        id="floor"
                        name="floor"
                        value={formData.floor}
                        onChange={handleChange}
                        placeholder="0"
                        className={styles.input}
                    />
                </div>
            </div>

            <div className={styles.actions}>
                <button type="button" className="btn btn-secondary" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                    Create Resource
                </button>
            </div>
        </form>
    );
}

"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import ResourceCard from '@/components/resources/ResourceCard';
import Modal from '@/components/ui/Modal';
import AddResourceForm from '@/components/resources/AddResourceForm';
import styles from './Resources.module.css';

interface Resource {
    id: number;
    name: string;
    type: string;
    building: string;
    floor: number;
    capacity: number;
    status: string;
}

export default function ResourcesPage() {
    const { user } = useAuth();
    const role = user?.role || 'guest';
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [resources, setResources] = useState<Resource[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchResources();
    }, []);

    const fetchResources = async () => {
        try {
            const res = await fetch('/api/resources');
            if (res.ok) {
                const data = await res.json();
                setResources(data);
                setError('');
            } else {
                setError('Failed to fetch resources (DB might be disconnected)');
                // Keep empty or mock? The user asked to REMOVE static data.
                setResources([]);
            }
        } catch (err) {
            setError('Error connecting to server');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddResource = async (data: any) => {
        try {
            const res = await fetch('/api/resources', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                fetchResources(); // Refresh list
                setIsModalOpen(false);
            }
        } catch (e) {
            alert('Failed to create');
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1>Resources</h1>
                    <p className={styles.subtitle}>Manage classrooms, labs, and other facilities.</p>
                </div>
                {(role === 'admin' || role === 'maintenance') && (
                    <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>Add Resource</button>
                )}
            </header>

            <div className={styles.filters}>
                <div className={styles.searchBox}>
                    <input type="text" placeholder="Search resources..." className={styles.searchInput} />
                </div>
                <select className={styles.select}>
                    <option value="">All Types</option>
                    <option value="Classroom">Classroom</option>
                    <option value="Lab">Lab</option>
                </select>
                <select className={styles.select}>
                    <option value="">All Buildings</option>
                    <option value="Science Block">Science Block</option>
                    <option value="Admin Block">Admin Block</option>
                </select>
            </div>

            {loading && <div style={{ padding: 20 }}>Loading resources...</div>}
            {error && <div style={{ padding: 20, color: 'red' }}>{error}. <br />Please ensure Database is running and setup_database.sql is imported.</div>}

            <div className={styles.grid}>
                {resources.map((resource) => (
                    <ResourceCard key={resource.id} resource={resource} />
                ))}
            </div>

            {!loading && resources.length === 0 && !error && (
                <div style={{ padding: 20, fontStyle: 'italic' }}>No resources found in database.</div>
            )}

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Add New Resource"
            >
                <AddResourceForm
                    onCancel={() => setIsModalOpen(false)}
                    onSubmit={handleAddResource}
                />
            </Modal>
        </div>
    );
}

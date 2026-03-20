"use client";

import Modal from '@/components/ui/Modal';
import NewBookingForm from '@/components/bookings/NewBookingForm';

interface NewBookingModalProps {
    isOpen: boolean;
    onClose: () => void;
    resourceName?: string;
    onSubmit: (data: any) => void;
}

export default function NewBookingModal({ isOpen, onClose, resourceName, onSubmit }: NewBookingModalProps) {
    const handleSubmit = (data: any) => {
        // If resourceName is provided, we can override it or ensure it's set
        const bookingData = {
            ...data,
            resourceName: resourceName || data.resourceName
        };
        onSubmit(bookingData);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Book ${resourceName || 'Resource'}`}
        >
            <NewBookingForm
                onCancel={onClose}
                onSubmit={handleSubmit}
            />
        </Modal>
    );
}

'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { Vehicle } from '@/types';
import Link from 'next/link';

export default function NewReservationPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user } = useAuth();

    const vehicleId = searchParams.get('vehicleId');
    const [vehicle, setVehicle] = useState<Vehicle | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    // Dates
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [totalPrice, setTotalPrice] = useState<number | null>(null);

    useEffect(() => {
        if (!vehicleId) {
            setError('No vehicle selected');
            setLoading(false);
            return;
        }
        fetchVehicle(vehicleId);
    }, [vehicleId]);

    useEffect(() => {
        if (startDate && endDate && vehicle) {
            calculatePrice();
        }
    }, [startDate, endDate, vehicle]);

    const fetchVehicle = async (id: string) => {
        try {
            const response = await api.get<Vehicle>(`/vehicles/${id}`);
            setVehicle(response.data);
        } catch (err) {
            setError('Failed to load vehicle details');
        } finally {
            setLoading(false);
        }
    };

    const calculatePrice = () => {
        if (!vehicle || !startDate || !endDate) return;

        const start = new Date(startDate);
        const end = new Date(endDate);

        // Validate dates
        if (end < start) {
            setTotalPrice(null);
            return;
        }

        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1; // Inclusive days

        setTotalPrice(diffDays * vehicle.pricePerDay);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            if (!startDate || !endDate) {
                throw new Error('Please select both start and end dates');
            }

            await api.post('/reservations', {
                vehicleId,
                startDate: new Date(startDate).toISOString(),
                endDate: new Date(endDate).toISOString(),
            });

            router.push('/reservations');
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || 'Failed to create reservation');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (error || !vehicle) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-4">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Error</h2>
                <p className="text-red-600 mb-6">{error || 'Vehicle not found'}</p>
                <Link href="/vehicles" className="text-indigo-600 hover:text-indigo-800 font-semibold">
                    ← Back to Vehicles
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">Complete Your Booking</h1>

                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    <div className="md:flex">
                        {/* Vehicle Preview */}
                        <div className="md:w-1/3 bg-indigo-50 p-8 flex flex-col items-center justify-center text-center">
                            <svg className="w-32 h-32 text-indigo-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.75} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                            </svg>
                            <h3 className="text-xl font-bold text-gray-900">{vehicle.brand} {vehicle.model}</h3>
                            <p className="text-gray-600 mb-2">{vehicle.year} • {vehicle.color}</p>
                            <p className="text-2xl font-bold text-indigo-600">${vehicle.pricePerDay}<span className="text-sm font-normal text-gray-500">/day</span></p>
                        </div>

                        {/* Booking Form */}
                        <div className="md:w-2/3 p-8">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {error && (
                                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                                        <p className="text-sm text-red-700">{error}</p>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                        <input
                                            type="date"
                                            required
                                            min={new Date().toISOString().split('T')[0]}
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                                        <input
                                            type="date"
                                            required
                                            min={startDate || new Date().toISOString().split('T')[0]}
                                            value={endDate}
                                            onChange={(e) => setEndDate(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900"
                                        />
                                    </div>
                                </div>

                                {totalPrice !== null && (
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="font-medium text-gray-700">Total Price:</span>
                                            <span className="text-2xl font-bold text-indigo-600">${totalPrice.toFixed(2)}</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-semibold">
                                                Pay at Pickup (Cash)
                                            </span>
                                        </div>
                                    </div>
                                )}

                                <div className="pt-4">
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                                    >
                                        {submitting ? 'Processing...' : 'Confirm Reservation'}
                                    </button>
                                    <p className="text-xs text-center text-gray-500 mt-4">
                                        By clicking confirm, you agree to our terms.
                                        <br />
                                        <span className="font-bold text-indigo-600">Note: Payment is collected in CASH at the agency upon pickup.</span>
                                    </p>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

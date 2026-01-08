'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { Vehicle } from '@/types';
import Link from 'next/link';

export default function VehicleDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const [vehicle, setVehicle] = useState<Vehicle | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (params.id) {
            fetchVehicle(params.id as string);
        }
    }, [params.id]);

    const fetchVehicle = async (id: string) => {
        try {
            const response = await api.get<Vehicle>(`/vehicles/${id}`);
            setVehicle(response.data);
        } catch (err) {
            setError('Failed to load vehicle details');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600 text-lg">Loading vehicle details...</p>
                </div>
            </div>
        );
    }

    if (error || !vehicle) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="text-6xl mb-4">⚠️</div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Vehicle Not Found</h2>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <Link href="/vehicles" className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                        Back to Vehicles
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Back Button */}
                <Link
                    href="/vehicles"
                    className="inline-flex items-center text-indigo-600 hover:text-indigo-700 font-semibold mb-6"
                >
                    <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back to Vehicles
                </Link>

                <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-2">
                        {/* Vehicle Image Section */}
                        <div className="bg-gradient-to-br from-indigo-100 to-purple-100 p-12 flex items-center justify-center">
                            <div className="text-center">
                                <div className="text-9xl mb-6">🚗</div>
                                {vehicle.status === 'AVAILABLE' ? (
                                    <div className="inline-block bg-green-500 text-white px-6 py-2 rounded-full font-bold">
                                        ✓ Available Now
                                    </div>
                                ) : (
                                    <div className="inline-block bg-red-500 text-white px-6 py-2 rounded-full font-bold">
                                        ✗ {vehicle.status.replace('_', ' ')}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Vehicle Details Section */}
                        <div className="p-12">
                            <div className="mb-8">
                                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                                    {vehicle.brand} {vehicle.model}
                                </h1>
                                <p className="text-xl text-gray-600">{vehicle.year} • {vehicle.color}</p>
                            </div>

                            {/* Price */}
                            <div className="mb-8 p-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border-2 border-indigo-200">
                                <p className="text-sm text-gray-600 mb-1">Daily Rate</p>
                                <p className="text-5xl font-bold text-indigo-600">${vehicle.pricePerDay}</p>
                                <p className="text-sm text-gray-600 mt-1">per day</p>
                            </div>

                            {/* Specifications */}
                            <div className="mb-8">
                                <h3 className="text-lg font-bold text-gray-900 mb-4">Specifications</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                        <svg className="w-5 h-5 text-indigo-600 mr-3" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
                                        </svg>
                                        <div>
                                            <p className="text-xs text-gray-600">Seats</p>
                                            <p className="font-semibold text-gray-900">{vehicle.seats}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                        <svg className="w-5 h-5 text-indigo-600 mr-3" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6z" />
                                        </svg>
                                        <div>
                                            <p className="text-xs text-gray-600">Transmission</p>
                                            <p className="font-semibold text-gray-900">{vehicle.transmission}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                        <svg className="w-5 h-5 text-indigo-600 mr-3" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                                        </svg>
                                        <div>
                                            <p className="text-xs text-gray-600">Fuel Type</p>
                                            <p className="font-semibold text-gray-900">{vehicle.fuelType}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                        <svg className="w-5 h-5 text-indigo-600 mr-3" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4z" />
                                        </svg>
                                        <div>
                                            <p className="text-xs text-gray-600">Year</p>
                                            <p className="font-semibold text-gray-900">{vehicle.year}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            {vehicle.description && (
                                <div className="mb-8">
                                    <h3 className="text-lg font-bold text-gray-900 mb-3">Description</h3>
                                    <p className="text-gray-600 leading-relaxed">{vehicle.description}</p>
                                </div>
                            )}

                            {/* Features */}
                            {vehicle.features && Array.isArray(vehicle.features) && vehicle.features.length > 0 && (
                                <div className="mb-8">
                                    <h3 className="text-lg font-bold text-gray-900 mb-3">Features</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {vehicle.features.map((feature, index) => (
                                            <span
                                                key={index}
                                                className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium"
                                            >
                                                ✓ {feature}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Book Button */}
                            {user && vehicle.status === 'AVAILABLE' && (
                                <button
                                    onClick={() => router.push(`/reservations/new?vehicleId=${vehicle.id}`)}
                                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1"
                                >
                                    Book This Vehicle
                                </button>
                            )}

                            {!user && (
                                <Link
                                    href="/login"
                                    className="block w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-xl shadow-lg text-center"
                                >
                                    Login to Book
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

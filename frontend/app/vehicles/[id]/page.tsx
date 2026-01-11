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
                    <div className="inline-flex items-center justify-center w-24 h-24 bg-red-100 rounded-full mb-4">
                        <svg className="w-12 h-12 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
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
                        <div className="bg-gradient-to-br from-indigo-100 to-purple-100 p-12 flex items-center justify-center relative overflow-hidden">
                            {vehicle.images && vehicle.images.length > 0 && vehicle.images[0].url ? (
                                <div className="w-full h-full flex items-center justify-center">
                                    <img 
                                        src={vehicle.images[0].url} 
                                        alt={vehicle.images[0].altText || `${vehicle.brand} ${vehicle.model}`}
                                        className="max-w-full max-h-96 object-contain rounded-lg shadow-2xl"
                                        onError={(e) => {
                                            // Fallback to SVG icon if image fails to load
                                            e.currentTarget.style.display = 'none';
                                            const fallback = e.currentTarget.nextElementSibling;
                                            if (fallback) fallback.classList.remove('hidden');
                                        }}
                                    />
                                    <div className="hidden text-center">
                                        <svg className="w-48 h-48 text-indigo-600 mx-auto mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                        </svg>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center">
                                    <svg className="w-48 h-48 text-indigo-600 mx-auto mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                    </svg>
                                </div>
                            )}
                            <div className="absolute bottom-4 right-4">
                                {vehicle.status === 'AVAILABLE' ? (
                                    <div className="inline-flex items-center bg-green-500 text-white px-6 py-2 rounded-full font-bold">
                                        <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        Available Now
                                    </div>
                                ) : (
                                    <div className="inline-flex items-center bg-red-500 text-white px-6 py-2 rounded-full font-bold">
                                        <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                        </svg>
                                        {vehicle.status.replace('_', ' ')}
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
                                                className="inline-flex items-center px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium"
                                            >
                                                <svg className="w-4 h-4 mr-1.5" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                </svg>
                                                {feature}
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

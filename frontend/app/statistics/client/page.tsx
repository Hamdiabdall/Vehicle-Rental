'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function ClientStatsPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<any>(null);

    const isClient = user?.role === 'CLIENT';

    useEffect(() => {
        if (!isClient) {
            router.push('/dashboard');
            return;
        }
        fetchStats();
    }, [isClient]);

    const fetchStats = async () => {
        setLoading(true);
        try {
            const response = await api.get('/statistics/my-stats');
            setStats(response.data);
        } catch (error) {
            console.error('Failed to fetch statistics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">My Statistics</h1>
                    <Link
                        href="/reservations"
                        className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center"
                    >
                        ← Back to Reservations
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Reservations Stats */}
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <div className="flex items-center mb-4">
                            <div className="text-3xl mr-3">📋</div>
                            <h2 className="text-xl font-bold text-gray-900">Reservations</h2>
                        </div>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <span className="text-gray-600">Total Bookings</span>
                                <span className="text-xl font-bold text-indigo-600">{stats?.reservations?.total || 0}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                                <span className="text-green-700">Completed</span>
                                <span className="text-xl font-bold text-green-700">{stats?.reservations?.completed || 0}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                                <span className="text-red-700">Cancelled</span>
                                <span className="text-xl font-bold text-red-700">{stats?.reservations?.cancelled || 0}</span>
                            </div>
                        </div>
                    </div>

                    {/* Financial Stats */}
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <div className="flex items-center mb-4">
                            <div className="text-3xl mr-3">💰</div>
                            <h2 className="text-xl font-bold text-gray-900">Spending</h2>
                        </div>
                        <div className="flex flex-col items-center justify-center h-48 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl text-white">
                            <p className="text-indigo-100 text-lg mb-2">Total Amount Spent</p>
                            <p className="text-4xl font-bold">${(stats?.financial?.totalSpent || 0).toFixed(2)}</p>
                        </div>
                    </div>

                    {/* Favorite Vehicle */}
                    <div className="bg-white rounded-2xl shadow-lg p-6 md:col-span-2">
                        <div className="flex items-center mb-4">
                            <div className="text-3xl mr-3">❤️</div>
                            <h2 className="text-xl font-bold text-gray-900">Favorite Vehicle</h2>
                        </div>
                        <div className="flex items-center justify-between p-6 bg-pink-50 rounded-xl border border-pink-100">
                            <div>
                                <p className="text-gray-600 mb-1">You rent this vehicle most often:</p>
                                <p className="text-2xl font-bold text-pink-600">{stats?.favoriteVehicle || 'No favorites yet'}</p>
                            </div>
                            <div className="text-6xl opacity-20">🚗</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

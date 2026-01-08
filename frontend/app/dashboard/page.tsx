'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

export default function DashboardPage() {
    const { user, loading, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Welcome Card */}
                <div className="bg-white rounded-xl shadow-md p-8 mb-8">
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">
                        Welcome back, {user.firstName}!
                    </h2>
                    <p className="text-gray-600">
                        You are logged in as <span className="font-semibold text-blue-600">{user.role}</span>
                    </p>
                </div>

                {/* Quick Links */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Link
                        href="/vehicles"
                        className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition group"
                    >
                        <div className="text-4xl mb-4">🚗</div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition">
                            Browse Vehicles
                        </h3>
                        <p className="text-gray-600 text-sm">
                            Explore our fleet of available vehicles
                        </p>
                    </Link>

                    <Link
                        href="/reservations"
                        className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition group"
                    >
                        <div className="text-4xl mb-4">📋</div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition">
                            My Reservations
                        </h3>
                        <p className="text-gray-600 text-sm">
                            View and manage your bookings
                        </p>
                    </Link>

                    {/* Dynamic Third Card */}
                    {user.role === 'ADMIN' ? (
                        <Link
                            href="/admin/statistics"
                            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition group"
                        >
                            <div className="text-4xl mb-4">📊</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition">
                                Statistics
                            </h3>
                            <p className="text-gray-600 text-sm">
                                View comprehensive dashboard analytics
                            </p>
                        </Link>
                    ) : user.role === 'EMPLOYEE' ? (
                        <Link
                            href="/statistics/employee"
                            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition group"
                        >
                            <div className="text-4xl mb-4">📈</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition">
                                Statistics
                            </h3>
                            <p className="text-gray-600 text-sm">
                                View daily rental statistics
                            </p>
                        </Link>
                    ) : (
                        <Link
                            href="/statistics/client"
                            className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition group"
                        >
                            <div className="text-4xl mb-4">📊</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition">
                                My Statistics
                            </h3>
                            <p className="text-gray-600 text-sm">
                                View your spending and booking analytics
                            </p>
                        </Link>
                    )}
                </div>

                {/* User Info Card */}
                <div className="mt-8 bg-white rounded-xl shadow-md p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Profile</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-gray-600">Email</p>
                            <p className="font-medium text-gray-900">{user.email}</p>
                        </div>
                        <div>
                            <p className="text-gray-600">Phone</p>
                            <p className="font-medium text-gray-900">{user.phone || 'Not provided'}</p>
                        </div>
                        <div>
                            <p className="text-gray-600">Status</p>
                            <p className="font-medium text-gray-900">
                                {user.emailVerified ? (
                                    <span className="text-green-600">✓ Verified</span>
                                ) : (
                                    <span className="text-yellow-600">⚠ Not Verified</span>
                                )}
                            </p>
                        </div>
                        <div>
                            <p className="text-gray-600">Account Status</p>
                            <p className="font-medium text-gray-900">
                                {user.isActive ? (
                                    <span className="text-green-600">Active</span>
                                ) : (
                                    <span className="text-red-600">Inactive</span>
                                )}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

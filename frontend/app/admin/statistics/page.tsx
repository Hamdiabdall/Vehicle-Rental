'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function AdminStatsPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [overview, setOverview] = useState<any>(null);
    const [dailyRentals, setDailyRentals] = useState<any[]>([]);
    const [revenue, setRevenue] = useState<any[]>([]);
    const [popularVehicles, setPopularVehicles] = useState<any[]>([]);
    const [utilization, setUtilization] = useState<any[]>([]);

    const [startDate, setStartDate] = useState(() => {
        const date = new Date();
        date.setDate(date.getDate() - 30);
        return date.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);

    const isAdmin = user?.role === 'ADMIN';

    useEffect(() => {
        if (!isAdmin) {
            router.push('/dashboard');
            return;
        }
        fetchAllStats();
    }, [isAdmin]);

    const fetchAllStats = async () => {
        setLoading(true);
        try {
            const [overviewRes, dailyRes, revenueRes, popularRes, utilizationRes] = await Promise.all([
                api.get('/statistics/overview', { params: { startDate, endDate } }),
                api.get('/statistics/daily-rentals', { params: { startDate, endDate } }),
                api.get('/statistics/revenue', { params: { startDate, endDate } }),
                api.get('/statistics/popular-vehicles'),
                api.get('/statistics/vehicle-utilization'),
            ]);

            setOverview(overviewRes.data);
            setDailyRentals(dailyRes.data);
            setRevenue(revenueRes.data);
            setPopularVehicles(popularRes.data);
            setUtilization(utilizationRes.data);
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

    const totalRevenue = overview?.payments?.revenue || 0;

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                    <svg className="w-8 h-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    Admin Dashboard
                </h1>

                {/* Date Filters */}
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Filter Date Range</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900"
                            />
                        </div>
                        <div className="flex items-end">
                            <button
                                onClick={fetchAllStats}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition"
                            >
                                Apply Filter
                            </button>
                        </div>
                    </div>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <div className="flex items-center">
                            <div className="text-3xl mr-3">💰</div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">Total Revenue</p>
                                <p className="text-2xl font-bold text-green-600">${totalRevenue.toFixed(2)}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <div className="flex items-center">
                            <div className="text-3xl mr-3">📅</div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">Total Rentals</p>
                                <p className="text-2xl font-bold text-indigo-600">{overview?.reservations?.total || 0}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <div className="flex items-center">
                            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mr-3">
                                <svg className="w-7 h-7 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">Total Vehicles</p>
                                <p className="text-2xl font-bold text-blue-600">{overview?.vehicles?.total || 0}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <div className="flex items-center">
                            <div className="text-3xl mr-3">👥</div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">Total Clients</p>
                                <p className="text-2xl font-bold text-purple-600">{overview?.users?.clients || 0}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Charts Row 1 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    {/* Revenue Chart */}
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-6">Revenue Over Time</h2>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={revenue}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fill: '#374151', fontSize: 12 }}
                                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                />
                                <YAxis tick={{ fill: '#374151', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb' }}
                                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                                    formatter={(value: any) => ['$' + value.toFixed(2), 'Revenue']}
                                />
                                <Legend />
                                <Line
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#10B981"
                                    strokeWidth={2}
                                    name="Revenue"
                                    dot={{ fill: '#10B981', r: 3 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Daily Rentals Chart */}
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-6">Daily Rentals</h2>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={dailyRentals}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fill: '#374151', fontSize: 12 }}
                                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                />
                                <YAxis tick={{ fill: '#374151', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb' }}
                                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                                />
                                <Legend />
                                <Bar dataKey="count" fill="#4F46E5" name="Rentals" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Charts Row 2 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Popular Vehicles */}
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-6">Top 10 Most Rented Vehicles</h2>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={popularVehicles.slice(0, 10)} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" tick={{ fill: '#374151', fontSize: 12 }} />
                                <YAxis
                                    dataKey="name"
                                    type="category"
                                    tick={{ fill: '#374151', fontSize: 11 }}
                                    width={120}
                                />
                                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb' }} />
                                <Bar dataKey="rentals" fill="#8B5CF6" name="Rentals" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Vehicle Utilization */}
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-6">Vehicle Utilization</h2>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={utilization}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ status, count }) => `${status}: ${count}`}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="count"
                                >
                                    {utilization.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { Reservation, PaginatedResponse } from '@/types';
import Link from 'next/link';

export default function ReservationsPage() {
    const { user } = useAuth();
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    // Modal states
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [showCompleteModal, setShowCompleteModal] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);

    // Contract form data
    const [contractData, setContractData] = useState({
        startMileage: 0,
        startVehicleState: 'Good',
        depositAmount: 0,
    });

    // Complete form data
    const [completeData, setCompleteData] = useState({
        returnMileage: 0,
        returnVehicleState: 'Good',
        refundAmount: 0,
    });

    const isAdminOrEmployee = user?.role === 'ADMIN' || user?.role === 'EMPLOYEE';

    useEffect(() => {
        if (user) {
            fetchReservations();
        }
    }, [page, user]);

    const fetchReservations = async () => {
        setLoading(true);
        try {
            const response = await api.get<PaginatedResponse<Reservation>>('/reservations', {
                params: { page, limit: 10 }
            });
            setReservations(response.data.data);
            setTotalPages(response.data.meta.totalPages);
        } catch (error) {
            console.error('Failed to fetch reservations:', error);
        } finally {
            setLoading(false);
        }
    };

    const openConfirmModal = (reservation: Reservation) => {
        setSelectedReservation(reservation);
        // Calculate default deposit (20% of total)
        setContractData({
            startMileage: reservation.vehicle?.mileage || 0,
            startVehicleState: 'Good',
            depositAmount: reservation.totalPrice * 0.2,
        });
        setShowConfirmModal(true);
    };

    const openCompleteModal = (reservation: Reservation) => {
        setSelectedReservation(reservation);
        setCompleteData({
            returnMileage: reservation.vehicle?.mileage || 0,
            returnVehicleState: 'Good',
            refundAmount: 0,
        });
        setShowCompleteModal(true);
    };

    const handleConfirmSubmit = async () => {
        if (!selectedReservation) return;

        setActionLoading(selectedReservation.id);
        try {
            await api.post(`/reservations/${selectedReservation.id}/confirm`, contractData);
            setShowConfirmModal(false);
            await fetchReservations();
        } catch (error) {
            console.error('Failed to confirm reservation:', error);
            alert('Failed to confirm reservation');
        } finally {
            setActionLoading(null);
        }
    };

    const handleCompleteSubmit = async () => {
        if (!selectedReservation) return;

        setActionLoading(selectedReservation.id);
        try {
            await api.post(`/reservations/${selectedReservation.id}/complete`, completeData);
            setShowCompleteModal(false);
            await fetchReservations();
        } catch (error) {
            console.error('Failed to complete reservation:', error);
            alert('Failed to complete reservation');
        } finally {
            setActionLoading(null);
        }
    };

    const handleCancel = async (id: string) => {
        if (!confirm('Are you sure you want to CANCEL/REJECT this reservation?')) return;

        setActionLoading(id);
        try {
            await api.post(`/reservations/${id}/cancel`);
            await fetchReservations();
        } catch (error) {
            console.error('Failed to cancel reservation:', error);
            alert('Failed to cancel reservation');
        } finally {
            setActionLoading(null);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING': return 'bg-yellow-100 text-yellow-800';
            case 'CONFIRMED': return 'bg-green-100 text-green-800';
            case 'CANCELLED': return 'bg-red-100 text-red-800';
            case 'COMPLETED': return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (loading && reservations.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">
                        {isAdminOrEmployee ? 'Manage Reservations' : 'My Reservations'}
                    </h1>
                    {!isAdminOrEmployee && (
                        <Link
                            href="/vehicles"
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition"
                        >
                            Book New Vehicle
                        </Link>
                    )}
                </div>

                {reservations.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                        <div className="inline-flex items-center justify-center w-24 h-24 bg-gray-100 rounded-full mb-4">
                            <svg className="w-12 h-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No reservations found</h3>
                        {!isAdminOrEmployee && (
                            <Link
                                href="/vehicles"
                                className="inline-block mt-4 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition"
                            >
                                Browse Vehicles
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                                        {isAdminOrEmployee && (
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                        )}
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {reservations.map((reservation) => (
                                        <tr key={reservation.id} className="hover:bg-gray-50 transition">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {reservation.vehicle?.brand} {reservation.vehicle?.model}
                                                </div>
                                                <div className="text-sm text-gray-500">{reservation.vehicle?.licensePlate}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {new Date(reservation.startDate).toLocaleDateString()} - {new Date(reservation.endDate).toLocaleDateString()}
                                            </td>
                                            {isAdminOrEmployee && reservation.user && (
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {reservation.user.firstName} {reservation.user.lastName}
                                                </td>
                                            )}
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-indigo-600">
                                                ${reservation.totalPrice.toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(reservation.status)}`}>
                                                    {reservation.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                {isAdminOrEmployee && reservation.status === 'PENDING' && (
                                                    <>
                                                        <button
                                                            onClick={() => openConfirmModal(reservation)}
                                                            disabled={actionLoading === reservation.id}
                                                            className="text-green-600 hover:text-green-900 font-bold disabled:opacity-50"
                                                        >
                                                            {actionLoading === reservation.id ? 'Processing...' : 'Confirm'}
                                                        </button>
                                                        <button
                                                            onClick={() => handleCancel(reservation.id)}
                                                            disabled={actionLoading === reservation.id}
                                                            className="text-red-600 hover:text-red-900 font-bold disabled:opacity-50"
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                )}
                                                {isAdminOrEmployee && reservation.status === 'CONFIRMED' && (
                                                    <button
                                                        onClick={() => openCompleteModal(reservation)}
                                                        disabled={actionLoading === reservation.id}
                                                        className="text-blue-600 hover:text-blue-900 font-bold disabled:opacity-50"
                                                    >
                                                        {actionLoading === reservation.id ? 'Processing...' : 'Pay & Complete'}
                                                    </button>
                                                )}
                                                {!isAdminOrEmployee && reservation.status === 'PENDING' && (
                                                    <button
                                                        onClick={() => handleCancel(reservation.id)}
                                                        disabled={actionLoading === reservation.id}
                                                        className="text-red-600 hover:text-red-900 font-bold disabled:opacity-50"
                                                    >
                                                        Cancel
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Previous
                                </button>
                                <span className="text-sm text-gray-700">
                                    Page {page} of {totalPages}
                                </span>
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Confirm Modal */}
            {showConfirmModal && selectedReservation && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">Confirm Reservation</h2>
                        <p className="text-sm text-gray-600 mb-4">Fill in the contract details for vehicle pickup</p>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Start Mileage (km)</label>
                                <input
                                    type="number"
                                    value={contractData.startMileage}
                                    onChange={(e) => setContractData({ ...contractData, startMileage: Number(e.target.value) })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Start Vehicle State</label>
                                <select
                                    value={contractData.startVehicleState}
                                    onChange={(e) => setContractData({ ...contractData, startVehicleState: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900"
                                >
                                    <option value="Excellent">Excellent</option>
                                    <option value="Good">Good</option>
                                    <option value="Fair">Fair</option>
                                    <option value="Poor">Poor</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Deposit Amount ($)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={contractData.depositAmount}
                                    onChange={(e) => setContractData({ ...contractData, depositAmount: Number(e.target.value) })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900"
                                />
                                <p className="text-xs text-gray-500 mt-1">Default: 20% of total (${(selectedReservation.totalPrice * 0.2).toFixed(2)})</p>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setShowConfirmModal(false)}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmSubmit}
                                disabled={!!actionLoading}
                                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                            >
                                Confirm & Create Contract
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Complete Modal */}
            {showCompleteModal && selectedReservation && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">Complete Rental</h2>
                        <p className="text-sm text-gray-600 mb-4">Record vehicle return details</p>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Return Mileage (km)</label>
                                <input
                                    type="number"
                                    value={completeData.returnMileage}
                                    onChange={(e) => setCompleteData({ ...completeData, returnMileage: Number(e.target.value) })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Return Vehicle State</label>
                                <select
                                    value={completeData.returnVehicleState}
                                    onChange={(e) => setCompleteData({ ...completeData, returnVehicleState: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900"
                                >
                                    <option value="Excellent">Excellent</option>
                                    <option value="Good">Good</option>
                                    <option value="Fair">Fair</option>
                                    <option value="Poor">Poor</option>
                                    <option value="Damaged">Damaged</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Refund Amount (from Deposit)</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <span className="text-gray-500 sm:text-sm">$</span>
                                    </div>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={completeData.refundAmount}
                                        onChange={(e) => setCompleteData({ ...completeData, refundAmount: Number(e.target.value) })}
                                        className="w-full pl-7 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-gray-900"
                                        placeholder="0.00"
                                    />
                                </div>
                                <p className="text-xs text-gray-500 mt-1">Amount to return to client</p>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setShowCompleteModal(false)}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCompleteSubmit}
                                disabled={!!actionLoading}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                            >
                                Complete & Finalize
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

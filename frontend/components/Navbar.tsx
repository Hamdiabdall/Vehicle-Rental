'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    // Don't show navbar on login/register pages
    if (['/login', '/register'].includes(pathname)) return null;

    const isActive = (path: string) => pathname === path;

    return (
        <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link href="/dashboard" className="flex-shrink-0 flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                </svg>
                            </div>
                            <span className="font-bold text-xl bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                                DriveNow
                            </span>
                        </Link>

                        {user && (
                            <div className="hidden md:ml-8 md:flex md:space-x-4">
                                <Link
                                    href="/dashboard"
                                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/dashboard')
                                        ? 'bg-indigo-50 text-indigo-700'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                        }`}
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href="/vehicles"
                                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/vehicles') || pathname.startsWith('/vehicles/')
                                        ? 'bg-indigo-50 text-indigo-700'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                        }`}
                                >
                                    Vehicles
                                </Link>
                                <Link
                                    href="/reservations"
                                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/reservations')
                                        ? 'bg-indigo-50 text-indigo-700'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                        }`}
                                >
                                    {user.role === 'ADMIN' || user.role === 'EMPLOYEE' ? 'Reservations' : 'My Reservations'}
                                </Link>
                                {(user.role === 'ADMIN' || user.role === 'EMPLOYEE') && (
                                    <>
                                        <Link
                                            href="/users"
                                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/users')
                                                ? 'bg-indigo-50 text-indigo-700'
                                                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                                }`}
                                        >
                                            Users
                                        </Link>
                                        <Link
                                            href="/admin/vehicles"
                                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/admin/vehicles') || pathname.startsWith('/admin/vehicles/')
                                                ? 'bg-indigo-50 text-indigo-700'
                                                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                                }`}
                                        >
                                            Manage Vehicles
                                        </Link>
                                        <Link
                                            href="/admin/maintenance"
                                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/admin/maintenance')
                                                ? 'bg-indigo-50 text-indigo-700'
                                                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                                }`}
                                        >
                                            Maintenance
                                        </Link>
                                        <Link
                                            href="/admin/insurance"
                                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/admin/insurance')
                                                ? 'bg-indigo-50 text-indigo-700'
                                                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                                }`}
                                        >
                                            Insurance
                                        </Link>
                                        <Link
                                            href="/admin/contracts"
                                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/admin/contracts')
                                                ? 'bg-indigo-50 text-indigo-700'
                                                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                                }`}
                                        >
                                            Contracts
                                        </Link>
                                        <Link
                                            href="/admin/invoices"
                                            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/admin/invoices')
                                                ? 'bg-indigo-50 text-indigo-700'
                                                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                                }`}
                                        >
                                            Invoices
                                        </Link>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center">
                        {user ? (
                            <div className="hidden md:flex items-center gap-4">
                                <div className="flex flex-col items-end">
                                    <span className="text-sm font-medium text-gray-900">{user.firstName} {user.lastName}</span>
                                    <span className="text-xs text-gray-500 capitalize">{user.role}</span>
                                </div>
                                <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold shadow-md">
                                    {user.firstName[0]}
                                </div>
                                <button
                                    onClick={logout}
                                    className="ml-4 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium border border-transparent hover:border-red-100"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div className="hidden md:flex items-center gap-4">
                                <Link href="/login" className="text-gray-600 hover:text-gray-900 font-medium">Login</Link>
                                <Link href="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition shadow-sm font-medium">
                                    Register
                                </Link>
                            </div>
                        )}

                        {/* Mobile menu button */}
                        <div className="md:hidden flex items-center">
                            <button
                                onClick={() => setIsOpen(!isOpen)}
                                className="text-gray-600 hover:text-gray-900 p-2"
                            >
                                <span className="sr-only">Open menu</span>
                                {/* Burger icon */}
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    {isOpen ? (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    ) : (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                    )}
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="md:hidden bg-white border-b border-gray-100">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        {user && (
                            <>
                                <Link
                                    href="/dashboard"
                                    className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                                    onClick={() => setIsOpen(false)}
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    href="/vehicles"
                                    className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                                    onClick={() => setIsOpen(false)}
                                >
                                    Vehicles
                                </Link>
                                <Link
                                    href="/reservations"
                                    className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                                    onClick={() => setIsOpen(false)}
                                >
                                    Reservations
                                </Link>
                                {(user.role === 'ADMIN' || user.role === 'EMPLOYEE') && (
                                    <>
                                        <Link
                                            href="/users"
                                            className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            Users
                                        </Link>
                                        <Link
                                            href="/admin/vehicles"
                                            className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            Manage Vehicles
                                        </Link>
                                        <Link
                                            href="/admin/maintenance"
                                            className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            Maintenance
                                        </Link>
                                        <Link
                                            href="/admin/insurance"
                                            className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            Insurance
                                        </Link>
                                        <Link
                                            href="/admin/contracts"
                                            className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            Contracts
                                        </Link>
                                        <Link
                                            href="/admin/invoices"
                                            className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            Invoices
                                        </Link>
                                    </>
                                )}
                                <div className="pt-4 pb-3 border-t border-gray-100">
                                    <div className="flex items-center px-3 mb-3">
                                        <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold mr-3">
                                            {user.firstName[0]}
                                        </div>
                                        <div>
                                            <div className="text-base font-medium text-gray-800">{user.firstName} {user.lastName}</div>
                                            <div className="text-sm font-medium text-gray-500">{user.email}</div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => { logout(); setIsOpen(false); }}
                                        className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50"
                                    >
                                        Logout
                                    </button>
                                </div>
                            </>
                        )}
                        {!user && (
                            <>
                                <Link href="/login" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">Login</Link>
                                <Link href="/register" className="block px-3 py-2 rounded-md text-base font-medium text-indigo-600 hover:bg-indigo-50">Register</Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}

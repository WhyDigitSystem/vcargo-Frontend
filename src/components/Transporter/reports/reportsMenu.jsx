import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Users,
    Car,
    Route,
    Fuel,
    CircleDot,
    Wrench,
    ClipboardList
} from 'lucide-react';

const ReportsMenu = () => {
    const navigate = useNavigate();
    const [activeItem, setActiveItem] = useState(null);

    const menuItems = [
        {
            id: 'drivers',
            label: 'Drivers',
            path: '/reports/drivers',
            icon: Users,
            color: 'text-purple-500 dark:text-purple-400'
        },
        {
            id: 'vehicles',
            label: 'Vehicles',
            path: '/reports/vehicles',
            icon: Car,
            color: 'text-blue-500 dark:text-blue-400'
        },
        {
            id: 'trips',
            label: 'Trips',
            path: '/reports/trips',
            icon: Route,
            color: 'text-green-500 dark:text-green-400'
        },
        {
            id: 'fuel',
            label: 'Fuel',
            path: '/reports/fuel',
            icon: Fuel,
            color: 'text-orange-500 dark:text-orange-400'
        },
        {
            id: 'tyre',
            label: 'Tyre',
            path: '/reports/tyre',
            icon: CircleDot,
            color: 'text-red-500 dark:text-red-400'
        },
        {
            id: 'maintenance',
            label: 'Maintenance',
            path: '/reports/maintenance',
            icon: Wrench,
            color: 'text-cyan-500 dark:text-cyan-400'
        },
    ];

    const handleNavigation = (item) => {
        setActiveItem(item.id);
        navigate(item.path);
    };

    return (
        <div className="max-w-7xl bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6 mx-auto my-5 transition-colors duration-200">
            <div className="flex items-center gap-3 pb-2 mb-2">
                <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                    <ClipboardList className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 dark:text-white m-0 tracking-wide">
                    Reports
                </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 justify-start">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeItem === item.id;
                    return (
                        <div
                            key={item.id}
                            className={`
                                group relative bg-white dark:bg-gray-800 
                                border-2 rounded-xl 
                                py-2 px-1 text-center 
                                cursor-pointer select-none transition-all duration-300
                                hover:shadow-xl hover:-translate-y-1.5
                                ${isActive
                                    ? 'border-blue-500 dark:border-blue-400 shadow-lg shadow-blue-100/50 dark:shadow-blue-900/20'
                                    : 'border-gray-200 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500'
                                }
                            `}
                            onClick={() => handleNavigation(item)}
                        >
                            {isActive && (
                                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-blue-500 dark:bg-blue-400 rounded-full" />
                            )}

                            <div className={`
                                flex items-center justify-center mb-2.5 transition-all duration-300
                                ${isActive
                                    ? `${item.color} scale-110`
                                    : `text-gray-400 dark:text-gray-500 group-hover:${item.color} group-hover:scale-110`
                                }
                            `}>
                                <Icon className="w-6 h-6" strokeWidth={2} />
                            </div>

                            <span className={`
                                text-sm font-semibold block transition-colors duration-200
                                ${isActive
                                    ? 'text-blue-600 dark:text-blue-400'
                                    : 'text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400'
                                }
                            `}>
                                {item.label}
                            </span>

                            <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-blue-50/0 to-blue-50/0 group-hover:from-blue-50/20 dark:group-hover:from-blue-900/10 transition-all duration-300 pointer-events-none" />
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ReportsMenu;
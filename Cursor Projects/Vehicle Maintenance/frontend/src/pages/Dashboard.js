import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { vehicleAPI, maintenanceAPI } from '../services/api';
import Layout from '../components/Layout';
import { useTranslation } from 'react-i18next';

const Dashboard = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [stats, setStats] = useState({
    totalVehicles: 0,
    openEvents: 0,
    inProgressEvents: 0,
    completedEvents: 0,
    totalCost: 0
  });
  const [recentVehicles, setRecentVehicles] = useState([]);
  const [recentEvents, setRecentEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [vehiclesRes, eventsRes] = await Promise.all([
        vehicleAPI.getAll(),
        maintenanceAPI.getAll()
      ]);

      const vehicles = vehiclesRes.data.vehicles;
      const events = eventsRes.data.events;

      // Calculate stats
      const openEvents = events.filter(e => e.status === 'open').length;
      const inProgressEvents = events.filter(e => e.status === 'in_progress').length;
      const completedEvents = events.filter(e => e.status === 'completed').length;
      const totalCost = events.reduce((sum, e) => sum + parseFloat(e.total_cost || 0), 0);

      setStats({
        totalVehicles: vehicles.length,
        openEvents,
        inProgressEvents,
        completedEvents,
        totalCost
      });

      setRecentVehicles(vehicles.slice(0, 5));
      setRecentEvents(events.slice(0, 5));
      setLoading(false);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="text-xl text-primary-600">{t('common.loading')}</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl shadow-soft p-8 text-white">
          <h1 className="text-4xl font-bold">
            {t('dashboard.welcome', { name: user?.name })}
          </h1>
          <p className="text-primary-100 mt-2 text-lg">{t('dashboard.overview')}</p>
        </div>

        {/* Stats Grid - Modern Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl shadow-soft p-6 border-l-4 border-primary-500 hover:shadow-lg transition-shadow duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-600">{t('dashboard.totalVehicles')}</div>
                <div className="text-4xl font-bold text-primary-600 mt-2">{stats.totalVehicles}</div>
              </div>
              <div className="w-14 h-14 bg-primary-100 rounded-xl flex items-center justify-center">
                <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-soft p-6 border-l-4 border-yellow-500 hover:shadow-lg transition-shadow duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-600">{t('dashboard.openEvents')}</div>
                <div className="text-4xl font-bold text-yellow-600 mt-2">{stats.openEvents}</div>
              </div>
              <div className="w-14 h-14 bg-yellow-100 rounded-xl flex items-center justify-center">
                <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-soft p-6 border-l-4 border-orange-500 hover:shadow-lg transition-shadow duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-600">{t('dashboard.inProgress')}</div>
                <div className="text-4xl font-bold text-orange-600 mt-2">{stats.inProgressEvents}</div>
              </div>
              <div className="w-14 h-14 bg-orange-100 rounded-xl flex items-center justify-center">
                <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-soft p-6 border-l-4 border-green-500 hover:shadow-lg transition-shadow duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-600">{t('dashboard.totalCost')}</div>
                <div className="text-4xl font-bold text-green-600 mt-2">${stats.totalCost.toFixed(2)}</div>
              </div>
              <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow-soft p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">{t('dashboard.quickActions')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/vehicles/new"
              className="group flex items-center justify-center px-6 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl hover:from-primary-600 hover:to-primary-700 shadow-md hover:shadow-lg transition-all duration-200"
            >
              <svg className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <span className="font-semibold">{t('dashboard.addVehicle')}</span>
            </Link>
            <Link
              to="/maintenance/new"
              className="group flex items-center justify-center px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 shadow-md hover:shadow-lg transition-all duration-200"
            >
              <svg className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <span className="font-semibold">{t('dashboard.logMaintenance')}</span>
            </Link>
            <Link
              to="/vehicles"
              className="group flex items-center justify-center px-6 py-4 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-xl hover:from-gray-700 hover:to-gray-800 shadow-md hover:shadow-lg transition-all duration-200"
            >
              <svg className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span className="font-semibold">{t('dashboard.viewVehicles')}</span>
            </Link>
          </div>
        </div>

        {/* Recent Vehicles and Maintenance in a Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Vehicles */}
          <div className="bg-white rounded-2xl shadow-soft p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">{t('dashboard.recentVehicles')}</h2>
              <Link to="/vehicles" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center">
                {t('dashboard.viewAll')}
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
            {recentVehicles.length === 0 ? (
              <p className="text-gray-500 text-center py-8">{t('dashboard.noVehicles')}</p>
            ) : (
              <div className="space-y-3">
                {recentVehicles.map((vehicle) => (
                  <Link
                    key={vehicle.id}
                    to={`/vehicles/${vehicle.id}`}
                    className="block p-4 bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-xl hover:shadow-md hover:border-primary-300 transition-all duration-200"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-semibold text-gray-900">
                          {vehicle.year} {vehicle.make} {vehicle.model}
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          {vehicle.registration_number} • {vehicle.mileage.toLocaleString()} {t('vehicles.miles')}
                        </div>
                      </div>
                      <svg className="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent Maintenance */}
          <div className="bg-white rounded-2xl shadow-soft p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">{t('dashboard.recentMaintenance')}</h2>
              <Link to="/maintenance" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center">
                {t('dashboard.viewAll')}
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
            {recentEvents.length === 0 ? (
              <p className="text-gray-500 text-center py-8">{t('dashboard.noEvents')}</p>
            ) : (
              <div className="space-y-3">
                {recentEvents.map((event) => (
                  <div
                    key={event.id}
                    className="p-4 bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow duration-200"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900">
                            {event.vehicle?.make} {event.vehicle?.model}
                          </span>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            event.status === 'completed' ? 'bg-green-100 text-green-700' :
                            event.status === 'in_progress' ? 'bg-orange-100 text-orange-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {event.status.replace('_', ' ')}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          {event.event_type} • {new Date(event.date).toLocaleDateString()}
                        </div>
                        {event.symptoms && (
                          <div className="text-sm text-gray-500 mt-1 line-clamp-2">{event.symptoms}</div>
                        )}
                      </div>
                      <div className="text-right ml-4">
                        <div className="font-bold text-primary-600">
                          ${parseFloat(event.total_cost).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { vehicleAPI, maintenanceAPI } from '../services/api';
import Layout from '../components/Layout';

const Dashboard = () => {
  const { user } = useAuth();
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
          <div className="text-xl">Loading dashboard...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome, {user?.name}!
          </h1>
          <p className="text-gray-600 mt-1">Here's an overview of your vehicle maintenance</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm font-medium text-gray-600">Total Vehicles</div>
            <div className="text-3xl font-bold text-blue-600 mt-2">{stats.totalVehicles}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm font-medium text-gray-600">Open Events</div>
            <div className="text-3xl font-bold text-yellow-600 mt-2">{stats.openEvents}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm font-medium text-gray-600">In Progress</div>
            <div className="text-3xl font-bold text-orange-600 mt-2">{stats.inProgressEvents}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm font-medium text-gray-600">Total Cost (YTD)</div>
            <div className="text-3xl font-bold text-green-600 mt-2">${stats.totalCost.toFixed(2)}</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/vehicles/new"
              className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              <span className="text-2xl mr-2">+</span> Add Vehicle
            </Link>
            <Link
              to="/maintenance/new"
              className="flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              <span className="text-2xl mr-2">+</span> Log Maintenance
            </Link>
            <Link
              to="/vehicles"
              className="flex items-center justify-center px-4 py-3 bg-gray-600 text-white rounded-md hover:bg-gray-700"
            >
              View All Vehicles
            </Link>
          </div>
        </div>

        {/* Recent Vehicles */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Recent Vehicles</h2>
            <Link to="/vehicles" className="text-blue-600 hover:text-blue-700 text-sm">
              View all →
            </Link>
          </div>
          {recentVehicles.length === 0 ? (
            <p className="text-gray-500">No vehicles yet. Add your first vehicle!</p>
          ) : (
            <div className="space-y-3">
              {recentVehicles.map((vehicle) => (
                <Link
                  key={vehicle.id}
                  to={`/vehicles/${vehicle.id}`}
                  className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-semibold text-gray-900">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                      </div>
                      <div className="text-sm text-gray-600">
                        {vehicle.registration_number} • {vehicle.mileage.toLocaleString()} miles
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Maintenance Events */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Recent Maintenance</h2>
            <Link to="/maintenance" className="text-blue-600 hover:text-blue-700 text-sm">
              View all →
            </Link>
          </div>
          {recentEvents.length === 0 ? (
            <p className="text-gray-500">No maintenance events yet.</p>
          ) : (
            <div className="space-y-3">
              {recentEvents.map((event) => (
                <div
                  key={event.id}
                  className="p-4 border border-gray-200 rounded-lg"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900">
                          {event.vehicle?.make} {event.vehicle?.model}
                        </span>
                        <span className={`px-2 py-1 text-xs rounded ${
                          event.status === 'completed' ? 'bg-green-100 text-green-800' :
                          event.status === 'in_progress' ? 'bg-orange-100 text-orange-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {event.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {event.event_type} • {new Date(event.date).toLocaleDateString()}
                      </div>
                      {event.symptoms && (
                        <div className="text-sm text-gray-500 mt-1">{event.symptoms}</div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-gray-900">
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
    </Layout>
  );
};

export default Dashboard;


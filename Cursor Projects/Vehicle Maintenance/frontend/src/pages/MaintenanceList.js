import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { maintenanceAPI } from '../services/api';
import Layout from '../components/Layout';

const MaintenanceList = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredEvents(events);
    } else {
      setFilteredEvents(events.filter(e => e.status === statusFilter));
    }
  }, [statusFilter, events]);

  const loadEvents = async () => {
    try {
      const response = await maintenanceAPI.getAll();
      setEvents(response.data.events);
      setFilteredEvents(response.data.events);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load maintenance events:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="text-xl">Loading maintenance events...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Maintenance Events</h1>
            <p className="text-gray-600 mt-1">Track all vehicle maintenance activities</p>
          </div>
          <Link
            to="/maintenance/new"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            + Log Maintenance
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">Filter by status:</span>
            <div className="flex gap-2">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1 rounded text-sm ${
                  statusFilter === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All ({events.length})
              </button>
              <button
                onClick={() => setStatusFilter('open')}
                className={`px-3 py-1 rounded text-sm ${
                  statusFilter === 'open'
                    ? 'bg-yellow-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Open ({events.filter(e => e.status === 'open').length})
              </button>
              <button
                onClick={() => setStatusFilter('in_progress')}
                className={`px-3 py-1 rounded text-sm ${
                  statusFilter === 'in_progress'
                    ? 'bg-orange-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                In Progress ({events.filter(e => e.status === 'in_progress').length})
              </button>
              <button
                onClick={() => setStatusFilter('completed')}
                className={`px-3 py-1 rounded text-sm ${
                  statusFilter === 'completed'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Completed ({events.filter(e => e.status === 'completed').length})
              </button>
            </div>
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500 text-lg mb-4">No maintenance events found</p>
            <Link
              to="/maintenance/new"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Log Your First Event
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="divide-y divide-gray-200">
              {filteredEvents.map((event) => (
                <Link
                  key={event.id}
                  to={`/vehicles/${event.vehicle_id}`}
                  className="block p-6 hover:bg-gray-50"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-lg text-gray-900">
                          {event.vehicle?.make} {event.vehicle?.model}
                        </span>
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-600">
                          {event.vehicle?.registration_number}
                        </span>
                        <span className={`px-2 py-1 text-xs rounded ${
                          event.status === 'completed' ? 'bg-green-100 text-green-800' :
                          event.status === 'in_progress' ? 'bg-orange-100 text-orange-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {event.status.replace('_', ' ')}
                        </span>
                      </div>
                      
                      <div className="mt-2 flex items-center gap-4 text-sm text-gray-600">
                        <span className="capitalize font-medium">{event.event_type}</span>
                        <span>•</span>
                        <span>{new Date(event.date).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{event.mileage.toLocaleString()} miles</span>
                      </div>

                      {event.symptoms && (
                        <div className="mt-2 text-sm text-gray-700">
                          <span className="font-medium">Symptoms:</span> {event.symptoms}
                        </div>
                      )}

                      {event.dtc_codes && event.dtc_codes.length > 0 && (
                        <div className="mt-1 text-sm text-gray-700">
                          <span className="font-medium">DTC Codes:</span> {event.dtc_codes.join(', ')}
                        </div>
                      )}

                      <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
                        {event.reporter && <span>Reported by: {event.reporter.name}</span>}
                        {event.mechanic && <span>• Mechanic: {event.mechanic.name}</span>}
                      </div>
                    </div>

                    <div className="text-right ml-4">
                      <div className="text-2xl font-bold text-gray-900">
                        ${parseFloat(event.total_cost).toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        Labor: ${parseFloat(event.labor_cost).toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-500">
                        Parts: ${parseFloat(event.parts_cost).toFixed(2)}
                      </div>
                      {event.labor_hours > 0 && (
                        <div className="text-xs text-gray-400 mt-1">
                          {event.labor_hours} hours
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default MaintenanceList;


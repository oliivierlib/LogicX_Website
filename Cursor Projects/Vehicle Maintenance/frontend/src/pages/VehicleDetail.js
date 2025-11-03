import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { vehicleAPI, maintenanceAPI } from '../services/api';
import Layout from '../components/Layout';

const VehicleDetail = () => {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVehicleDetails();
  }, [id]);

  const loadVehicleDetails = async () => {
    try {
      const [vehicleRes, eventsRes] = await Promise.all([
        vehicleAPI.getOne(id),
        maintenanceAPI.getByVehicle(id)
      ]);

      setVehicle(vehicleRes.data.vehicle);
      setEvents(eventsRes.data.events);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load vehicle details:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="text-xl">Loading vehicle details...</div>
        </div>
      </Layout>
    );
  }

  if (!vehicle) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-red-600">Vehicle Not Found</h1>
        </div>
      </Layout>
    );
  }

  const totalCost = events.reduce((sum, e) => sum + parseFloat(e.total_cost || 0), 0);

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {vehicle.year} {vehicle.make} {vehicle.model}
            </h1>
            <p className="text-gray-600 mt-1">{vehicle.registration_number}</p>
          </div>
          <Link
            to={`/vehicles/${id}/edit`}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Edit Vehicle
          </Link>
        </div>

        {/* Vehicle Info */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Vehicle Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vehicle.vin && (
              <div>
                <div className="text-sm text-gray-600">VIN</div>
                <div className="font-medium">{vehicle.vin}</div>
              </div>
            )}
            <div>
              <div className="text-sm text-gray-600">Registration Number</div>
              <div className="font-medium">{vehicle.registration_number}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Year</div>
              <div className="font-medium">{vehicle.year}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Current Mileage</div>
              <div className="font-medium">{vehicle.mileage.toLocaleString()} miles</div>
            </div>
            {vehicle.fuel_type && (
              <div>
                <div className="text-sm text-gray-600">Fuel Type</div>
                <div className="font-medium">{vehicle.fuel_type}</div>
              </div>
            )}
            <div>
              <div className="text-sm text-gray-600">Owner</div>
              <div className="font-medium">{vehicle.owner?.name}</div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm font-medium text-gray-600">Total Events</div>
            <div className="text-3xl font-bold text-blue-600 mt-2">{events.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm font-medium text-gray-600">Total Cost</div>
            <div className="text-3xl font-bold text-green-600 mt-2">${totalCost.toFixed(2)}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm font-medium text-gray-600">Open Events</div>
            <div className="text-3xl font-bold text-yellow-600 mt-2">
              {events.filter(e => e.status !== 'completed').length}
            </div>
          </div>
        </div>

        {/* Maintenance History */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Maintenance History</h2>
            <Link
              to={`/maintenance/new?vehicleId=${id}`}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              + Log Maintenance
            </Link>
          </div>

          {events.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No maintenance events recorded yet.</p>
          ) : (
            <div className="space-y-4">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900 capitalize">
                          {event.event_type}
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
                        {new Date(event.date).toLocaleDateString()} • {event.mileage.toLocaleString()} miles
                      </div>
                      {event.symptoms && (
                        <div className="text-sm text-gray-700 mt-2">
                          <span className="font-medium">Symptoms:</span> {event.symptoms}
                        </div>
                      )}
                      {event.diagnosis && (
                        <div className="text-sm text-gray-700 mt-1">
                          <span className="font-medium">Diagnosis:</span> {event.diagnosis}
                        </div>
                      )}
                      {event.dtc_codes && event.dtc_codes.length > 0 && (
                        <div className="text-sm text-gray-700 mt-1">
                          <span className="font-medium">DTC Codes:</span> {event.dtc_codes.join(', ')}
                        </div>
                      )}
                      {event.mechanic && (
                        <div className="text-sm text-gray-600 mt-1">
                          Mechanic: {event.mechanic.name}
                        </div>
                      )}
                    </div>
                    <div className="text-right ml-4">
                      <div className="font-semibold text-gray-900">
                        ${parseFloat(event.total_cost).toFixed(2)}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Labor: ${parseFloat(event.labor_cost).toFixed(2)}
                      </div>
                      <div className="text-xs text-gray-500">
                        Parts: ${parseFloat(event.parts_cost).toFixed(2)}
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

export default VehicleDetail;


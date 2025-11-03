import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { maintenanceAPI, vehicleAPI, userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';

const MaintenanceForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  
  const [vehicles, setVehicles] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [formData, setFormData] = useState({
    vehicle_id: searchParams.get('vehicleId') || '',
    event_type: 'service',
    status: 'open',
    date: new Date().toISOString().split('T')[0],
    mileage: '',
    symptoms: '',
    diagnosis: '',
    dtc_codes: '',
    labor_hours: '',
    labor_cost: '',
    parts_cost: '',
    mechanic_id: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const vehiclesRes = await vehicleAPI.getAll();
      setVehicles(vehiclesRes.data.vehicles);

      // Load mechanics if user has permission
      if (user.role === 'fleet_manager' || user.role === 'admin') {
        try {
          const usersRes = await userAPI.getAll();
          const mechanicUsers = usersRes.data.users.filter(u => 
            u.role === 'mechanic' || u.role === 'fleet_manager'
          );
          setMechanics(mechanicUsers);
        } catch (err) {
          // If user doesn't have permission, skip loading mechanics
          console.log('Cannot load mechanics list');
        }
      }

      // Pre-fill mileage if vehicle is selected
      if (formData.vehicle_id) {
        const vehicle = vehiclesRes.data.vehicles.find(v => v.id === parseInt(formData.vehicle_id));
        if (vehicle) {
          setFormData(prev => ({ ...prev, mileage: vehicle.mileage }));
        }
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });

    // Auto-fill mileage when vehicle is selected
    if (name === 'vehicle_id' && value) {
      const vehicle = vehicles.find(v => v.id === parseInt(value));
      if (vehicle) {
        setFormData(prev => ({ ...prev, mileage: vehicle.mileage }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Parse DTC codes from comma-separated string
      const dtcCodesArray = formData.dtc_codes
        ? formData.dtc_codes.split(',').map(code => code.trim()).filter(code => code)
        : [];

      const payload = {
        ...formData,
        vehicle_id: parseInt(formData.vehicle_id),
        mileage: parseInt(formData.mileage),
        labor_hours: formData.labor_hours ? parseFloat(formData.labor_hours) : 0,
        labor_cost: formData.labor_cost ? parseFloat(formData.labor_cost) : 0,
        parts_cost: formData.parts_cost ? parseFloat(formData.parts_cost) : 0,
        mechanic_id: formData.mechanic_id ? parseInt(formData.mechanic_id) : null,
        dtc_codes: dtcCodesArray
      };

      await maintenanceAPI.create(payload);
      navigate('/maintenance');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create maintenance event');
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Log Maintenance Event</h1>
          <p className="text-gray-600 mt-1">Record vehicle maintenance or repair</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Vehicle *
              </label>
              <select
                name="vehicle_id"
                value={formData.vehicle_id}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a vehicle</option>
                {vehicles.map(vehicle => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.year} {vehicle.make} {vehicle.model} ({vehicle.registration_number})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Event Type *
                </label>
                <select
                  name="event_type"
                  value={formData.event_type}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="service">Service</option>
                  <option value="repair">Repair</option>
                  <option value="diagnostic">Diagnostic</option>
                  <option value="inspection">Inspection</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status *
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date *
                </label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mileage at Service *
              </label>
              <input
                type="number"
                name="mileage"
                value={formData.mileage}
                onChange={handleChange}
                required
                min={0}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Current mileage"
              />
            </div>

            {mechanics.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Assign Mechanic
                </label>
                <select
                  name="mechanic_id"
                  value={formData.mechanic_id}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Not assigned</option>
                  {mechanics.map(mechanic => (
                    <option key={mechanic.id} value={mechanic.id}>
                      {mechanic.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Details</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Symptoms / Issue Description
              </label>
              <textarea
                name="symptoms"
                value={formData.symptoms}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Describe the symptoms or issues..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Diagnosis
              </label>
              <textarea
                name="diagnosis"
                value={formData.diagnosis}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter diagnosis findings..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                DTC Codes (comma-separated)
              </label>
              <input
                type="text"
                name="dtc_codes"
                value={formData.dtc_codes}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="P0300, P0171, etc."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Additional notes..."
              />
            </div>
          </div>

          {/* Costs */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Costs</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Labor Hours
                </label>
                <input
                  type="number"
                  name="labor_hours"
                  value={formData.labor_hours}
                  onChange={handleChange}
                  step="0.5"
                  min={0}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Labor Cost ($)
                </label>
                <input
                  type="number"
                  name="labor_cost"
                  value={formData.labor_cost}
                  onChange={handleChange}
                  step="0.01"
                  min={0}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Parts Cost ($)
                </label>
                <input
                  type="number"
                  name="parts_cost"
                  value={formData.parts_cost}
                  onChange={handleChange}
                  step="0.01"
                  min={0}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                />
              </div>
            </div>

            {(formData.labor_cost || formData.parts_cost) && (
              <div className="bg-blue-50 border border-blue-200 rounded p-3">
                <div className="text-sm font-medium text-gray-700">Total Cost Estimate:</div>
                <div className="text-2xl font-bold text-blue-600">
                  ${(parseFloat(formData.labor_cost || 0) + parseFloat(formData.parts_cost || 0)).toFixed(2)}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Saving...' : 'Log Maintenance Event'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default MaintenanceForm;


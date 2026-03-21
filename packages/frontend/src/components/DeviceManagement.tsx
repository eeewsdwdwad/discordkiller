import { useState } from 'react';
import { Shield, Smartphone, Trash2 } from 'lucide-react';
import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

interface Device {
  deviceId: string;
  registrationId: number;
}

export function DeviceManagement() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(false);
  const user = useAuthStore((state) => state.user);

  const loadDevices = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/encryption/devices/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDevices(response.data.devices);
    } catch (error) {
      console.error('Failed to load devices:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteDevice = async (deviceId: string) => {
    if (!confirm('Are you sure you want to remove this device? You will need to re-setup encryption on this device.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/encryption/devices/${deviceId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await loadDevices();
    } catch (error) {
      console.error('Failed to delete device:', error);
    }
  };

  return (
    <div className="p-6 bg-gray-800 rounded-lg">
      <div className="flex items-center gap-3 mb-6">
        <Shield className="w-6 h-6 text-green-500" />
        <h2 className="text-xl font-semibold text-white">Device Management</h2>
      </div>

      <p className="text-gray-400 mb-4">
        Manage devices that have access to your encrypted messages. Each device has its own encryption keys.
      </p>

      <button
        onClick={loadDevices}
        disabled={loading}
        className="mb-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded disabled:opacity-50"
      >
        {loading ? 'Loading...' : 'Load Devices'}
      </button>

      {devices.length > 0 && (
        <div className="space-y-2">
          {devices.map((device) => (
            <div
              key={device.deviceId}
              className="flex items-center justify-between p-4 bg-gray-700 rounded"
            >
              <div className="flex items-center gap-3">
                <Smartphone className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-white font-medium">Device {device.deviceId.slice(0, 8)}...</p>
                  <p className="text-sm text-gray-400">Registration ID: {device.registrationId}</p>
                </div>
              </div>
              <button
                onClick={() => deleteDevice(device.deviceId)}
                className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded"
                title="Remove device"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {devices.length === 0 && !loading && (
        <p className="text-gray-500 text-center py-8">No devices found. Click "Load Devices" to refresh.</p>
      )}
    </div>
  );
}

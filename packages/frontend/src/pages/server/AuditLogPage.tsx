import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { SettingsPageSkeleton } from '../../components/SkeletonLoader';

interface AuditLogEntry {
  id: string;
  serverId: string;
  userId: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  changes: any;
  reason: string | null;
  metadata: any;
  createdAt: string;
  user: {
    id: string;
    username: string;
    avatar: string | null;
  } | null;
}

interface AuditLogResponse {
  logs: AuditLogEntry[];
  total: number;
  limit: number;
  offset: number;
}

const AuditLogPage: React.FC = () => {
  const { serverId } = useParams<{ serverId: string }>();
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [actionFilter, setActionFilter] = useState('');
  const [userIdFilter, setUserIdFilter] = useState('');
  const [targetTypeFilter, setTargetTypeFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(0);
  const [limit] = useState(50);

  const [actionTypes, setActionTypes] = useState<string[]>([]);
  const [targetTypes, setTargetTypes] = useState<string[]>([]);

  useEffect(() => {
    fetchFilterOptions();
  }, [serverId]);

  useEffect(() => {
    fetchAuditLogs();
  }, [serverId, actionFilter, userIdFilter, targetTypeFilter, startDate, endDate, page]);

  const fetchFilterOptions = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/servers/${serverId}/audit-log/filters`,
        { withCredentials: true }
      );
      setActionTypes(response.data.actionTypes);
      setTargetTypes(response.data.targetTypes);
    } catch (err: any) {
      console.error('Failed to fetch filter options:', err);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (actionFilter) params.append('action', actionFilter);
      if (userIdFilter) params.append('userId', userIdFilter);
      if (targetTypeFilter) params.append('targetType', targetTypeFilter);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      params.append('limit', limit.toString());
      params.append('offset', (page * limit).toString());

      const response = await axios.get<AuditLogResponse>(
        `${import.meta.env.VITE_API_URL}/servers/${serverId}/audit-log?${params}`,
        { withCredentials: true }
      );

      setLogs(response.data.logs);
      setTotal(response.data.total);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch audit logs');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: 'csv' | 'json') => {
    try {
      const params = new URLSearchParams();
      if (actionFilter) params.append('action', actionFilter);
      if (userIdFilter) params.append('userId', userIdFilter);
      if (targetTypeFilter) params.append('targetType', targetTypeFilter);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      params.append('format', format);

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/servers/${serverId}/audit-log/export?${params}`,
        {
          withCredentials: true,
          responseType: 'blob'
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `audit-log-${serverId}-${Date.now()}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err: any) {
      setError('Failed to export audit logs');
    }
  };

  const formatAction = (action: string) => {
    return action.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const renderChanges = (changes: any) => {
    if (!changes) return null;
    return (
      <div className="text-sm text-text-secondary mt-1">
        {Object.entries(changes).map(([key, value]) => (
          <div key={key}>
            <span className="font-medium">{key}:</span> {JSON.stringify(value)}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="p-6 bg-background-primary min-h-screen">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary mb-2">Audit Log</h1>
        <p className="text-text-secondary">View all server actions and changes</p>
      </div>

      <div className="bg-background-secondary rounded-lg shadow p-4 mb-6">
        <h2 className="text-lg font-semibold text-text-primary mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Action Type</label>
            <select
              value={actionFilter}
              onChange={(e) => { setActionFilter(e.target.value); setPage(0); }}
              className="w-full bg-background-tertiary border border-border-primary text-text-primary rounded px-3 py-2 focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Actions</option>
              {actionTypes.map(action => (
                <option key={action} value={action}>{formatAction(action)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Target Type</label>
            <select
              value={targetTypeFilter}
              onChange={(e) => { setTargetTypeFilter(e.target.value); setPage(0); }}
              className="w-full bg-background-tertiary border border-border-primary text-text-primary rounded px-3 py-2 focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Types</option>
              {targetTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">User ID</label>
            <input
              type="text"
              value={userIdFilter}
              onChange={(e) => { setUserIdFilter(e.target.value); setPage(0); }}
              placeholder="Filter by user ID"
              className="w-full bg-background-tertiary border border-border-primary text-text-primary rounded px-3 py-2 focus:ring-2 focus:ring-primary-500 placeholder-text-muted"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Start Date</label>
            <input
              type="datetime-local"
              value={startDate}
              onChange={(e) => { setStartDate(e.target.value); setPage(0); }}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">End Date</label>
            <input
              type="datetime-local"
              value={endDate}
              onChange={(e) => { setEndDate(e.target.value); setPage(0); }}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          <div className="flex items-end gap-2">
            <button
              onClick={() => handleExport('csv')}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Export CSV
            </button>
            <button
              onClick={() => handleExport('json')}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Export JSON
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No audit log entries found</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Timestamp</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Target</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {formatDate(log.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex items-center">
                          {log.user ? (
                            <>
                              {log.user.avatar && (
                                <img
                                  src={log.user.avatar}
                                  alt={log.user.username}
                                  className="w-8 h-8 rounded-full mr-2"
                                />
                              )}
                              <span>{log.user.username}</span>
                            </>
                          ) : (
                            <span className="text-gray-500">System</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                          {formatAction(log.action)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {log.targetType && (
                          <div>
                            <div className="font-medium">{log.targetType}</div>
                            {log.targetId && (
                              <div className="text-xs text-gray-500">{log.targetId.substring(0, 8)}...</div>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {log.reason && (
                          <div className="text-gray-600 mb-1">
                            <span className="font-medium">Reason:</span> {log.reason}
                          </div>
                        )}
                        {renderChanges(log.changes)}
                        {log.metadata && Object.keys(log.metadata).length > 0 && (
                          <div className="text-xs text-gray-500 mt-1">
                            {JSON.stringify(log.metadata)}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-4 border-t flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing {page * limit + 1} to {Math.min((page + 1) * limit, total)} of {total} entries
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="px-4 py-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={(page + 1) * limit >= total}
                  className="px-4 py-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AuditLogPage;

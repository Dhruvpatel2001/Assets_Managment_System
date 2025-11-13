import { useState } from 'react';
import { MaintenanceRecord } from '../types';
import { Calendar, AlertCircle, CheckCircle, Download } from 'lucide-react';

interface MaintenanceProps {
  records: MaintenanceRecord[];
  onExport: () => void;
}

export function Maintenance({ records, onExport }: MaintenanceProps) {
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [sortBy, setSortBy] = useState<'date' | 'status'>('date');

  const statusColors: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    scheduled: { label: 'Scheduled', color: 'bg-blue-100 text-blue-700', icon: <Calendar size={18} /> },
    'in-progress': {
      label: 'In Progress',
      color: 'bg-yellow-100 text-yellow-700',
      icon: <Calendar size={18} />,
    },
    completed: {
      label: 'Completed',
      color: 'bg-green-100 text-green-700',
      icon: <CheckCircle size={18} />,
    },
    overdue: { label: 'Overdue', color: 'bg-red-100 text-red-700', icon: <AlertCircle size={18} /> },
  };

  let filteredRecords = filterStatus
    ? records.filter((r) => r.status === filterStatus)
    : records;

  if (sortBy === 'date') {
    filteredRecords.sort(
      (a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
    );
  } else {
    const statusOrder = ['overdue', 'in-progress', 'scheduled', 'completed'];
    filteredRecords.sort(
      (a, b) => statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status)
    );
  }

  const upcomingCount = records.filter((r) => r.status === 'scheduled').length;
  const overdueCount = records.filter((r) => r.status === 'overdue').length;
  const completedCount = records.filter((r) => r.status === 'completed').length;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleExportCSV = () => {
    const headers = ['Asset Name', 'Type', 'Status', 'Scheduled Date', 'Completed Date', 'Notes'];
    const rows = filteredRecords.map((record) => [
      record.assetName,
      record.type,
      statusColors[record.status].label,
      formatDate(record.scheduledDate),
      record.completedDate ? formatDate(record.completedDate) : 'N/A',
      record.notes,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `maintenance_records_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Maintenance & Reports</h1>
          <p className="text-gray-600 mt-1">Track and manage asset maintenance schedules</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="bg-blue-700 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Download size={20} />
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-yellow-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Upcoming Maintenance</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{upcomingCount}</p>
            </div>
            <Calendar size={24} className="text-yellow-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-red-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Overdue</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{overdueCount}</p>
            </div>
            <AlertCircle size={24} className="text-red-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-green-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Completed</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{completedCount}</p>
            </div>
            <CheckCircle size={24} className="text-green-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              >
                <option value="">All Statuses</option>
                {Object.entries(statusColors).map(([key, config]) => (
                  <option key={key} value={key}>
                    {config.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'status')}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              >
                <option value="date">Scheduled Date</option>
                <option value="status">Status</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {filteredRecords.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">No maintenance records found</p>
            </div>
          ) : (
            filteredRecords.map((record) => {
              const statusConfig = statusColors[record.status];
              return (
                <div
                  key={record.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{record.assetName}</h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 ${statusConfig.color}`}>
                          {statusConfig.icon}
                          {statusConfig.label}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-2">{record.type}</p>
                      <p className="text-gray-700 text-sm">{record.notes}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-sm text-gray-600 pt-4 border-t border-gray-200">
                    <div>
                      <span className="font-medium">Scheduled:</span> {formatDate(record.scheduledDate)}
                    </div>
                    {record.completedDate && (
                      <div>
                        <span className="font-medium">Completed:</span> {formatDate(record.completedDate)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

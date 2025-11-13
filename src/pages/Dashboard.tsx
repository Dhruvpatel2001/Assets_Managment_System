import { Asset, MaintenanceRecord, Activity } from '../types';
import { TrendingUp, AlertCircle, Clock, Archive } from 'lucide-react';
import { assetStatusConfig } from '../data/dummyData';

interface DashboardProps {
  assets: Asset[];
  maintenance: MaintenanceRecord[];
  activities: Activity[];
}

export function Dashboard({ assets, maintenance, activities }: DashboardProps) {
  const activeAssets = assets.filter((a) => a.status === 'active').length;
  const maintenanceAssets = assets.filter((a) => a.status === 'maintenance').length;
  const retiredAssets = assets.filter((a) => a.status === 'retired').length;

  const categoryCount = assets.reduce(
    (acc, asset) => {
      acc[asset.category] = (acc[asset.category] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const overdueMaintenanceCount = maintenance.filter(
    (m) => m.status === 'overdue'
  ).length;

  const recentActivities = activities.slice(0, 5);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Preserving nature through better resource management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-green-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Assets</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{assets.length}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <TrendingUp size={24} className="text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-emerald-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Active Assets</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{activeAssets}</p>
            </div>
            <div className="bg-emerald-100 p-3 rounded-lg">
              <TrendingUp size={24} className="text-emerald-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-yellow-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">In Maintenance</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{maintenanceAssets}</p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Clock size={24} className="text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-gray-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Retired/Disposed</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{retiredAssets}</p>
            </div>
            <div className="bg-gray-100 p-3 rounded-lg">
              <Archive size={24} className="text-gray-600" />
            </div>
          </div>
        </div>
      </div>

      {overdueMaintenanceCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <p className="font-semibold text-red-900">Overdue Maintenance</p>
            <p className="text-red-700 text-sm">
              {overdueMaintenanceCount} asset(s) require immediate attention
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Asset Categories</h2>
          <div className="space-y-4">
            {Object.entries(categoryCount)
              .sort(([, a], [, b]) => b - a)
              .map(([category, count]) => {
                const percentage = (count / assets.length) * 100;
                return (
                  <div key={category}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-700 font-medium capitalize">{category}</span>
                      <span className="text-gray-600 text-sm">{count} assets</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-green-600 to-green-500 h-2 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Status</h2>
          <div className="space-y-3">
            {Object.entries(assetStatusConfig).map(([status, config]) => {
              const count = assets.filter((a) => a.status === status).length;
              return (
                <div key={status} className="flex items-center justify-between">
                  <span className="text-gray-700 font-medium capitalize">{config.label}</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${config.color}`}>
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h2>
        <div className="space-y-4">
          {recentActivities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-4 pb-4 border-b border-gray-200 last:border-0">
              <div className="w-2 h-2 rounded-full bg-green-600 mt-2 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900">{activity.description}</p>
                <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                  <span>{activity.user}</span>
                  <span>{formatDate(activity.timestamp)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

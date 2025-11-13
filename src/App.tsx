import { useState } from 'react';
import { Asset, MaintenanceRecord, Activity } from './types';
import {
  dummyAssets,
  dummyMaintenanceRecords,
  dummyActivities,
  dummyUsers,
} from './data/dummyData';
import { Sidebar } from './components/Sidebar';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Assets } from './pages/Assets';
import { AssetForm } from './pages/AssetForm';
import { Maintenance } from './pages/Maintenance';
import { Settings } from './pages/Settings';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState({ email: '', name: '' });
  const [isDarkMode, setIsDarkMode] = useState(false);

  const [assets, setAssets] = useState<Asset[]>(dummyAssets);
  const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>(
    dummyMaintenanceRecords
  );
  const [activities, setActivities] = useState<Activity[]>(dummyActivities);
  const [showAssetForm, setShowAssetForm] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | undefined>();

  const handleLogin = (email: string, name: string) => {
    setCurrentUser({ email, name });
    setIsLoggedIn(true);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentPage('dashboard');
    setCurrentUser({ email: '', name: '' });
  };

  const handleAddAsset = () => {
    setEditingAsset(undefined);
    setShowAssetForm(true);
  };

  const handleEditAsset = (asset: Asset) => {
    setEditingAsset(asset);
    setShowAssetForm(true);
  };

  const handleSaveAsset = (asset: Asset) => {
    if (editingAsset) {
      setAssets(assets.map((a) => (a.id === asset.id ? asset : a)));
      setActivities([
        {
          id: Date.now().toString(),
          type: 'asset_updated',
          description: `${asset.name} updated`,
          timestamp: new Date().toISOString(),
          user: currentUser.name,
        },
        ...activities,
      ]);
    } else {
      setAssets([asset, ...assets]);
      setActivities([
        {
          id: Date.now().toString(),
          type: 'asset_added',
          description: `New ${asset.category} added: ${asset.name}`,
          timestamp: new Date().toISOString(),
          user: currentUser.name,
        },
        ...activities,
      ]);
    }
    setShowAssetForm(false);
  };

  const handleDeleteAsset = (id: string) => {
    const asset = assets.find((a) => a.id === id);
    if (asset) {
      setAssets(assets.filter((a) => a.id !== id));
      setActivities([
        {
          id: Date.now().toString(),
          type: 'asset_retired',
          description: `${asset.name} removed from inventory`,
          timestamp: new Date().toISOString(),
          user: currentUser.name,
        },
        ...activities,
      ]);
    }
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  const contentClasses = isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50';

  return (
    <div className={`min-h-screen ${contentClasses} transition-colors`}>
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} onLogout={handleLogout} />

      <main className="lg:ml-64 p-4 md:p-8 transition-all">
        {currentPage === 'dashboard' && (
          <Dashboard assets={assets} maintenance={maintenanceRecords} activities={activities} />
        )}
        {currentPage === 'assets' && (
          <Assets
            assets={assets}
            onAddAsset={handleAddAsset}
            onEditAsset={handleEditAsset}
            onDeleteAsset={handleDeleteAsset}
          />
        )}
        {currentPage === 'maintenance' && (
          <Maintenance
            records={maintenanceRecords}
            onExport={() => {
              const headers = [
                'Asset Name',
                'Type',
                'Status',
                'Scheduled Date',
                'Completed Date',
                'Notes',
              ];
              const rows = maintenanceRecords.map((record) => [
                record.assetName,
                record.type,
                record.status,
                new Date(record.scheduledDate).toLocaleDateString(),
                record.completedDate
                  ? new Date(record.completedDate).toLocaleDateString()
                  : 'N/A',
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
            }}
          />
        )}
        {currentPage === 'reports' && (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Reports</h2>
            <p className="text-gray-600">Advanced reporting features coming soon</p>
          </div>
        )}
        {currentPage === 'settings' && (
          <Settings
            userName={currentUser.name}
            userEmail={currentUser.email}
            isDarkMode={isDarkMode}
            onToggleDarkMode={setIsDarkMode}
          />
        )}
      </main>

      {showAssetForm && (
        <AssetForm
          asset={editingAsset}
          onSave={handleSaveAsset}
          onCancel={() => {
            setShowAssetForm(false);
            setEditingAsset(undefined);
          }}
        />
      )}
    </div>
  );
}

export default App;

export type AssetCategory = 'vehicle' | 'drone' | 'equipment' | 'camera' | 'tag' | 'tool';

export type AssetStatus = 'active' | 'maintenance' | 'retired' | 'lost';

export type MaintenanceStatus = 'scheduled' | 'in-progress' | 'completed' | 'overdue';

export interface Asset {
  id: string;
  name: string;
  category: AssetCategory;
  status: AssetStatus;
  assignedTo: string;
  location: string;
  purchaseDate: string;
  serialNumber: string;
  barcode?: string;
  imageUrl?: string;
  notes: string;
}

export interface MaintenanceRecord {
  id: string;
  assetId: string;
  assetName: string;
  type: string;
  status: MaintenanceStatus;
  scheduledDate: string;
  completedDate?: string;
  notes: string;
}

export interface Activity {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  user: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

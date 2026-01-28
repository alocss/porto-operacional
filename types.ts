export const UserRole = {
  ADMIN: 'ADMIN',
  CLIENT: 'CLIENT',
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

export interface User {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  assignedBerthId?: string; // Optional: Only for CLIENT role, binds them to a specific berth
  clientName?: string; // Display name like "Genco Shipping"
}

export interface Stoppage {
  reason: string;
  duration: number; // in hours or decimal
}

export interface Hold {
  id: number; // 1 to 5 usually
  product: string; // "Gmop", "KKD+", "S/P"
  manifest: number; // Planejado
  accumulated: number; // Realizado
  balance: number; // Saldo
  status: 'completed' | 'working' | 'waiting';
}

export interface ShiftData {
  shift0713: number;
  shift1319: number;
  shift1901: number;
  shift0107: number;
}

export interface ProductTonnage {
  product: string;
  shifts: ShiftData;
  accumulatedDay: number; // Calculated (sum of shifts)
  accumulatedShip: number; // Manual input (Historical + Today)
}

export interface ClientCargo {
  exporter: string;
  product: string;
  manifested: number;
  accumulated: number; // "Az x Cliente" (Expedido)
  // Balance and % are calculated derived from these two
}

export interface LogEntry {
  description: string;
  start: string;
  end: string;
}

export interface ShiftLogs {
  date: string;
  shift1: LogEntry[]; // 1º Terno
  shift2: LogEntry[]; // 2º Terno
}

export interface Ship {
  name: string;
  etb: string; // Estimated Time of Berthing (Atracação)
  ets: string; // Estimated Time of Departure (Saída)
  manifest: number; // Kt
  accumulated: number; // Kt
  balance: number; // Kt
  progress: number; // %
  topStoppages: Stoppage[];
  holds?: Hold[]; // Array of holds detail
  tonnageList?: ProductTonnage[]; // Table: Volume by Draft Survey
  clientList?: ClientCargo[]; // New Table: Volume by Client
  shiftLogs?: ShiftLogs; // Logs de turno
}

export interface Berth {
  id: string;
  name: string;
  status: 'occupied' | 'stopped' | 'empty' | 'maintenance';
  ship: Ship | null;
}

export interface StorageSubUnit {
  id: string;
  name: string; // e.g., "Baia 01"
  current: number;
  capacity: number;
}

export interface StorageUnit {
  id: string;
  name: string;
  type: 'warehouse' | 'silo' | 'yard';
  current: number; // Total current (sum of subUnits if exists)
  capacity: number; // Total capacity
  percent: number;
  subUnits?: StorageSubUnit[]; // Optional: For Warehouses with bays
}

export interface KPI {
  volume: {
    budgeted: number;
    accumulated: number;
    trend: number;
  };
  performance: {
    realRate: number; // Prancha Real
    necRate: number; // Prancha NEC
    rhythm: number; // Ritmo Exc
  };
}

// --- LINE UP TYPES ---

export interface SubCargoLineUp {
  quantity: number;
  cargo: string;
  consignee: string;
}

export interface LineUpItem {
  id: string;
  berthId: string; // 'tgs-1-sul', 'tgs-1-norte', etc.
  vessel: string;
  category: string; // Handysize, Panamax
  eta: string; // Chegada
  etb: string; // Atracação
  etc: string; // Desatracação
  waitingDays: number;
  totalQuantity: number;
  draft: number; // Calado
  agent: string;
  status: 'Berthed' | 'Expected';
  subCargos: SubCargoLineUp[]; // Para detalhar múltiplos produtos/clientes
}

export interface PortData {
  lastUpdated: Date;
  users: User[]; // List of authorized users
  kpis: KPI;
  berths: Berth[];
  storage: StorageUnit[];
  lineUp: LineUpItem[]; // Novo campo
  aiSummary: string | null;
  isAiLoading: boolean;
}

export interface NavItem {
  label: string;
  id: string;
  icon: any;
  allowedRoles: UserRole[];
}
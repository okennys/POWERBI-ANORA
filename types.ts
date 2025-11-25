export interface RawRow {
  DATA: string;
  'Quantidade de apartamentos': string;
  'Prédio': string;
  'Região': string;
  'Noites vazias': string;
  'Noites vendidas': string;
  'Ocupação Mensal': string;
  'Ocupação Diária': string;
  'Receita por prédio': string;
  'Diária média': string;
  'Airbnb': string;
  'Booking': string;
  'Expedia': string;
  'WebReady': string;
  'Reserva Direta': string;
  'Prorrogação de Reserva': string;
  'LongStay'?: string;
  'Unknown'?: string;
  [key: string]: string | undefined;
}

export interface ProcessedRow {
  id: string;
  date: Date;
  dateString: string;
  building: string;
  region: string;
  
  // Direct Column Mappings
  emptyNights: number; // Col D
  soldNights: number;  // Col E
  occupancyMonthly: number; // Col F (Raw Percentage)
  revenue: number;     // Col H
  adrRaw: number;      // Col I
  
  // Channels (Cols J-Q)
  airbnb: number;
  booking: number;
  expedia: number;
  webReady: number;
  directReservation: number;
  extension: number;
  longStay: number;
  unknown: number;
}

export interface DashboardMetrics {
  totalRevenue: number;
  totalSoldNights: number;
  totalEmptyNights: number;
  occupancyRate: number;
  averageDailyRate: number;
}

export enum ChannelType {
  ALL = 'Todos',
  AIRBNB = 'Airbnb',
  BOOKING = 'Booking',
  EXPEDIA = 'Expedia',
  WEBREADY = 'WebReady',
  DIRECT = 'Reserva Direta',
  EXTENSION = 'Prorrogação de Reserva',
  LONGSTAY = 'LongStay',
  UNKNOWN = 'Unknown'
}
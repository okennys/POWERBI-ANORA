import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { ProcessedRow, ChannelType } from '../types';
import { formatNumber } from '../utils/parser';

interface ChartsSectionProps {
  snapshotData: ProcessedRow[]; // Latest data per building (for totals)
  historyData: ProcessedRow[];  // All history data (for trend line)
  selectedChannel: ChannelType;
  isExporting?: boolean; 
}

// Fixed Color Map to ensure consistency (Airbnb is always Pink, etc.)
const CHANNEL_COLORS: Record<string, string> = {
  [ChannelType.AIRBNB]: '#F41972', // Main Pink
  [ChannelType.BOOKING]: '#0071C2', // Booking Blue
  [ChannelType.EXPEDIA]: '#FFBB28', // Yellow
  [ChannelType.WEBREADY]: '#FF8042', // Orange
  [ChannelType.DIRECT]: '#8884d8', // Purple
  [ChannelType.EXTENSION]: '#00C49F', // Teal
  [ChannelType.LONGSTAY]: '#82ca9d', // Light Green
  [ChannelType.UNKNOWN]: '#6b7280', // Gray
};

const DEFAULT_COLORS = ['#F41972', '#1A1E49', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

export const ChartsSection: React.FC<ChartsSectionProps> = ({ 
  snapshotData, 
  historyData, 
  selectedChannel
}) => {

  // 1. Prepare Pie Chart Data based on Filter
  const channelTotals = snapshotData.reduce((acc, row) => {
    acc[ChannelType.AIRBNB] += (row.airbnb || 0);
    acc[ChannelType.BOOKING] += (row.booking || 0);
    acc[ChannelType.EXPEDIA] += (row.expedia || 0);
    acc[ChannelType.WEBREADY] += (row.webReady || 0);
    acc[ChannelType.DIRECT] += (row.directReservation || 0);
    acc[ChannelType.EXTENSION] += (row.extension || 0);
    acc[ChannelType.LONGSTAY] += (row.longStay || 0);
    acc[ChannelType.UNKNOWN] += (row.unknown || 0);
    return acc;
  }, {
    [ChannelType.AIRBNB]: 0,
    [ChannelType.BOOKING]: 0,
    [ChannelType.EXPEDIA]: 0,
    [ChannelType.WEBREADY]: 0,
    [ChannelType.DIRECT]: 0,
    [ChannelType.EXTENSION]: 0,
    [ChannelType.LONGSTAY]: 0,
    [ChannelType.UNKNOWN]: 0
  } as Record<string, number>);

  let pieData = [];

  // LOGIC: If "All" is selected, show distribution. If specific channel, show only that channel.
  if (selectedChannel === ChannelType.ALL) {
    pieData = Object.entries(channelTotals)
      .map(([name, value]) => ({ name, value: value as number }))
      .filter(item => item.value > 0);
  } else {
    // Show only the selected channel slice
    const val = channelTotals[selectedChannel] || 0;
    if (val > 0) {
      pieData = [{ name: selectedChannel, value: val }];
    }
  }

  // Calculate Total for the Side Panel
  const totalValue = pieData.reduce((acc, item) => acc + item.value, 0);

  // Helper to get color
  const getColor = (name: string, index: number) => {
    return CHANNEL_COLORS[name] || DEFAULT_COLORS[index % DEFAULT_COLORS.length];
  };

  // 2. Prepare Line Chart Data (Evolution of Sold Nights)
  interface TimelineItem {
    date: string;
    sortDate: number;
    soldNights: number;
  }

  const timelineMap = historyData.reduce((acc, row) => {
    if (!row.date) return acc;
    
    const dateKey = row.date.toLocaleDateString('pt-BR'); // DD/MM/YYYY
    
    if (!acc[dateKey]) {
      acc[dateKey] = { date: dateKey, sortDate: row.date.getTime(), soldNights: 0 };
    }
    
    // Determine what "value" to plot based on channel selection
    let valToAdd = 0;
    if (selectedChannel === ChannelType.ALL) {
      // If ALL, we use the Total Sold Nights column (Col E)
      valToAdd = row.soldNights; 
    } else {
      // If specific channel, we sum ONLY that channel's column
      switch (selectedChannel) {
        case ChannelType.AIRBNB: valToAdd = row.airbnb; break;
        case ChannelType.BOOKING: valToAdd = row.booking; break;
        case ChannelType.EXPEDIA: valToAdd = row.expedia; break;
        case ChannelType.WEBREADY: valToAdd = row.webReady; break;
        case ChannelType.DIRECT: valToAdd = row.directReservation; break;
        case ChannelType.EXTENSION: valToAdd = row.extension; break;
        case ChannelType.LONGSTAY: valToAdd = row.longStay; break;
        case ChannelType.UNKNOWN: valToAdd = row.unknown; break;
        default: valToAdd = row.soldNights;
      }
    }

    acc[dateKey].soldNights += valToAdd;
    return acc;
  }, {} as Record<string, TimelineItem>);

  const lineData = Object.values(timelineMap).sort((a: TimelineItem, b: TimelineItem) => a.sortDate - b.sortDate);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-[#F41972] rounded shadow-lg">
          <p className="text-[#1A1E49] font-bold text-sm">{label}</p>
          <p className="text-[#F41972] text-sm">
            {`Noites: ${new Intl.NumberFormat('pt-BR').format(payload[0].value)}`}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
      
      {/* LEFT: Pie Chart (Snapshot) */}
      <div className="bg-[#1A1E49] border border-[#F41972]/30 p-6 rounded-xl shadow-lg flex flex-col h-auto min-h-[350px]">
        <h3 className="text-white text-lg font-bold mb-4 w-full text-left border-l-4 border-[#F41972] pl-3">
          {selectedChannel === ChannelType.ALL ? "Ocupação por Canal (Retrato Atual)" : `Ocupação: ${selectedChannel}`}
        </h3>
        
        <div className="flex flex-row items-start w-full flex-grow">
          {/* Chart Area (Left - 60%) */}
          <div className="w-3/5 h-[300px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={selectedChannel === ChannelType.ALL ? 2 : 0}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getColor(entry.name, index)} stroke="rgba(255,255,255,0.1)" />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', color: '#1A1E49' }}
                  itemStyle={{ color: '#1A1E49', fontWeight: 'bold' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Info Panel (Right - 40%) - NO SCROLLBARS */}
          <div className="w-2/5 flex flex-col pl-6 border-l border-white/5 h-auto">
            
            {/* Totalizer Section */}
            <div className="mb-6 pt-4">
              <span className="text-gray-400 text-xs uppercase tracking-wider block mb-1">
                {selectedChannel === ChannelType.ALL ? 'Total Noites' : `Noites (${selectedChannel})`}
              </span>
              <span className="text-4xl font-extrabold text-white">
                {formatNumber(totalValue)}
              </span>
            </div>

            {/* Custom Legend - Pure vertical stack, no overflow hidden, no scroll */}
            <div className="flex flex-col gap-3 pr-2 pb-4">
              {pieData.map((entry, index) => (
                <div key={index} className="flex items-center gap-3 text-sm text-gray-300">
                  <div 
                    className="w-3 h-3 rounded-full flex-shrink-0" 
                    style={{ backgroundColor: getColor(entry.name, index) }}
                  ></div>
                  <div className="flex flex-col leading-none">
                    <span className="font-medium text-white">{entry.name}</span>
                    <span className="text-xs text-gray-500">{formatNumber(entry.value)}</span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>

      {/* RIGHT: Line Chart (History) */}
      <div className="bg-[#1A1E49] border border-[#F41972]/30 p-6 rounded-xl shadow-lg flex flex-col items-center">
        <h3 className="text-white text-lg font-bold mb-4 w-full text-left border-l-4 border-[#F41972] pl-3">
          {selectedChannel === ChannelType.ALL ? "Evolução de Noites Vendidas (Total)" : `Evolução: ${selectedChannel}`}
        </h3>
        <div className="w-full h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis 
                dataKey="date" 
                stroke="#ccc" 
                tick={{fill: '#ccc', fontSize: 10}} 
                tickMargin={10}
              />
              <YAxis 
                stroke="#ccc" 
                tick={{fill: '#ccc', fontSize: 10}} 
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="soldNights" 
                stroke="#F41972" 
                strokeWidth={3} 
                dot={{fill: '#F41972', stroke: '#fff', strokeWidth: 2, r: 4}}
                activeDot={{ r: 8, stroke: '#fff', strokeWidth: 2 }}
                animationDuration={1500}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
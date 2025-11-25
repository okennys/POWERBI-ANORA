import React from 'react';
import { ChannelType } from '../types';
import { Filter, MapPin, Building } from 'lucide-react';

interface FilterBarProps {
  regions: string[];
  buildings: string[];
  selectedRegion: string;
  selectedBuilding: string;
  selectedChannel: ChannelType;
  onRegionChange: (val: string) => void;
  onBuildingChange: (val: string) => void;
  onChannelChange: (val: ChannelType) => void;
  isExporting?: boolean;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  regions,
  buildings,
  selectedRegion,
  selectedBuilding,
  selectedChannel,
  onRegionChange,
  onBuildingChange,
  onChannelChange,
  isExporting = false,
}) => {
  return (
    <div className="bg-[#1A1E49] border-b border-[#F41972]/30 p-4 md:p-6 mb-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        
        {/* Title Section with Logo */}
        <div className="flex items-center gap-4 mb-2 md:mb-0">
          <img 
            src="https://raw.githubusercontent.com/okennys/anora-assets/618a1f790598b526b1ba5b4f4102de8dc7e98445/logo%20anora%20rosa.png" 
            alt="Anora Logo" 
            className="h-12 w-auto object-contain"
            referrerPolicy="no-referrer"
            crossOrigin="anonymous"
          />
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2">
            Power <span className="text-[#F41972]">BI</span>
          </h1>
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full md:w-auto">
          
          {/* Region */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MapPin className="h-4 w-4 text-[#F41972]" />
            </div>
            {isExporting ? (
              <div className="bg-white/10 border border-white/20 text-white text-sm rounded-lg block w-full pl-10 p-2.5">
                {selectedRegion === 'All' ? 'Todas Regiões' : selectedRegion}
              </div>
            ) : (
              <select
                value={selectedRegion}
                onChange={(e) => onRegionChange(e.target.value)}
                className="bg-white/10 border border-white/20 text-white text-sm rounded-lg focus:ring-[#F41972] focus:border-[#F41972] block w-full pl-10 p-2.5 appearance-none cursor-pointer"
              >
                <option value="All" className="text-black">Todas Regiões</option>
                {regions.map((r) => (
                  <option key={r} value={r} className="text-black">{r}</option>
                ))}
              </select>
            )}
          </div>

          {/* Building */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Building className="h-4 w-4 text-[#F41972]" />
            </div>
            {isExporting ? (
              <div className="bg-white/10 border border-white/20 text-white text-sm rounded-lg block w-full pl-10 p-2.5">
                {selectedBuilding === 'All' ? 'Todos Prédios' : selectedBuilding}
              </div>
            ) : (
              <select
                value={selectedBuilding}
                onChange={(e) => onBuildingChange(e.target.value)}
                className="bg-white/10 border border-white/20 text-white text-sm rounded-lg focus:ring-[#F41972] focus:border-[#F41972] block w-full pl-10 p-2.5 appearance-none cursor-pointer"
              >
                <option value="All" className="text-black">Todos Prédios</option>
                {buildings.map((b) => (
                  <option key={b} value={b} className="text-black">{b}</option>
                ))}
              </select>
            )}
          </div>

          {/* Channel */}
          <div className="relative">
             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Filter className="h-4 w-4 text-[#F41972]" />
            </div>
            {isExporting ? (
              <div className="bg-white/10 border border-white/20 text-white text-sm rounded-lg block w-full pl-10 p-2.5">
                {selectedChannel}
              </div>
            ) : (
              <select
                value={selectedChannel}
                onChange={(e) => onChannelChange(e.target.value as ChannelType)}
                className="bg-white/10 border border-white/20 text-white text-sm rounded-lg focus:ring-[#F41972] focus:border-[#F41972] block w-full pl-10 p-2.5 appearance-none cursor-pointer"
              >
                {Object.values(ChannelType).map((c) => (
                  <option key={c} value={c} className="text-black">{c}</option>
                ))}
              </select>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
import React from 'react';

interface KPICardProps {
  title: string;
  value: string;
  subValue?: string;
  icon?: React.ReactNode;
}

export const KPICard: React.FC<KPICardProps> = ({ title, value, subValue, icon }) => {
  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-[#F41972] transition-transform hover:scale-105 flex flex-col justify-between h-full">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-[#1A1E49] text-sm font-bold uppercase tracking-wider">{title}</h3>
        {icon && <div className="text-[#F41972]">{icon}</div>}
      </div>
      <div className="flex flex-col pb-1">
        {/* Removed 'truncate', added leading-normal and padding-bottom to prevent font clipping */}
        <span className="text-3xl font-extrabold text-[#F41972] leading-normal break-words" title={value}>
          {value}
        </span>
        {subValue && (
          <span className="text-xs text-gray-500 mt-1 font-medium">
            {subValue}
          </span>
        )}
      </div>
    </div>
  );
};
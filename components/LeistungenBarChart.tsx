import React from 'react';
import { formatPercent, formatPercentPoints } from '../utils/formatters.ts';

interface LeistungDataItem {
    label: string;
    value_pct: number;
    delta_pp: number;
    detail_current?: string;
    detail_ref?: string;
    tooltip?: string;
    n_current?: number;
    n_ref?: number;
    smallSampleWarning?: boolean;
}

interface LeistungenBarChartProps {
    data: LeistungDataItem[];
}

export const LeistungenBarChart: React.FC<LeistungenBarChartProps> = ({ data }) => {
    if (!data || data.length === 0) {
        return <p className="text-text-secondary p-4 text-center italic text-xs">Keine Daten in diesem Segment verfügbar.</p>;
    }
    
    const maxValue = Math.max(...data.map(item => item.value_pct), 0);
    
    return (
        <div className="space-y-3 pt-1">
            {data.map((item) => {
                const isActive = item.value_pct > 0;
                const barWidth = maxValue > 0 ? (item.value_pct / maxValue) * 100 : 0;
                const deltaColor = item.delta_pp > 0.05 ? 'text-green-600' : item.delta_pp < -0.05 ? 'text-red-600' : 'text-gray-400';
                
                const formattedDelta = Math.abs(item.delta_pp) < 0.0001 
                    ? '±0,0' 
                    : formatPercentPoints(item.delta_pp).replace(' pp', '');
                
                const dataBasisTooltip = (item.n_current !== undefined && item.n_ref !== undefined)
                    ? `${item.n_current} Vergaben (aktuell) vs. ${item.n_ref} (Vorperiode)`
                    : 'Veränderung in Prozentpunkten';

                // Logic relies strictly on the schema/prop passed down
                const isSmallSample = item.smallSampleWarning === true;
                
                // Merge warning into the main tooltip
                const fullTooltip = isSmallSample 
                    ? `${dataBasisTooltip} – ⚠️ Achtung: Geringe Datenbasis!` 
                    : dataBasisTooltip;

                return (
                    <div key={item.label} className={`group ${!isActive ? 'opacity-40' : ''}`}>
                        <div className="flex justify-between items-center mb-1">
                            <div className="flex items-center max-w-[75%]">
                                <p 
                                    className={`text-[11px] font-bold text-text-primary truncate ${item.tooltip ? 'cursor-help border-b border-dotted border-gray-400' : ''}`}
                                    title={item.tooltip}
                                >
                                    {item.label}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <p className="text-[11px] font-black text-text-primary tabular-nums">{formatPercent(item.value_pct / 100)}</p>
                                {isActive && (
                                    <span 
                                        className={`text-[9px] font-black px-1 py-0.5 rounded bg-gray-50 border border-gray-100 ${deltaColor} cursor-help flex items-center`}
                                        title={fullTooltip}
                                    >
                                        {formattedDelta}
                                        {isSmallSample && (
                                            <svg 
                                                xmlns="http://www.w3.org/2000/svg" 
                                                className="h-2.5 w-2.5 ml-1 text-amber-500 flex-shrink-0" 
                                                viewBox="0 0 20 20" 
                                                fill="currentColor"
                                            >
                                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                            </svg>
                                        )}
                                    </span>
                                )}
                            </div>
                        </div>
                         <div className="w-full bg-gray-50 rounded-full h-1.5 overflow-hidden border border-gray-100/50">
                            <div
                                className={`${isActive ? 'bg-brand-orange' : 'bg-gray-200'} h-full rounded-full transition-all duration-1000 ease-out`}
                                style={{ width: `${Math.max(barWidth, isActive ? 1 : 0)}%` }}
                            ></div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

import React from 'react';
import { formatPercent } from '../utils/formatters.ts';

interface DonutSegment {
    label: string;
    value_pct: number; // 0-100
    color: string;
}

interface SimpleDonutChartProps {
    data: DonutSegment[];
    centerLabel?: string;
    subLabel?: string;
}

export const SimpleDonutChart: React.FC<SimpleDonutChartProps> = ({ data, centerLabel, subLabel }) => {
    // Calculate circumference steps for the conic gradient
    let currentAngle = 0;
    const gradientParts = data.map(item => {
        const start = currentAngle;
        const extent = (item.value_pct / 100) * 360;
        currentAngle += extent;
        return `${item.color} ${start}deg ${currentAngle}deg`;
    }).join(', ');

    const finalGradient = `conic-gradient(${gradientParts})`;

    return (
        <div className="flex flex-col items-center">
            <div className="relative w-40 h-40 rounded-full flex items-center justify-center shadow-inner mb-4" style={{ background: finalGradient }}>
                <div className="absolute w-28 h-28 bg-white rounded-full flex flex-col items-center justify-center shadow-sm">
                    <span className="text-2xl font-black text-text-primary">{centerLabel || formatPercent(data[0].value_pct / 100)}</span>
                    {subLabel && <span className="text-[10px] text-text-secondary uppercase font-bold tracking-wider mt-1">{subLabel}</span>}
                </div>
            </div>
            <div className="flex flex-wrap justify-center gap-3 w-full">
                {data.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></div>
                        <span className="text-xs font-medium text-text-secondary">{item.label} <span className="text-text-primary font-bold">({formatPercent(item.value_pct / 100)})</span></span>
                    </div>
                ))}
            </div>
        </div>
    );
};

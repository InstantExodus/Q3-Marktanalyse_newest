
import React from 'react';
import { formatPercentPoints } from '../utils/formatters.ts';

interface BenchmarkItem {
    title: string;
    delta_vs_benchmark_pp: number;
    focus_delta_pp: number;
    benchmark_delta_pp: number;
    confidence: 'hoch' | 'mittel' | 'niedrig' | string;
    evidence: any;
}

interface BenchmarkListProps {
    items: BenchmarkItem[];
}

const ConfidencePill: React.FC<{ confidence?: string }> = ({ confidence }) => {
    if (!confidence) return null;
    const styles = {
        hoch: 'text-green-700 bg-green-50 border-green-100',
        mittel: 'text-yellow-700 bg-yellow-50 border-yellow-100',
        niedrig: 'text-red-700 bg-red-50 border-red-100',
    };
    const style = styles[confidence as keyof typeof styles] || 'text-gray-600 bg-gray-50 border-gray-200';
    return (
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ml-auto ${style}`}>
            Datenbasis: {confidence.charAt(0).toUpperCase() + confidence.slice(1)}
        </span>
    );
};

// Helper to determine meaningful labels based on the data title structure
const parseContext = (title: string) => {
    if (!title) {
        return { subject: 'Unbekannt', labelLeft: 'Fokus', labelRight: 'Benchmark', isSpecific: false };
    }

    // Default fallback
    let subject = title;
    let labelLeft = "Veränderung im Segment";
    let labelRight = "Markt-Schnitt";
    let isSpecific = false;

    // Check for "Category – Subject" pattern (e.g., "Branche – Bildung")
    const separator = title.includes(' – ') ? ' – ' : (title.includes(' - ') ? ' - ' : null);

    if (separator) {
        const parts = title.split(separator);
        const prefix = parts[0].trim();
        const content = parts.slice(1).join(separator).trim();

        if (prefix === 'Branche') {
            subject = content;
            labelLeft = `Trend in ${content}`; // e.g. "Trend in Bildung..."
            labelRight = "Ø Alle Branchen";
            isSpecific = true;
        } else if (prefix === 'Region') {
            subject = content;
            labelLeft = `Trend in ${content}`;
            labelRight = "Ø Alle Regionen";
            isSpecific = true;
        } else if (prefix === 'Primär') {
            subject = content;
            labelLeft = "Trend in Primär-KI";
            labelRight = "Ø Gesamtmarkt";
            isSpecific = true;
        } else if (prefix === 'Rahmenverträge') {
            subject = content;
            labelLeft = "Trend in Rahmenverträgen";
            labelRight = "Ø Nicht-RV / Markt";
            isSpecific = true;
        } else {
            // Generic case: "Gesundheitswesen – Training"
            // Assuming Part 1 is the Segment, Part 2 is the Topic
            subject = content; // The Topic is the subject displayed
            labelLeft = `Trend in ${prefix}`; // "Trend in Gesundheitswesen"
            labelRight = "Ø Gesamtmarkt";
            isSpecific = true;
        }
    }

    return { subject, labelLeft, labelRight, isSpecific };
};

export const BenchmarkList: React.FC<BenchmarkListProps> = ({ items }) => {
    if (!items || items.length === 0) {
        return <p className="text-text-secondary">Keine signifikanten Abweichungen gefunden.</p>;
    }
    
    return (
        <div className="space-y-4">
            {items.map((item, index) => {
                const { subject, labelLeft, labelRight } = parseContext(item.title);
                
                const isPositive = item.delta_vs_benchmark_pp > 0;
                
                // Styles for the Result Box
                const boxStyles = isPositive 
                    ? 'bg-green-50 text-green-800 border-green-100' 
                    : 'bg-red-50 text-red-800 border-red-100';
                
                const resultLabel = isPositive ? 'Outperformance' : 'Underperformance';
                // formatPercentPoints already includes the sign (+/-)
                
                return (
                    <div key={index} className="bg-white rounded-xl border border-gray-100 shadow-sm p-0 overflow-hidden flex flex-col sm:flex-row">
                        
                        {/* Main Content Area */}
                        <div className="flex-1 p-5 pb-4 sm:pb-5">
                            <div className="flex items-start justify-between mb-4">
                                <h4 className="font-bold text-text-primary text-base leading-snug pr-4">{subject}</h4>
                                <div className="sm:hidden">
                                     <ConfidencePill confidence={item.confidence} />
                                </div>
                            </div>

                            <div className="flex items-start gap-6">
                                {/* Segment Value */}
                                <div className="flex-1 min-w-0">
                                    <div className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mb-0.5 leading-tight" title={labelLeft}>
                                        {labelLeft}
                                    </div>
                                    <div className="text-xl font-bold text-text-primary">
                                        {formatPercentPoints(item.focus_delta_pp)}
                                    </div>
                                </div>

                                {/* Divider */}
                                <div className="h-10 w-px bg-gray-200 self-center"></div>

                                {/* Market Value */}
                                <div className="flex-1 min-w-0">
                                    <div className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold mb-0.5 leading-tight" title={labelRight}>
                                        {labelRight}
                                    </div>
                                    <div className="text-lg font-medium text-gray-500">
                                        {formatPercentPoints(item.benchmark_delta_pp)}
                                    </div>
                                </div>
                            </div>
                            
                            <div className="hidden sm:block mt-3">
                                 <ConfidencePill confidence={item.confidence} />
                            </div>
                        </div>

                        {/* Result / Highlight Box (Right Side) */}
                        <div className={`sm:w-36 p-4 flex flex-col justify-center items-center border-t sm:border-t-0 sm:border-l ${boxStyles}`}>
                            <span className="text-[9px] uppercase font-bold tracking-wider opacity-70 mb-1">{resultLabel}</span>
                            <span className="text-2xl font-bold leading-none">
                                {formatPercentPoints(item.delta_vs_benchmark_pp)}
                            </span>
                             <span className="text-[10px] mt-1 opacity-80">vs. Markt</span>
                        </div>

                    </div>
                );
            })}
        </div>
    );
};

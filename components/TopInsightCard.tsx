
import React, { useState, useRef, useEffect } from 'react';
import type { TopInsight, DeltaView } from '../types.ts';
import { formatPercent, formatPercentPoints, formatCurrency, formatNumber } from '../utils/formatters.ts';
import { LeistungenBarChart } from './LeistungenBarChart.tsx';
import { BenchmarkList } from './BenchmarkList.tsx';
import { DumbbellChart } from './DumbbellChart.tsx';
import { SimpleBarChart } from './SimpleBarChart.tsx';
import { SimpleDonutChart } from './SimpleDonutChart.tsx';

// --- HELPER COMPONENTS ---

const ConfidencePill: React.FC<{ level?: string }> = ({ level }) => {
    if (!level) return null;
    const colors: { [key: string]: string } = {
        'hoch': 'bg-emerald-50 text-emerald-800 border-emerald-200',
        'mittel': 'bg-yellow-50 text-yellow-800 border-yellow-200',
        'niedrig': 'bg-orange-50 text-orange-800 border-orange-200',
        'sehr_niedrig': 'bg-red-50 text-red-800 border-red-200',
        'keine_daten': 'bg-gray-50 text-gray-500 border-gray-200',
    };
    const labels: { [key: string]: string } = {
        'hoch': 'High Conf.',
        'mittel': 'Mid Conf.',
        'niedrig': 'Low Conf.',
        'sehr_niedrig': 'Very Low Conf.',
        'keine_daten': 'No Data',
    };
    
    return (
        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${colors[level] || colors['keine_daten']}`}>
            {labels[level] || level}
        </span>
    );
};

const ProvenancePill: React.FC<{ type: TopInsight['provenance'] }> = ({ type }) => {
    if (!type) return null;
    const styles: { [key in TopInsight['provenance']]: string } = {
        'faktisch': 'bg-emerald-50 text-emerald-700 border border-emerald-100/50',
        'geparst': 'bg-blue-50 text-blue-700 border border-blue-100/50',
        'klassifiziert': 'bg-amber-50 text-amber-700 border border-amber-100/50',
        'teilweise_klassifiziert': 'bg-indigo-50 text-indigo-700 border border-indigo-100/50',
        'semantik': 'bg-purple-50 text-purple-700 border border-purple-100/50',
    };
    const label = type.replace('_', ' ');
    const capitalizedType = label.charAt(0).toUpperCase() + label.slice(1);
    return <span className={`text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded shadow-sm ${styles[type] || styles['klassifiziert']}`}>{capitalizedType}</span>;
};

const SectionTitle: React.FC<{ title: string }> = ({ title }) => (
    <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">{title}</h5>
);

// --- SPECIFIC VISUALIZERS ---

const BenchmarkWinnersLosersView: React.FC<{ data: any }> = ({ data }) => {
    // Determine source array based on structure (standard benchmark or sectoral BD view)
    // Sectoral BD view uses 'winners' and 'losers' arrays directly in detailData, 
    // while standard benchmark uses 'items' with 'type' property.
    let winners = [];
    let losers = [];

    if (data.winners && data.losers) {
        winners = data.winners;
        losers = data.losers;
    } else if (data.items) {
        winners = data.items.filter((i: any) => i.type === 'winner');
        losers = data.items.filter((i: any) => i.type === 'loser');
    }

    // Helper to determine context from title string (e.g. "Region - Bayern")
    const getContext = (title: string, item: any) => {
        if (item.benchmark_pp !== undefined) {
             // Standard benchmark view
             if (!title) return { label: 'Durchschnitt', short: 'Ø' };
             if (title.startsWith('Region')) return { label: 'Regionaler Durchschnitt', short: 'Regio-Ø' };
             if (title.startsWith('Branche')) return { label: 'Branchen-Durchschnitt', short: 'Branchen-Ø' };
             return { label: 'Marktdurchschnitt', short: 'Markt-Ø' };
        }
        return { label: 'Vorperiode', short: 'Ref' };
    };

    const renderItem = (item: any) => {
        // Normalize fields
        const displayTitle = item.label || (item.title ? item.title.replace(/^(Region|Branche) – /, '') : 'Unbekannt');
        // Handle different delta keys
        const val = item.delta_vs_benchmark_pp !== undefined ? item.delta_vs_benchmark_pp : (item.delta_pp !== undefined ? item.delta_pp : 0);
        
        const context = getContext(item.title, item);
        
        const absVal = Math.abs(val);
        // Normalize bar width: max 50pp = 100% width
        const width = Math.min((absVal / 50) * 100, 100);
        
        // BD Sectoral view logic: winners are positive delta, losers are negative
        const isWinner = val > 0;
        const barColor = isWinner ? 'bg-emerald-500' : 'bg-red-500';
        const textColor = isWinner ? 'text-emerald-700' : 'text-red-700';
        
        // Ensure + sign is shown for clarity in comparison context
        const formattedVal = (val > 0 ? '+' : '') + formatPercentPoints(val).replace('+', '');

        // Comprehensive tooltip content
        const shareCurrent = item.quote_current ?? item.share_current;
        const benchmarkVal = item.benchmark_pp;
        
        const tooltipText = [
            `${displayTitle}`,
            shareCurrent !== undefined ? `Anteil: ${formatPercent(shareCurrent/100)}` : '',
            `Veränderung: ${formatPercentPoints(item.delta_pp || val)}`,
            benchmarkVal !== undefined ? `Benchmark (${context.short}): ${formatPercentPoints(benchmarkVal)}` : '',
            item.n_current ? `(n=${item.n_current})` : ''
        ].filter(Boolean).join('\n');

        return (
            <div className="mb-5 last:mb-0">
                <div className="flex justify-between items-end mb-1.5">
                    <div className="text-[11px] font-bold text-text-primary truncate pr-2 flex-1" title={item.title || item.label}>
                        {displayTitle}
                    </div>
                    {/* Combined tooltip on the value container */}
                    <div 
                        className={`text-[10px] font-bold ${textColor} whitespace-nowrap cursor-help border-b border-dotted ${isWinner ? 'border-emerald-300' : 'border-red-300'}`}
                        title={tooltipText}
                    >
                        {formattedVal} {benchmarkVal !== undefined ? `vs. ${context.short}` : ''}
                        {item.smallSampleWarning && (
                            <span className="ml-1 text-amber-500 font-bold">*</span>
                        )}
                    </div>
                </div>
                
                {/* Bar track */}
                <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden flex mb-1.5">
                     <div className={`h-full rounded-full transition-all duration-700 ease-out ${barColor}`} style={{ width: `${width}%` }}></div>
                </div>
                
                {/* Simplified Meta Info to reduce clutter */}
                <div className="flex justify-between text-[9px] text-text-secondary opacity-70">
                    {shareCurrent !== undefined && (
                        <span title={`Aktueller Anteil: ${formatPercent(shareCurrent/100)}`}>
                            Anteil: {formatPercent(shareCurrent/100)}
                        </span>
                    )}
                    {(item.n_current !== undefined) && (
                        <span>n={item.n_current}</span>
                    )}
                </div>
            </div>
        )
    };

    return (
        <div className="space-y-6">
            {/* Methodik Disclaimer only if relevant keys exist */}
            {data.benchmarks && (
                <div className="bg-blue-50/40 border border-blue-100/60 rounded-lg p-3 text-[10px] text-text-secondary leading-relaxed">
                    <strong className="text-blue-900 block mb-1">Über diese Analyse:</strong>
                    Dargestellt ist, wie viel stärker oder schwächer sich der Anteil in einer Region/Branche im Vergleich zum jeweiligen Durchschnitt entwickelt hat.
                </div>
            )}

            {/* Header Stats */}
            {data.total && data.benchmarks && (
                <div className="bg-gray-50/80 rounded-lg p-3 border border-gray-100 text-[10px]">
                    <div className="flex justify-between items-center font-bold text-text-primary mb-2 border-b border-gray-200 pb-2">
                        <span>Quote (Gesamtmarkt):</span>
                        <div className="text-right">
                            <span className="block text-sm">{formatPercent(data.total.quote_current/100)}</span>
                        </div>
                    </div>
                    <div className="text-text-secondary flex justify-between gap-3 pt-1">
                        <span title="Durchschnittliche Veränderung über alle Branchen">Ø Branchen: <span className="font-medium text-text-primary">{formatPercentPoints(data.benchmarks.branchen)}</span></span>
                        <span title="Durchschnittliche Veränderung über alle Regionen">Ø Regionen: <span className="font-medium text-text-primary">{formatPercentPoints(data.benchmarks.regionen)}</span></span>
                    </div>
                </div>
            )}

            {/* Winners */}
            {winners.length > 0 && (
                <div>
                    <h6 className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mb-3 border-b border-emerald-100 pb-1 flex items-center">
                        <span className="bg-emerald-100 text-emerald-700 rounded px-1 mr-1.5 font-bold">↑</span>
                        Gewinner / Outperformer
                    </h6>
                    {winners.map((item: any, idx: number) => <React.Fragment key={idx}>{renderItem(item)}</React.Fragment>)}
                </div>
            )}

            {/* Losers */}
            {losers.length > 0 && (
                <div>
                    <h6 className="text-[9px] font-black text-red-600 uppercase tracking-widest mb-3 border-b border-red-100 pb-1 flex items-center">
                        <span className="bg-red-100 text-red-700 rounded px-1 mr-1.5 font-bold">↓</span>
                        Verlierer / Underperformer
                    </h6>
                    {losers.map((item: any, idx: number) => <React.Fragment key={idx}>{renderItem(item)}</React.Fragment>)}
                </div>
            )}
        </div>
    );
};

const ProjectDimensionsView: React.FC<{ data: any }> = ({ data }) => {
    if (!data.dimensions) return null;
    const { volume, duration } = data.dimensions;
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4">
                <SectionTitle title="Auftragsvolumen (Median)" />
                <div className="text-2xl font-bold text-text-primary mb-1">{formatCurrency(volume.current)}</div>
                <div className="text-xs text-text-secondary">Ref: {formatCurrency(volume.ref)}</div>
                {volume.quote_note && (
                    <div className="mt-3 p-2 bg-yellow-50 text-yellow-800 text-[10px] rounded border border-yellow-100">
                        ⚠️ {volume.quote_note} ({volume.quote_current}% Quote)
                    </div>
                )}
            </div>
            <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4">
                <SectionTitle title="Laufzeit (Median)" />
                <div className="flex items-baseline gap-1 mb-1">
                    <span className="text-2xl font-bold text-brand-orange">{duration.current}</span>
                    <span className="text-sm font-medium text-text-secondary">{duration.unit}</span>
                </div>
                <div className="text-xs text-text-secondary">Ref: {duration.ref} {duration.unit}</div>
            </div>
        </div>
    );
};

const FrameworkAnalysisView: React.FC<{ data: any }> = ({ data }) => {
    const { frameworkShare, lotsAnalysis } = data;
    return (
        <div className="space-y-6">
            <div>
                <SectionTitle title="Anteil Rahmenverträge" />
                <SimpleBarChart data={frameworkShare.barData} valueType="share" />
            </div>
            {lotsAnalysis && (
                <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4">
                    <div className="flex justify-between items-start mb-2">
                         <h6 className="text-sm font-bold text-blue-900">{lotsAnalysis.title}</h6>
                         <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${lotsAnalysis.delta > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                            {lotsAnalysis.delta > 0 ? '+' : ''}{lotsAnalysis.delta}
                         </span>
                    </div>
                    <div className="flex items-end gap-4">
                        <div>
                            <div className="text-2xl font-bold text-blue-900">{lotsAnalysis.current.avgLots}</div>
                            <div className="text-[10px] text-blue-700/60">{lotsAnalysis.current.period} (n={lotsAnalysis.current.n_with_lots})</div>
                        </div>
                         <div className="h-8 w-px bg-blue-200"></div>
                        <div>
                            <div className="text-xl font-semibold text-blue-900/50">{lotsAnalysis.previous.avgLots}</div>
                            <div className="text-[10px] text-blue-700/40">{lotsAnalysis.previous.period}</div>
                        </div>
                    </div>
                    <p className="mt-3 text-xs text-blue-800 leading-relaxed">{lotsAnalysis.interpretation}</p>
                </div>
            )}
        </div>
    );
};

const TopClientsView: React.FC<{ data: any }> = ({ data }) => {
    const volumeItems = data.topByVolume?.items || [];

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                     <SectionTitle title={data.topByCount?.title || "Top nach Anzahl"} />
                     <ul className="space-y-2">
                        {data.topByCount?.items?.map((item: any, idx: number) => (
                            <li key={idx} className="flex justify-between items-center text-xs p-2 bg-gray-50 rounded border border-gray-100">
                                <div className="flex items-center gap-2 overflow-hidden">
                                    <span className="font-mono text-gray-400 w-4">{item.rank}.</span>
                                    <span className="font-medium text-text-primary truncate" title={item.name}>{item.name}</span>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    <span className="font-bold">{item.count}</span>
                                    {item.delta_vs_ref !== undefined && (
                                        <span className={`text-[9px] px-1 rounded ${item.delta_vs_ref > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {item.delta_vs_ref > 0 ? '+' : ''}{item.delta_vs_ref}
                                        </span>
                                    )}
                                </div>
                            </li>
                        ))}
                     </ul>
                </div>
                <div>
                    <SectionTitle title={data.topByVolume?.title || "Top nach Volumen"} />
                    {data.topByVolume?.dataQualityNote && (
                         <div className="mb-2 text-[9px] text-orange-600 bg-orange-50 px-2 py-1 rounded border border-orange-100">
                            {data.topByVolume.dataQualityNote}
                         </div>
                    )}
                    {volumeItems.length > 0 ? (
                        <ul className="space-y-2">
                            {volumeItems.map((item: any, idx: number) => (
                                <li key={idx} className="flex justify-between items-center text-xs p-2 bg-gray-50 rounded border border-gray-100">
                                    <span className="truncate flex-1 mr-2" title={item.name}>{item.name}</span>
                                    <span className="font-bold text-text-primary whitespace-nowrap">{formatCurrency(item.total_volume_mio * 1000000)}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="text-[10px] text-gray-400 italic p-3 text-center bg-gray-50/50 rounded border border-gray-100/50">
                            Keine Volumenangaben für diesen Zeitraum verfügbar.
                        </div>
                    )}
                </div>
            </div>
            
            {data.dynamics && (
                <div className="border-t border-gray-100 pt-6">
                    <SectionTitle title={data.dynamics.title} />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                             <h6 className="text-xs font-bold text-green-700 mb-2 uppercase tracking-wide">Winners 🚀</h6>
                             {data.dynamics.winners?.items?.map((item: any, i: number) => (
                                 <div key={i} className="flex justify-between text-[11px] py-1 border-b border-gray-50">
                                    <span className="truncate">{item.name}</span>
                                    <span className="font-bold text-green-600">+{item.delta}</span>
                                 </div>
                             ))}
                        </div>
                        <div>
                             <h6 className="text-xs font-bold text-red-700 mb-2 uppercase tracking-wide">Losers 📉</h6>
                             {data.dynamics.losers?.items?.map((item: any, i: number) => (
                                 <div key={i} className="flex justify-between text-[11px] py-1 border-b border-gray-50">
                                    <span className="truncate">{item.name}</span>
                                    <span className="font-bold text-red-600">{item.delta}</span>
                                 </div>
                             ))}
                        </div>
                    </div>
                </div>
            )}
            
            {data.concentration && (
                <div className="bg-brand-orange/5 rounded-xl p-4 flex items-center justify-between">
                    <div>
                        <h6 className="text-xs font-bold text-brand-orange uppercase tracking-wide">{data.concentration.title}</h6>
                        <p className="text-[10px] text-text-secondary mt-1 max-w-xs">{data.concentration.interpretation}</p>
                    </div>
                     <div className="text-right">
                        <div className="text-2xl font-black text-brand-orange">{data.concentration.top5_share_current}%</div>
                        <div className="text-[9px] text-brand-orange/60">Top 5 Share ({data.concentration.delta_pp > 0 ? '+' : ''}{data.concentration.delta_pp} pp)</div>
                     </div>
                </div>
            )}
        </div>
    );
};

const RegionAnalysisView: React.FC<{ data: any }> = ({ data }) => {
    // Determine data source: bars (new schema) or allRegions (legacy)
    const items = data.bars || data.allRegions;

    return (
        <div className="space-y-8">
            {/* Main Bar Chart */}
            <div>
                <SectionTitle title="Alle Regionen (Detail)" />
                {items && (
                    <LeistungenBarChart 
                        data={items.map((item: any) => ({
                            label: item.label,
                            value_pct: item.value_pct,
                            delta_pp: item.delta_pp,
                            n_current: item.n_current,
                            n_ref: item.n_ref,
                            // Strict schema mapping: Only warn if schema explicitly says low confidence or sets the flag.
                            smallSampleWarning: item.smallSampleWarning || item.confidence === 'niedrig' || item.confidence === 'sehr_niedrig'
                        }))} 
                    />
                )}
                {data.tooltipHint && (
                     <div className="text-[10px] text-center text-text-secondary italic mt-2 bg-gray-50/50 py-1 rounded border border-gray-100/50">
                         💡 {data.tooltipHint}
                     </div>
                 )}
            </div>

            {/* Exclusive / Inactive Groups */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.periodExclusive?.onlyInCurrent && (
                    <div className="bg-green-50 p-3 rounded-lg border border-green-100">
                        <h6 className="text-[10px] font-bold text-green-800 uppercase mb-2">{data.periodExclusive.onlyInCurrent.label}</h6>
                         <div className="flex flex-wrap gap-1">
                            {data.periodExclusive.onlyInCurrent.regions.map((r:string) => (
                                <span key={r} className="px-1.5 py-0.5 bg-white text-green-700 text-[10px] rounded border border-green-200 shadow-sm">{r}</span>
                            ))}
                         </div>
                    </div>
                )}
                 {data.periodExclusive?.onlyInPrevious && (
                    <div className="bg-gray-100 p-3 rounded-lg border border-gray-200">
                        <h6 className="text-[10px] font-bold text-gray-600 uppercase mb-2">{data.periodExclusive.onlyInPrevious.label}</h6>
                         <div className="flex flex-wrap gap-1">
                            {data.periodExclusive.onlyInPrevious.regions.map((r:string) => (
                                <span key={r} className="px-1.5 py-0.5 bg-white text-gray-500 text-[10px] rounded border border-gray-300 shadow-sm line-through decoration-gray-400">{r}</span>
                            ))}
                         </div>
                    </div>
                )}
            </div>

            {/* Completely Inactive Regions (0 in both periods) */}
            {data.inactiveRegions && (
                <div className="bg-gray-50/50 p-3 rounded-lg border border-gray-100/80 text-center">
                    <h6 className="text-[10px] font-bold text-gray-400 uppercase mb-2">
                        {data.inactiveRegions.title || "Inaktiv in beiden Perioden"}
                    </h6>
                    <div className="flex flex-wrap justify-center gap-1">
                        {data.inactiveRegions.regions.map((r: string) => (
                            <span key={r} className="px-1.5 py-0.5 bg-white text-gray-400 text-[10px] rounded border border-gray-200 shadow-sm">
                                {r}
                            </span>
                        ))}
                    </div>
                    {data.inactiveRegions.interpretation && (
                        <p className="text-[9px] text-gray-400 mt-2 italic">{data.inactiveRegions.interpretation}</p>
                    )}
                </div>
            )}

            {/* Movers */}
            {data.topMovers && (
                <div className="border-t border-gray-100 pt-4">
                    <SectionTitle title="Dynamik" />
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                             <span className="text-[10px] font-bold text-green-600 block mb-2">Winners (pp)</span>
                             {data.topMovers.winners?.map((w: any, i:number) => (
                                 <div key={i} className="flex justify-between text-xs mb-1">
                                     <span>{w.label}</span>
                                     <span className="font-bold text-green-600">+{w.delta_pp} pp</span>
                                 </div>
                             ))}
                        </div>
                        <div>
                             <span className="text-[10px] font-bold text-red-600 block mb-2">Losers (pp)</span>
                             {data.topMovers.losers?.map((w: any, i:number) => (
                                 <div key={i} className="flex justify-between text-xs mb-1">
                                     <span>{w.label}</span>
                                     <span className="font-bold text-red-600">{w.delta_pp} pp</span>
                                 </div>
                             ))}
                        </div>
                    </div>
                </div>
            )}
            
            {data.dataQualityNote && (
                <div className="pt-2 border-t border-gray-100 text-[10px] text-gray-400 italic text-center">
                    {data.dataQualityNote}
                </div>
            )}
        </div>
    );
};

const BranchAnalysisView: React.FC<{ data: any }> = ({ data }) => {
    return (
        <div className="space-y-6">
            <div>
                <SectionTitle title="Top 10 Branchen" />
                <LeistungenBarChart 
                    data={data.bars.map((b: any) => ({ 
                        ...b, 
                        value_pct: b.value_pct,
                        // Strict schema mapping: Only warn if schema explicitly says low confidence or sets the flag.
                        smallSampleWarning: b.smallSampleWarning || b.confidence === 'niedrig' || b.confidence === 'sehr_niedrig'
                    }))} 
                />
                {data.tooltipHint && (
                     <div className="text-[10px] text-center text-text-secondary italic mt-2 bg-gray-50/50 py-1 rounded border border-gray-100/50">
                         💡 {data.tooltipHint}
                     </div>
                 )}
            </div>
             {data.topMovers && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <div>
                         <h6 className="text-[11px] font-bold text-green-700 mb-2">Wachstumstreiber</h6>
                         <ul className="space-y-2">
                            {data.topMovers.winners?.map((w: any, i: number) => (
                                <li key={i} className="text-[10px]">
                                    <div className="flex justify-between font-bold">
                                        <span>{w.label}</span>
                                        <span className="text-green-600">+{w.delta_pp} pp</span>
                                    </div>
                                    <p className="text-text-secondary leading-tight mt-0.5">{w.interpretation}</p>
                                </li>
                            ))}
                         </ul>
                    </div>
                     <div>
                         <h6 className="text-[11px] font-bold text-red-700 mb-2">Rückläufig</h6>
                         <ul className="space-y-2">
                            {data.topMovers.losers?.map((w: any, i: number) => (
                                <li key={i} className="text-[10px]">
                                    <div className="flex justify-between font-bold">
                                        <span>{w.label}</span>
                                        <span className="text-red-600">{w.delta_pp} pp</span>
                                    </div>
                                    <p className="text-text-secondary leading-tight mt-0.5">{w.interpretation}</p>
                                </li>
                            ))}
                         </ul>
                    </div>
                </div>
            )}
            {data.dataQualityNote && (
                <div className="pt-2 border-t border-gray-100 text-[10px] text-gray-400 italic text-center">
                    {data.dataQualityNote}
                </div>
            )}
        </div>
    );
};

// --- NEW SPECIFIC VISUALIZERS FOR IMPLEMENTATION TAB ---

const TechStackAnalysisView: React.FC<{ data: any }> = ({ data }) => {
    // Used for Tech-Stack & Tools
    return (
        <div className="space-y-6">
            {data.header && <SectionTitle title={data.header.detail} />}
            <div className="space-y-4">
                {data.categories?.map((cat: any, idx: number) => {
                    const topItems = cat.top_items || [];
                    const maxCount = Math.max(...topItems.map((i: any) => i.count_current || i.count), 0);

                    return (
                        <div key={idx} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                            <div className="flex justify-between items-start mb-4 border-b border-gray-200 pb-2">
                                <h6 className="text-[11px] font-black text-text-primary uppercase tracking-wider">{cat.category}</h6>
                                <div className="text-right">
                                    <div className="text-sm font-bold text-text-primary">{formatPercent(cat.quote_current / 100)}</div>
                                    <span className={`text-[9px] font-bold ${cat.delta_pp > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {formatPercentPoints(cat.delta_pp)}
                                    </span>
                                </div>
                            </div>
                            
                            {/* Render as Bar Chart instead of list for better visual comparison */}
                            <div className="space-y-3">
                                {topItems.map((item: any, i: number) => {
                                    const count = item.count_current || item.count;
                                    const barWidth = maxCount > 0 ? (count / maxCount) * 100 : 0;
                                    
                                    return (
                                        <div key={i}>
                                            <div className="flex justify-between items-center text-[10px] mb-1">
                                                {/* Added flex-1 to allow truncation to work properly in flex container */}
                                                <span className="font-bold text-text-primary truncate mr-2 flex-1" title={item.name}>{item.name}</span>
                                                <span className="font-bold text-text-secondary tabular-nums">
                                                    {count}
                                                </span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                                                <div 
                                                    className="bg-brand-orange h-full rounded-full transition-all duration-500 ease-out" 
                                                    style={{ width: `${barWidth}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
            {data.note && (
                <div className="pt-2 border-t border-gray-100 text-[10px] text-gray-400 italic text-center leading-relaxed">
                    {data.note}
                </div>
            )}
        </div>
    );
};

const GroupedClusterView: React.FC<{ data: any }> = ({ data }) => {
    // Used for Infrastruktur (clusters) and Kompetenzprofile (clusters)
    // Supports both 'top_items' and 'top_roles' keys
    const groups = data.clusters || [];
    
    return (
        <div className="space-y-6">
            {data.header && <SectionTitle title={data.header.detail} />}
            <div className="grid grid-cols-1 gap-4">
                {groups.map((group: any, idx: number) => (
                    <div key={idx} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="bg-gray-50/80 px-4 py-2 flex justify-between items-center border-b border-gray-100">
                            <div>
                                <h6 className="text-[11px] font-black text-text-primary uppercase tracking-wider">{group.cluster}</h6>
                                {group.description && <p className="text-[9px] text-text-secondary truncate max-w-[200px]" title={group.description}>{group.description}</p>}
                            </div>
                            <div className="text-right">
                                <span className="text-[11px] font-bold text-text-primary block">{formatPercent(group.quote_current / 100)}</span>
                                <span className={`text-[9px] font-bold ${group.delta_pp > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {formatPercentPoints(group.delta_pp)}
                                </span>
                            </div>
                        </div>
                        <div className="p-3">
                            <ul className="space-y-2">
                                {(group.top_items || group.top_roles || []).map((item: any, i: number) => (
                                    <li key={i} className="flex items-center justify-between">
                                        <div className="flex items-center w-full">
                                            <div className="w-1 h-1 rounded-full bg-brand-orange mr-2 flex-shrink-0"></div>
                                            <span className="text-[10px] font-medium text-text-primary truncate flex-grow" title={item.name || item.role}>
                                                {item.name || item.role}
                                            </span>
                                            <span className="text-[10px] font-bold text-text-secondary bg-gray-50 px-1.5 rounded ml-2">
                                                {item.count || item.count_current}
                                            </span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- NEW SPECIFIC VISUALIZER FOR CONSULTING TAB ---

const ConsultingVergabeView: React.FC<{ data: any }> = ({ data }) => {
    // Prepare Dumbbell Data for Vergabeordnung
    const vergabeDumbbellData = (data.vergabeordnung?.current || []).map((curr: any) => {
        const ref = data.vergabeordnung?.ref?.find((r: any) => r.label === curr.label);
        return {
            label: curr.label,
            value_current: curr.value_pct,
            value_ref: ref ? ref.value_pct : 0,
            n_current: curr.n,
            n_ref: ref ? ref.n : 0
        };
    });

    const preisData = data.preisgewichtung;

    return (
        <div className="space-y-8">
            {/* Dumbbell Chart for VgV vs UVgO */}
            <div>
                <SectionTitle title="Vergabeordnung (Anteil)" />
                <DumbbellChart data={vergabeDumbbellData} />
            </div>

            {/* Metric for Preisgewichtung */}
            {preisData && (
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <SectionTitle title="Preisgewichtung (Median)" />
                    <div className="flex items-baseline gap-4 mt-2">
                        <div className="flex-1">
                            <span className="text-[9px] text-text-secondary uppercase tracking-wider block mb-1">Beratungsprojekte</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-2xl font-black text-text-primary">
                                    {preisData.beratung?.median_current !== undefined ? formatPercent(preisData.beratung.median_current / 100) : 'N/A'}
                                </span>
                                {preisData.beratung?.median_ref !== undefined && (
                                    <span className="text-[10px] text-gray-400">Ref: {formatPercent(preisData.beratung.median_ref / 100)}</span>
                                )}
                            </div>
                        </div>
                        <div className="h-8 w-px bg-gray-200"></div>
                        <div className="flex-1">
                            <span className="text-[9px] text-text-secondary uppercase tracking-wider block mb-1">Gesamtmarkt</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-xl font-bold text-gray-500">
                                    {preisData.gesamt?.median_current !== undefined ? formatPercent(preisData.gesamt.median_current / 100) : 'N/A'}
                                </span>
                            </div>
                        </div>
                    </div>
                    {preisData.note && (
                        <p className="text-[10px] text-text-secondary italic mt-3 pt-2 border-t border-gray-200/50">{preisData.note}</p>
                    )}
                </div>
            )}
        </div>
    );
};

// --- NEW SPECIFIC VISUALIZERS FOR BUSINESS DEVELOPMENT TAB ---

const ChatbotView: React.FC<{ data: any }> = ({ data }) => {
    // data.regions contains the items
    const items = data.regions || [];
    const barData = items.map((r: any) => ({
        label: r.region,
        value_pct: r.quote_current,
        delta_pp: r.delta_pp,
        n_current: r.n_chatbot_current,
        n_ref: r.n_chatbot_ref,
        tooltip: r.hover_text || `${r.n_chatbot_current}/${r.n_total_current} Vergaben`, // Use hover_text if available
        detail_current: r.detail_current, // Pass detail strings
        detail_ref: r.detail_ref,
        smallSampleWarning: r.smallSampleWarning
    }));

    return (
        <div className="space-y-4">
            <SectionTitle title="Regionale Verteilung" />
            <LeistungenBarChart data={barData} />
        </div>
    );
};

const ProfileDeviationView: React.FC<{ data: any }> = ({ data }) => {
    const items = data.items || [];
    const header = data.header || "Abweichung zum Vergleichssegment";
    const segmentA = data.basis?.segment_A_name || "Segment A";
    const segmentB = data.basis?.segment_B_name || "Segment B";

    return (
        <div className="space-y-6">
            <SectionTitle title={header} />
            <div className="space-y-4">
                {items.map((item: any, idx: number) => {
                    const delta = item.delta_pp ?? item.delta_vs_non_primary_pp ?? item.delta_vs_non_rv_pp ?? 0;
                    const isPositive = delta > 0;
                    const barColor = isPositive ? 'bg-emerald-500' : 'bg-red-500';
                    const textColor = isPositive ? 'text-emerald-700' : 'text-red-700';
                    const label = item.leistung;
                    
                    const absDelta = Math.abs(delta);
                    // Normalize width: max delta is usually around 40-50pp. Let's cap at 50.
                    const widthPercent = Math.min((absDelta / 50) * 100, 100);
                    
                    const quoteA = item.quote_segment_A ?? item.quote_primary ?? item.quote_rv;
                    const quoteB = item.quote_segment_B ?? item.quote_non_primary ?? item.quote_non_rv;

                    return (
                        <div key={idx} className="flex flex-col">
                            <div className="flex justify-between items-end mb-1">
                                <span className="text-[11px] font-bold text-text-primary">{label}</span>
                                <span className={`text-[10px] font-black ${textColor}`}>
                                    {formatPercentPoints(delta)}
                                </span>
                            </div>
                            <div className="w-full bg-gray-50 rounded-full h-1.5 overflow-hidden flex">
                                <div 
                                    className={`h-full rounded-full ${barColor} transition-all duration-700`} 
                                    style={{ width: `${widthPercent}%` }}
                                ></div>
                            </div>
                            <div className="flex justify-between mt-1 text-[9px] text-text-secondary opacity-80">
                                <span>
                                    {quoteA !== undefined ? `${segmentA}: ${formatPercent(quoteA/100)}` : ''}
                                </span>
                                <span>
                                    {quoteB !== undefined ? `${segmentB}: ${formatPercent(quoteB/100)}` : ''}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// Keeping old components for backward compatibility/reference if needed, though they are not used by new JSON
const GrowthHotspotsView: React.FC<{ data: any }> = ({ data }) => {
    // Renders the Regional Growth list
    const items = data.bars || [];
    const declining = data.declining || [];

    const renderBar = (item: any, type: 'growth' | 'decline') => {
        const isGrowth = type === 'growth';
        const color = isGrowth ? 'bg-emerald-500' : 'bg-red-500';
        const textCol = isGrowth ? 'text-emerald-700' : 'text-red-700';
        const val = item.growth_pct;
        
        const width = Math.min(Math.abs(val), 100);
        
        return (
            <div key={item.label} className="mb-4 last:mb-0">
                <div className="flex justify-between items-end mb-1">
                    <span className="text-[11px] font-bold text-text-primary">{item.label}</span>
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-[10px] text-text-secondary opacity-70 font-medium">
                            {item.n_current} ({item.delta_abs > 0 ? '+' : ''}{item.delta_abs})
                        </span>
                        <span className={`text-[10px] font-black ${textCol} bg-opacity-10 px-1.5 rounded`}>
                            {val > 0 ? '+' : ''}{formatNumber(val)}%
                        </span>
                    </div>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                    <div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${width}%` }}></div>
                </div>
                {item.isNew && (
                    <div className="mt-0.5 text-[9px] text-emerald-600 font-bold uppercase tracking-wide">Neu im Markt 🚀</div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div>
                <SectionTitle title="Wachstums-Champions" />
                {items.map((item: any) => renderBar(item, 'growth'))}
            </div>
            {declining.length > 0 && (
                <div>
                    <SectionTitle title="Rückläufige Regionen" />
                    {declining.map((item: any) => renderBar(item, 'decline'))}
                </div>
            )}
        </div>
    );
};

const PrimaryAiView: React.FC<{ data: any }> = ({ data }) => {
    // Use SimpleDonutChart
    const donutData = data.donut.current.map((item: any) => ({
        label: item.label,
        value_pct: item.value_pct,
        color: item.label === 'Primär-KI' ? '#F53D05' : '#E5E7EB'
    }));

    return (
        <div className="space-y-6">
            <SimpleDonutChart 
                data={donutData} 
                centerLabel={formatPercent(data.donut.current[0].value_pct / 100)} 
                subLabel="Primär-KI" 
            />
            {data.trend && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                    <SectionTitle title="Trend-Entwicklung" />
                    <LeistungenBarChart 
                        data={data.trend.map((t: any) => ({
                            label: t.label,
                            value_pct: t.value_pct,
                            delta_pp: 0, 
                            n_current: t.n,
                            n_ref: t.n_total
                        }))}
                    />
                </div>
            )}
        </div>
    );
};

const StrategicSourcingView: React.FC<{ data: any }> = ({ data }) => {
    return (
        <div className="space-y-6">
            <div>
                <SectionTitle title="Rahmenverträge (Trend)" />
                <SimpleBarChart data={data.trend} valueType="share" />
            </div>
            {data.leistungen_vergleich && (
                <div>
                    <SectionTitle title="Leistungen: RV vs. Einzelvergabe" />
                    <div className="space-y-3">
                        {data.leistungen_vergleich.items.map((item: any, idx: number) => {
                            const isHigherInRv = item.delta_pp > 0;
                            return (
                                <div key={idx} className="bg-gray-50 p-2.5 rounded border border-gray-100">
                                    <div className="flex justify-between text-[10px] font-bold text-text-primary mb-1">
                                        <span>{item.leistung}</span>
                                        <span className={isHigherInRv ? 'text-green-600' : 'text-text-secondary'}>
                                            {isHigherInRv ? '+' : ''}{formatPercentPoints(item.delta_pp)} in RV
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[9px] text-text-secondary">
                                        <div className="flex-1 bg-white h-1.5 rounded-full overflow-hidden border border-gray-200">
                                            <div className="bg-brand-orange h-full" style={{ width: `${item.rv_pct}%` }}></div>
                                        </div>
                                        <span className="w-8 text-right">{formatPercent(item.rv_pct/100)}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

// --- GENERIC DISPATCHER ---

const DetailContent: React.FC<{ insight: TopInsight, currentLabel?: string, previousLabel?: string, isVisible: boolean }> = ({ insight, currentLabel, previousLabel, isVisible }) => {
    const { detailData, interpretation, calculationNote, id } = insight;
    
    // NOTE: Visibility is now handled by the parent wrapper's max-height transition.
    // detailData check ensures we don't render empty content.
    if (!detailData) return null;

    const renderVis = () => {
        // --- OVERVIEW TAB IDs ---
        if (id === 'gen_project_scope' || detailData.type === 'project_dimensions') return <ProjectDimensionsView data={detailData} />;
        if (id === 'gen_top_clients') return <TopClientsView data={detailData} />;
        if (id === 'gen_framework') return <FrameworkAnalysisView data={detailData} />;
        if (id === 'gen_region') return <RegionAnalysisView data={detailData} />;
        if (id === 'gen_branche') return <BranchAnalysisView data={detailData} />;
        if (id === 'gen_vergabeordnung') {
             const barData = detailData.items.map((item: any) => ({
                 label: item.name,
                 value_pct: item.valueCurrent,
                 delta_pp: item.delta,
                 n_current: item.countCurrent,
                 n_ref: item.countPrevious
             }));
             return <LeistungenBarChart data={barData} />;
        }
        if (id === 'gen_activity' && detailData.bars) {
             const barData = detailData.bars.map((item: any) => ({
                 name: item.window,
                 value: item.count_tenders
             }));
             return <SimpleBarChart data={barData} valueType="count" />;
        }
        if (id === 'gen_leistungen' || detailData.sectionTitle) {
             const barData = detailData.bars.map((item: any) => ({
                 label: item.label,
                 value_pct: item.value_pct,
                 delta_pp: item.delta_pp,
                 tooltip: item.tooltip,
                 n_current: item.n_current,
                 n_ref: item.n_ref,
                 smallSampleWarning: item.smallSampleWarning || item.confidence === 'niedrig' || item.confidence === 'sehr_niedrig'
             }));
             return (
                 <div className="space-y-4">
                     {detailData.sectionTitle && <SectionTitle title={detailData.sectionTitle} />}
                     <LeistungenBarChart data={barData} />
                     {detailData.tooltipHint && (
                         <div className="text-[10px] text-center text-text-secondary italic mt-2 bg-gray-50/50 py-1 rounded border border-gray-100/50">
                             💡 {detailData.tooltipHint}
                         </div>
                     )}
                     {detailData.dataQualityNote && (
                        <div className="pt-2 border-t border-gray-100 text-[10px] text-gray-400 italic text-center">
                            {detailData.dataQualityNote}
                        </div>
                    )}
                 </div>
             );
        }

        // --- IMPLEMENTATION TAB IDs ---
        // Tech Stack (YTD & QoQ)
        if (id === 'impl_tech_stack' || id === 'impl_tech_stack_qoq') {
            return <TechStackAnalysisView data={detailData} />;
        }
        // AI Tech (YTD & QoQ) - Uses LeistungenBarChart logic
        if (id === 'impl_ai_tech' || id === 'impl_ai_tech_qoq') {
             const barData = detailData.bars.map((item: any) => ({
                 label: item.label,
                 value_pct: item.value_pct,
                 delta_pp: item.delta_pp,
                 n_current: item.n_current,
                 n_ref: item.n_ref,
                 smallSampleWarning: item.smallSampleWarning
             }));
             return (
                 <div className="space-y-4">
                     {detailData.header && <SectionTitle title={detailData.header.detail} />}
                     <LeistungenBarChart data={barData} />
                     {detailData.note && (
                        <div className="pt-2 border-t border-gray-100 text-[10px] text-gray-400 italic text-center leading-relaxed">
                            {detailData.note}
                        </div>
                     )}
                 </div>
             );
        }
        // Hosting / Infrastructure (YTD & QoQ) - Uses Grouped Cluster logic
        if (id === 'impl_hosting' || id === 'impl_hosting_qoq') {
            return <GroupedClusterView data={detailData} />;
        }
        // Liefergegenstände (Impl Tab) - Uses LeistungenBarChart logic
        if (id === 'impl_liefergegenstaende' || id === 'impl_liefergegenstaende_qoq') {
             const barData = detailData.bars.map((item: any) => ({
                 label: item.label,
                 value_pct: item.value_pct,
                 delta_pp: item.delta_pp,
                 n_current: item.n_current,
                 n_ref: item.n_ref,
                 tooltip: item.tooltip,
                 smallSampleWarning: item.smallSampleWarning
             }));
             return (
                 <div className="space-y-4">
                     {detailData.header && <SectionTitle title={detailData.header.detail} />}
                     <LeistungenBarChart data={barData} />
                     {detailData.tooltipHint && (
                         <div className="text-[10px] text-center text-text-secondary italic mt-2 bg-gray-50/50 py-1 rounded border border-gray-100/50">
                             💡 {detailData.tooltipHint}
                         </div>
                     )}
                 </div>
             );
        }
        // Kompetenzprofile (YTD & QoQ) - Uses Grouped Cluster logic
        if (id === 'impl_kompetenzprofile' || id === 'impl_kompetenzprofile_qoq') {
            return <GroupedClusterView data={detailData} />;
        }
        // Benchmark Winners/Losers (Impl & Consulting Tab)
        if (id === 'impl_betrieb_benchmark' || id === 'impl_software_benchmark' || id === 'consulting_sektoral' || id === 'consulting_branches') {
            return <BenchmarkWinnersLosersView data={detailData} />;
        }
        
        // --- CONSULTING TAB SPECIFIC ---
        if (id === 'consulting_vergabepraxis') {
            return <ConsultingVergabeView data={detailData} />;
        }
        if (id === 'consulting_beratung_quote' || id === 'consulting_training_quote' || id === 'consulting_profiles') {
             const barData = detailData.bars.map((item: any) => ({
                 label: item.label,
                 value_pct: item.value_pct,
                 delta_pp: item.delta_pp,
                 n_current: item.n_current,
                 n_ref: item.n_ref,
                 tooltip: item.tooltip,
                 smallSampleWarning: item.smallSampleWarning
             }));
             return <LeistungenBarChart data={barData} />;
        }

        // --- BUSINESS DEVELOPMENT TAB SPECIFIC ---
        if (id === 'bd_chatbot' || id === 'bd_chatbot_qoq') {
            return <ChatbotView data={detailData} />;
        }
        if (id === 'bd_primaer_ki_profil' || id === 'bd_rahmenvertraege_profil') {
            return <ProfileDeviationView data={detailData} />;
        }
        if (id === 'bd_branchen_entwicklung') {
             return <BenchmarkWinnersLosersView data={detailData} />;
        }
        if (id === 'bd_regional_hotspots') {
            return <GrowthHotspotsView data={detailData} />;
        }
        if (id === 'bd_ki_reife') {
            return <PrimaryAiView data={detailData} />;
        }
        if (id === 'bd_wettbewerb') {
            const dumbbellData = detailData.bars.map((b: any) => ({
                label: b.label,
                value_current: b.median_current,
                value_ref: b.median_ref,
                n_current: b.n_current,
                n_ref: b.n_ref
            }));
            return (
                <div className="space-y-4">
                    <SectionTitle title="Preisgewichtung (Median)" />
                    <DumbbellChart data={dumbbellData} />
                    {detailData.insight && <p className="text-[10px] text-text-secondary italic">{detailData.insight}</p>}
                </div>
            );
        }
        if (id === 'bd_rahmenvertraege') {
            return <StrategicSourcingView data={detailData} />;
        }
        if (id === 'bd_sektoral') {
            return <BenchmarkWinnersLosersView data={detailData} />;
        }
        
        // Structure based fallbacks
        if (detailData.dumbbell) return <DumbbellChart data={detailData.dumbbell} />;
        if (detailData.items && !detailData.topByCount && detailData.items.length > 0) {
            if (detailData.items[0].title) {
                 return <BenchmarkList items={detailData.items} />;
            }
             if (detailData.items[0].name && detailData.items[0].valueCurrent !== undefined) {
                 // Vergabeordnung style
                 const barData = detailData.items.map((item: any) => ({
                     label: item.name,
                     value_pct: item.valueCurrent,
                     delta_pp: item.delta
                 }));
                 return <LeistungenBarChart data={barData} />;
             }
        }
        if (detailData.bars && !detailData.topByCount && !detailData.allRegions) return <LeistungenBarChart data={detailData.bars} />;
        if (detailData.barData) return <SimpleBarChart data={detailData.barData} valueType="share" />;
        
        // Simple List / Activity (fallback for array structure)
        if (Array.isArray(detailData)) {
            // Check content of array to decide
            if (detailData[0]?.count_tenders !== undefined) {
                 return <SimpleBarChart data={detailData.map((d: any) => ({ name: d.window, value: d.count_tenders }))} valueType="count" />;
            }
             if (detailData[0]?.valueCurrent !== undefined) {
                 // Vergabeordnung style
                 return <LeistungenBarChart data={detailData.map((d: any) => ({ label: d.name, value_pct: d.valueCurrent, delta_pp: d.delta }))} />;
            }
        }

        return null;
    };

    const cleanInterp = (text: string) => text.replace(/\*\*(.*?)\*\*/g, '<strong class="text-text-primary font-semibold">$1</strong>');

    return (
        <div className={`pt-2 pb-2 px-1`}>
            <div className="flex justify-between items-center mb-5 text-[10px] text-text-secondary border-b border-gray-100 pb-2 uppercase font-bold tracking-widest">
                <span className="text-text-primary">Detail-Analyse</span>
                {detailData?.comparisonPeriod && <span className="bg-gray-50 px-2 py-0.5 rounded border border-gray-100">{detailData.comparisonPeriod}</span>}
            </div>
            
            <div className="mb-6">{renderVis()}</div>
            
            {interpretation && (
                <div className="bg-brand-background rounded-2xl p-5 border border-border-color space-y-3.5 shadow-inner">
                    <SectionTitle title="Interpretation & Insights" />
                    <div className="text-[13px] text-text-secondary space-y-2 leading-relaxed">
                        {(Array.isArray(interpretation) ? interpretation : [interpretation]).map((text, i) => (
                            <div key={i} className="flex items-start gap-2.5">
                                <div className="w-1.5 h-1.5 rounded-full bg-brand-orange mt-2 flex-shrink-0"></div>
                                <p dangerouslySetInnerHTML={{ __html: cleanInterp(text) }} />
                            </div>
                        ))}
                    </div>
                    {calculationNote && (
                        <div className="pt-3 border-t border-gray-200/50 mt-1">
                            <p className="text-[10px] text-gray-400 italic leading-relaxed">{calculationNote}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// --- EXPORTED COMPONENT ---

export const TopInsightCard: React.FC<{
    insight: TopInsight;
    deltaView: DeltaView;
    currentPeriodLabel?: string;
    previousPeriodLabel?: string;
}> = ({ insight, deltaView, currentPeriodLabel, previousPeriodLabel }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isHighlighted, setIsHighlighted] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);
    
    // Destructure properties from insight
    const { 
        title, 
        subtitle, 
        value, 
        valueType, 
        unit, 
        delta, 
        deltaType, 
        provenance, 
        prefix,
        referenceValue,
        previewData
    } = insight;

    // Listen for custom focus event
    useEffect(() => {
        const handleFocus = (e: any) => {
            if (e.detail?.id === insight.id) {
                setIsExpanded(true);
                setIsHighlighted(true);
                setTimeout(() => setIsHighlighted(false), 2000);
                setTimeout(() => {
                    if (cardRef.current) {
                        const offset = cardRef.current.getBoundingClientRect().top + window.pageYOffset - 100;
                        window.scrollTo({ top: offset, behavior: 'smooth' });
                    }
                }, 150);
            } else {
                // IMPORTANT: Automatically close all other cards when a specific one is focused via Executive Summary
                setIsExpanded(false);
            }
        };
        window.addEventListener('focus-insight-card', handleFocus as any);
        return () => window.removeEventListener('focus-insight-card', handleFocus as any);
    }, [insight.id]);

    // Formatting logic for the main value
    const formatValue = (val: string | number) => {
        if (valueType === 'share' && typeof val === 'number') {
            return formatPercent(val / 100); 
        }
        if (valueType === 'currency' && typeof val === 'number') return formatCurrency(val);
        if (valueType === 'count' && typeof val === 'number') return formatNumber(val);
        return String(val);
    };

    let displayValue = formatValue(value);
    if (prefix) displayValue = `${prefix}${displayValue}`;
    if (unit) displayValue = `${displayValue} ${unit}`;

    // Formatting delta
    const formatDelta = (d: number) => {
        if (deltaType === 'pp') return formatPercentPoints(d);
        return formatPercent(d, true);
    };

    const deltaStr = (delta !== undefined && delta !== null) ? formatDelta(delta) : null;
    const isPositive = delta > 0;
    const deltaColor = Math.abs(delta) < 0.0001 ? 'text-gray-500' : isPositive ? 'text-green-700' : 'text-red-700';

    return (
        <div 
            id={insight.id}
            ref={cardRef}
            className={`
                bg-surface rounded-2xl border transition-all duration-300 relative overflow-hidden group
                ${isExpanded ? 'border-brand-orange shadow-lg ring-1 ring-brand-orange/20' : 'border-border-color shadow-subtle hover:shadow-md hover:border-brand-orange/30'}
                ${isHighlighted ? 'animate-attention' : ''}
            `}
        >
            {/* Header / Summary Area - Fixed Height for Uniformity */}
            <div 
                className="cursor-pointer p-5 flex flex-col h-[11rem]" 
                onClick={() => setIsExpanded(!isExpanded)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setIsExpanded(!isExpanded)}
            >
                {/* Top Row: Title & Metadata (Right Aligned) */}
                <div className="flex justify-between items-start mb-2 w-full">
                    <h3 className="text-[11px] font-bold text-text-secondary uppercase tracking-wider truncate pr-4" title={title}>
                        {title}
                    </h3>
                    
                    <div className="flex items-center gap-2 shrink-0">
                        {valueType === 'string' && referenceValue && (
                             <div className="px-2 py-0.5 rounded border border-gray-200 bg-gray-50 text-gray-500 flex flex-col items-end shadow-sm">
                                <span className="font-bold text-[10px] leading-tight text-right max-w-[80px] truncate" title={String(referenceValue)}>{referenceValue}</span>
                            </div>
                        )}
                        <ProvenancePill type={provenance} />
                    </div>
                </div>

                {previewData ? (
                    <div className="flex-grow flex flex-col justify-center space-y-3 mt-1">
                        {previewData.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-end border-b border-gray-50 pb-1.5 last:border-0 last:pb-0 group/row">
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-bold text-text-secondary uppercase tracking-widest opacity-80 mb-0.5">{item.label}</span>
                                    <span className="text-[13px] font-bold text-text-primary leading-tight line-clamp-1" title={item.value}>{item.value}</span>
                                </div>
                                {item.subValue && (
                                    <span className="text-[10px] font-medium text-brand-orange bg-brand-orange/5 px-2 py-0.5 rounded ml-2 shrink-0">{item.subValue}</span>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <>
                        {/* Value & Delta */}
                        <div className="flex items-baseline gap-2 mb-2 shrink-0 mt-1">
                            <span className={`${valueType === 'string' ? 'text-lg leading-tight' : 'text-3xl'} font-black text-text-primary tracking-tight`}>{displayValue}</span>
                            {deltaStr && valueType !== 'string' && (
                                <span className={`px-1.5 py-0.5 rounded text-[11px] font-black leading-tight self-center transform -translate-y-0.5 ${deltaColor} bg-opacity-10 ${isPositive ? 'bg-green-100' : delta < 0 ? 'bg-red-100' : 'bg-gray-100'}`}>
                                    {deltaStr}
                                </span>
                            )}
                        </div>

                        {/* Subtitle (Fills remaining space, clamped) */}
                        <div className="flex-grow min-h-0">
                            <p className="text-[11px] text-text-secondary font-medium leading-relaxed line-clamp-3">
                                {subtitle}
                            </p>
                        </div>
                    </>
                )}
                
                {/* Chevron */}
                <div className="mt-2 flex justify-center shrink-0 h-5">
                    <div className={`transition-transform duration-300 text-gray-300 group-hover:text-brand-orange ${isExpanded ? 'rotate-180' : ''}`}>
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Collapsible Detail Area */}
            <div 
                className={`transition-[max-height,opacity] duration-500 ease-in-out overflow-hidden bg-white ${isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}
                onClick={e => e.stopPropagation()}
            >
                <div className="px-5 pb-5 pt-0 border-t border-gray-100 mt-0">
                    <div className="pt-4">
                        <DetailContent 
                            insight={insight} 
                            isVisible={isExpanded} 
                            currentLabel={currentPeriodLabel} 
                            previousLabel={previousPeriodLabel} 
                        />
                    </div>
                    <button 
                        className="w-full mt-4 py-2 text-[10px] font-black uppercase text-gray-300 hover:text-brand-orange flex flex-col items-center gap-1 transition-colors border-t border-gray-100 pt-3" 
                        onClick={() => setIsExpanded(false)}
                    >
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M5 15l7-7 7 7"/></svg>
                        Schließen
                    </button>
                </div>
            </div>
        </div>
    );
};

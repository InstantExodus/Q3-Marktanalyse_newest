
import React, { useState, useRef, useEffect } from 'react';

interface ComparisonInfoBoxProps {
    currentPeriod?: string;
    previousPeriod?: string;
    viewMode?: 'YoY' | 'QoQ';
}

export const ComparisonInfoBox: React.FC<ComparisonInfoBoxProps> = ({ currentPeriod, previousPeriod, viewMode }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
        };
    }, []);

    return (
        <div className="relative" ref={containerRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-text-secondary hover:text-brand-orange focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange rounded-full transition-colors"
                aria-label="Informationen zur Vergleichslogik"
                aria-expanded={isOpen}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </button>
            {isOpen && (
                <div 
                    className="absolute right-0 mt-2 w-72 p-5 bg-surface rounded-2xl shadow-xl z-20 border border-brand-orange/20 animate-fade-in"
                >
                    <h4 className="font-bold text-text-primary text-base mb-3">Vergleichslogik</h4>
                    <div className="space-y-4">
                        <div className={`p-2 rounded border ${viewMode === 'YoY' ? 'bg-brand-orange/5 border-brand-orange/20' : 'border-transparent'}`}>
                            <p className="text-xs text-text-secondary leading-relaxed">
                                <strong className="font-semibold text-text-primary block mb-1">
                                    {viewMode === 'YoY' ? '🟢 Aktive Ansicht: ' : ''}YoY / YTD
                                </strong>
                                Analyse der kumulierten Jahreswerte im Vorjahresvergleich.<br/>
                                {viewMode === 'YoY' && <span className="text-[10px] text-text-secondary opacity-80 mt-1 block">({currentPeriod} vs. {previousPeriod})</span>}
                            </p>
                        </div>
                        <div className={`p-2 rounded border ${viewMode === 'QoQ' ? 'bg-brand-orange/5 border-brand-orange/20' : 'border-transparent'}`}>
                            <p className="text-xs text-text-secondary leading-relaxed">
                                <strong className="font-semibold text-text-primary block mb-1">
                                    {viewMode === 'QoQ' ? '🟢 Aktive Ansicht: ' : ''}QoQ
                                </strong>
                                Kurzfristiger Vergleich der aktuellen Periode zum direkten Vorzeitraum.<br/>
                                {viewMode === 'QoQ' && <span className="text-[10px] text-text-secondary opacity-80 mt-1 block">({currentPeriod} vs. {previousPeriod})</span>}
                            </p>
                        </div>
                    </div>
                     <div className="mt-4 pt-4 border-t border-border-color">
                        <p className="text-[11px] text-text-secondary leading-relaxed">
                            <strong className="text-emerald-700 font-bold uppercase tracking-wider">Faktisch</strong>: Basierend auf Metadaten.<br/>
                            <strong className="text-amber-700 font-bold uppercase tracking-wider">Klassifiziert</strong>: KI-gestützte Kategorisierung (Tendenzen).
                        </p>
                     </div>
                </div>
            )}
        </div>
    );
};

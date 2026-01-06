
import React from 'react';

// Icons defined as components
const Icons: { [key in string]: React.ReactNode } = {
    graph: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
    ),
    robot: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M12 6V3m0 18v-3M5.636 5.636l1.414 1.414m10.304 10.304l1.414 1.414M5.636 18.364l1.414-1.414m10.304-10.304l1.414-1.414M12 12a6 6 0 11-12 0 6 6 0 0112 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
    ),
    file: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
    ),
    settings: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
    ),
    map: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 16.382V5.618a1 1 0 00-1.447-.894L15 7m-6 13v-2.293a1 1 0 01.293-.707l5.414-5.414A1 1 0 0115 4h5.586a1 1 0 01.707.293l1.414 1.414a1 1 0 010 1.414l-1.414 1.414a1 1 0 01-.707.293H15" />
        </svg>
    ),
    building: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
    ),
    code: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
    ),
    package: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
    ),
    users: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21v-1a6 6 0 00-1.781-4.121" />
        </svg>
    ),
    chat: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m2.25 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    ),
    cloud: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
        </svg>
    )
};

interface SummaryPoint {
    title: string;
    description: string;
    icon: string;
}

interface ExecutiveSummaryProps {
    title: string;
    summaryPoints: SummaryPoint[] | string[];
}

// FIX: Updated mapping to match exact JSON titles from general_insights.json
const TARGET_MAP: { [key: string]: string } = {
    // General Insights (YTD/QoQ)
    "Marktaktivität": "gen_activity",
    "KI-Fokus": "gen_ai_primary",
    "Strategische Beschaffung": "gen_framework",
    "Auftraggeber-Dynamik": "gen_top_clients", // Updated from 'Auftraggeber-Struktur'
    "Auftraggeber-Struktur": "gen_top_clients", // Fallback
    "Regionale Verteilung": "gen_region",
    "Sektorale Verschiebung": "gen_branche",   // Updated from 'Top-Branchen'
    "Top-Branchen": "gen_branche", // Fallback
    
    // Implementation Insights
    "Tech-Stack": "impl_tech_stack",
    "KI-Technologie": "impl_ai_tech", 
    "Infrastruktur": "impl_hosting",
    "Kompetenzprofile": "impl_kompetenzprofile",
    "Sektor-Trend: Betrieb": "impl_betrieb_benchmark", // Explicit mapping
    "Sektor-Trend: Software": "impl_software_benchmark", // Explicit mapping
    
    // Consulting Insights
    "Beratungsnachfrage": "consulting_beratung_quote",
    "Consulting-Profile": "consulting_profiles",
    "Sektorale Dynamik": "consulting_sektoral",
    "Vergabepraxis": "consulting_vergabepraxis",
    "Profil-Dynamik": "consulting_profiles", // QoQ specific
    
    // Legacy / Fallback Consulting
    "Nachfrage Beratung": "consulting_beratung_quote",
    "Wettbewerbsintensität": "consulting_vergabepraxis", 
    "Branchenfokus": "consulting_sektoral",

    // BD Insights
    "Fokus-Thema: Chatbot": "bd_chatbot",
    "Professionalisierung": "bd_primary_bench",
    "Wertschöpfung": "bd_rv_bench",
    "Opportunity Q3": "bd_chatbot_qoq" 
};

const cleanText = (text: string) => {
    if (!text) return '';
    let cleaned = text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-text-primary">$1</strong>');
    return cleaned.replace(/^\s*\*\s*/gm, '');
};

const parseTitleWithPeriod = (fullTitle: string) => {
    const periodMatch = fullTitle.match(/\[(.*?)\]/);
    if (!periodMatch) return { mainTitle: fullTitle, period: null };
    
    return {
        mainTitle: fullTitle.replace(periodMatch[0], '').trim(),
        period: periodMatch[1]
    };
};

export const ExecutiveSummary: React.FC<ExecutiveSummaryProps> = ({ title, summaryPoints }) => {
    const { mainTitle, period } = parseTitleWithPeriod(title);

    const handleClick = (summaryTitle: string) => {
        // Try exact match first
        let targetId = TARGET_MAP[summaryTitle];
        
        // If no exact match, try partial match (case-insensitive)
        if (!targetId) {
             const key = Object.keys(TARGET_MAP).find(k => summaryTitle.toLowerCase().includes(k.toLowerCase()));
             if (key) targetId = TARGET_MAP[key];
        }
        
        if (targetId) {
            const event = new CustomEvent('focus-insight-card', { detail: { id: targetId } });
            window.dispatchEvent(event);
        } else {
            console.warn(`No target mapping found for summary title: "${summaryTitle}"`);
        }
    };

    if (!summaryPoints || summaryPoints.length === 0 || typeof summaryPoints[0] === 'string') return null;

    const structuredPoints = summaryPoints as SummaryPoint[];

    return (
        <div className="bg-surface p-8 rounded-[2rem] shadow-[0_4px_24px_rgba(0,0,0,0.04)] mb-10 border border-border-color overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-baseline justify-between mb-8 gap-1">
                <h2 className="text-3xl font-extrabold text-text-primary tracking-tight">{mainTitle}</h2>
                {period && <span className="text-brand-orange text-sm font-bold uppercase tracking-widest bg-brand-orange/5 px-3 py-1 rounded-full">{period}</span>}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {structuredPoints.map((point, index) => (
                    <button 
                        key={index} 
                        onClick={() => handleClick(point.title)}
                        className="group relative bg-white border border-brand-orange/30 p-6 rounded-2xl flex flex-col text-left transition-all duration-500 shadow-[0_2px_12px_-4px_rgba(245,61,5,0.05)] hover:shadow-2xl hover:shadow-brand-orange/10 hover:border-brand-orange hover:-translate-y-2 focus:outline-none focus:ring-4 focus:ring-brand-orange/10 active:scale-[0.98] cursor-pointer"
                    >
                        <div className="flex items-start justify-between mb-4 w-full">
                            <div className="flex items-center">
                                <div className="bg-brand-orange/10 p-2.5 rounded-xl text-brand-orange group-hover:bg-brand-orange group-hover:text-white transition-all duration-300 shadow-sm">
                                    {Icons[point.icon] || Icons['graph']}
                                </div>
                                <h3 className="text-[15px] font-extrabold text-text-primary ml-3 group-hover:text-brand-orange transition-colors pr-2 leading-tight">{point.title}</h3>
                            </div>
                            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-brand-orange group-hover:text-white transition-all duration-300 group-hover:shadow-md flex-shrink-0">
                                 <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 transform group-hover:translate-y-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                                </svg>
                            </div>
                        </div>
                        <p className="text-text-secondary text-[13px] leading-relaxed font-medium opacity-80 mb-5 flex-grow">
                             <span dangerouslySetInnerHTML={{ __html: cleanText(point.description) }} />
                        </p>
                        <div className="mt-auto flex items-center text-[10px] font-black uppercase tracking-widest text-brand-orange opacity-0 transform translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                            <span className="bg-brand-orange/5 px-2 py-1 rounded">Mehr erfahren</span>
                            <svg className="w-3 h-3 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                                 <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

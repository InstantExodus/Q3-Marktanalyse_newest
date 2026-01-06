
import React, { useState } from 'react';
import { useData, DeltaView } from './hooks/useData.ts';
import { Tab } from './components/Tab.tsx';
import { ExecutiveSummary } from './components/ExecutiveSummary.tsx';
import { DashboardGrid } from './components/DashboardGrid.tsx';
import { ComparisonInfoBox } from './components/ComparisonInfoBox.tsx';
import { ProcessInfo } from './components/ProcessInfo.tsx';
import { ToggleSwitch } from './components/ToggleSwitch.tsx';

type TabName = 'general' | 'implementierung' | 'consulting' | 'bd';

const SectionHeader: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
    <div className="mb-8 mt-4">
        <h3 className="text-3xl font-extrabold text-text-primary tracking-tight">{title}</h3>
        {subtitle && <p className="text-text-secondary mt-1 font-medium">{subtitle}</p>}
    </div>
);

const App: React.FC = () => {
    const [deltaView, setDeltaView] = useState<DeltaView>('YoY');
    const [activeTab, setActiveTab] = useState<TabName>('general');

    const { data, loading, error } = useData(deltaView);

    const getSummaryTitle = (prefix: string) => {
        if (!data) return prefix;
        return `${prefix} [${data.currentPeriodLabel} vs. ${data.previousPeriodLabel}]`;
    };

    const renderContent = () => {
        if (loading) return <div className="text-center p-20 animate-pulse text-text-secondary font-bold uppercase tracking-widest">Marktanalyse wird geladen...</div>;
        if (error) return <div className="text-center p-10 text-rose-600 bg-rose-50 rounded-2xl border border-rose-100 font-bold">Fehler: {error}</div>;
        if (!data) return <div className="text-center p-10 font-bold uppercase">Keine Daten verfügbar.</div>;

        switch (activeTab) {
            case 'general':
                return (
                    <>
                        <ExecutiveSummary title={getSummaryTitle('Executive Summary')} summaryPoints={data.executiveSummaryPoints} />
                        <SectionHeader title="Überblick & Trends" subtitle="Zentrale Marktkennzahlen im Zeitvergleich" />
                        <DashboardGrid topInsights={data.topInsights} deltaView={deltaView} currentPeriodLabel={data.currentPeriodLabel} previousPeriodLabel={data.previousPeriodLabel} />
                    </>
                );
            case 'implementierung':
                return (
                    <>
                        <ExecutiveSummary title={getSummaryTitle('Tech & Implementierung')} summaryPoints={deltaView === 'YoY' ? data.executiveSummaries.implementierung.yoy : data.executiveSummaries.implementierung.qoq} />
                        <SectionHeader title="Technologie-Fokus" subtitle="Tools, Stacks und Projektanforderungen" />
                        <DashboardGrid topInsights={data.implementierungData} deltaView={deltaView} currentPeriodLabel={data.currentPeriodLabel} previousPeriodLabel={data.previousPeriodLabel} />
                    </>
                );
            case 'consulting':
                return (
                    <>
                        <ExecutiveSummary title={getSummaryTitle('Consulting & Support')} summaryPoints={deltaView === 'YoY' ? data.executiveSummaries.consulting.yoy : data.executiveSummaries.consulting.qoq} />
                        <SectionHeader title="Beratungsmarkt" subtitle="Bedarf nach Expertise und Unterstützung" />
                        <DashboardGrid topInsights={data.consultingData.insights} deltaView={deltaView} currentPeriodLabel={data.currentPeriodLabel} previousPeriodLabel={data.previousPeriodLabel} />
                    </>
                );
            case 'bd':
                return (
                    <>
                        <ExecutiveSummary title={getSummaryTitle('Business Opportunities')} summaryPoints={deltaView === 'YoY' ? data.businessDevelopmentData.executiveSummaryPoints.yoy : data.businessDevelopmentData.executiveSummaryPoints.qoq} />
                        <SectionHeader title="Marktpotenziale" subtitle="Chancen, Benchmarks und semantische Analysen" />
                        <DashboardGrid topInsights={data.businessDevelopmentData.insights} deltaView={deltaView} currentPeriodLabel={data.currentPeriodLabel} previousPeriodLabel={data.previousPeriodLabel} />
                    </>
                );
            default: return null;
        }
    };

    const tabs: { id: TabName; name: string }[] = [
        { id: 'general', name: 'Executive Summary' },
        { id: 'implementierung', name: 'Implementierung' },
        { id: 'consulting', name: 'Consulting' },
        { id: 'bd', name: 'Business Development' },
    ];

    return (
        <div className="bg-brand-background min-h-screen font-sans text-text-primary">
            <header className="bg-surface/80 backdrop-blur-md border-b border-border-color sticky top-0 z-50">
                 <div className="container mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
                    <h1 className="text-xl font-black text-brand-orange tracking-tighter uppercase">KI-Marktanalyse Dashboard</h1>
                    <div className="flex items-center space-x-4">
                        <ToggleSwitch<DeltaView>
                            label="Ansicht"
                            option1="YoY" option2="QoQ"
                            option1Label="Jahresvergleich" option2Label="Quartal"
                            selected={deltaView} setSelected={setDeltaView}
                        />
                        <ComparisonInfoBox 
                            currentPeriod={data?.currentPeriodLabel} 
                            previousPeriod={data?.previousPeriodLabel}
                            viewMode={deltaView}
                        />
                    </div>
                </div>
                <div className="container mx-auto px-6 pb-2">
                     <nav className="flex items-center space-x-1">
                        {tabs.map(tab => (
                            <Tab key={tab.id} name={tab.name} isActive={activeTab === tab.id} onClick={() => setActiveTab(tab.id)} />
                        ))}
                    </nav>
                </div>
            </header>
            <main className="container mx-auto p-6 max-w-7xl">
                <ProcessInfo />
                {renderContent()}
                <footer className="mt-20 pb-10 border-t border-border-color pt-8 flex flex-col items-center opacity-30 grayscale">
                    <p className="text-[10px] font-black uppercase tracking-widest">KI BizDev</p>
                    <p className="text-[9px] mt-1 italic">Datenstand: {data?.currentPeriodLabel || '2025'}</p>
                </footer>
            </main>
        </div>
    );
};

export default App;

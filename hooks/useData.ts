
import { useState, useEffect, useMemo } from 'react';
import type { TopInsight, PillType } from '../types.ts';

export type DeltaView = 'QoQ' | 'YoY';

export const useData = (deltaView: DeltaView) => {
    const [generalInsightsData, setGeneralInsightsData] = useState<any | null>(null);
    const [implementationData, setImplementationData] = useState<any | null>(null);
    const [consultingData, setConsultingData] = useState<any | null>(null);
    const [bdData, setBdData] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [generalResponse, implementationResponse, consultingResponse, bdResponse] = await Promise.all([
                    fetch('./data/general_insights.json'),
                    fetch('./data/implementation_insights.json'),
                    fetch('./data/consulting_insights.json'),
                    fetch('./data/bd_insights.json')
                ]);

                if (!generalResponse.ok) throw new Error(`General JSON error: ${generalResponse.status}`);
                if (!implementationResponse.ok) throw new Error(`Implementation JSON error: ${implementationResponse.status}`);
                if (!consultingResponse.ok) throw new Error(`Consulting JSON error: ${consultingResponse.status}`);
                if (!bdResponse.ok) throw new Error(`BD JSON error: ${bdResponse.status}`);

                setGeneralInsightsData(await generalResponse.json());
                setImplementationData(await implementationResponse.json());
                setConsultingData(await consultingResponse.json());
                setBdData(await bdResponse.json());
            } catch (e) {
                 console.error("Fehler beim Laden der JSON-Daten:", e);
                 setError(e instanceof Error ? e.message : String(e));
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const result = useMemo(() => {
        if (!generalInsightsData || !implementationData || !consultingData || !bdData) {
            return { data: null, processingError: null };
        }

        try {
            // Wähle Zweig basierend auf deltaView mit Fallback auf den anderen Zweig falls einer fehlt
            const generalInsights = (deltaView === 'YoY' ? generalInsightsData.YTD : generalInsightsData.QoQ) || generalInsightsData.YTD || generalInsightsData.QoQ;
            
            if (!generalInsights) throw new Error("Keine validen Insight-Zweige (YTD/QoQ) gefunden.");

            const {
                executiveSummaryPoints = [],
                topInsights = [],
                otherInsights = [],
                currentPeriodLabel = "",
                previousPeriodLabel = ""
            } = generalInsights;

            const implViewData = (deltaView === 'YoY' ? implementationData.YTD : implementationData.QoQ) || implementationData.YTD || implementationData.QoQ || {};
            const consViewData = (deltaView === 'YoY' ? consultingData.YTD : consultingData.QoQ) || consultingData.YTD || consultingData.QoQ || {};
            const bdViewData = (deltaView === 'YoY' ? bdData.YTD : bdData.QoQ) || bdData.YTD || bdData.QoQ || {};

             const structuredExecutiveSummaries = {
                implementierung: {
                    yoy: implementationData.YTD?.executiveSummaryPoints || [],
                    qoq: implementationData.QoQ?.executiveSummaryPoints || []
                },
                consulting: {
                    yoy: consultingData.YTD?.executiveSummaryPoints || [],
                    qoq: consultingData.QoQ?.executiveSummaryPoints || []
                },
                bd: {
                    yoy: bdData.YTD?.executiveSummaryPoints || [],
                    qoq: bdData.QoQ?.executiveSummaryPoints || []
                }
            };
            
            const data = {
                currentPeriodLabel,
                previousPeriodLabel,
                executiveSummaryPoints,
                topInsights,
                otherInsights,
                implementierungData: implViewData.topInsights || implViewData.cards || [],
                executiveSummaries: structuredExecutiveSummaries,
                businessDevelopmentData: {
                    executiveSummaryPoints: {
                        yoy: bdData.YTD?.executiveSummaryPoints || [],
                        qoq: bdData.QoQ?.executiveSummaryPoints || []
                    },
                    insights: bdViewData.cards || bdViewData.topInsights || []
                },
                consultingData: {
                    executiveSummaryPoints: {
                        yoy: consultingData.YTD?.executiveSummaryPoints || [],
                        qoq: consultingData.QoQ?.executiveSummaryPoints || []
                    },
                    insights: consViewData.cards || consViewData.topInsights || []
                },
            };
            return { data, processingError: null };
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : String(e);
            console.error("Fehler bei der Datenverarbeitung:", e);
            return { data: null, processingError: errorMessage };
        }
    }, [generalInsightsData, implementationData, consultingData, bdData, deltaView]);
    
    return { data: result.data, loading, error: error || result.processingError };
};

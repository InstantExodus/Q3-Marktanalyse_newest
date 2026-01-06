
// FIX: Provide definitions for shared TypeScript types.
export type PillType = 'faktisch' | 'geparst' | 'klassifiziert' | 'semantik' | 'teilweise_klassifiziert';

export type DeltaView = 'QoQ' | 'YoY';

// For general "other insights"
export interface Insight {
    id: string;
    title: string;
    trend: string;
    pill: PillType;
    provenance: string;
    details: {
        latest_share?: number;
        count?: number;
        delta_qoq?: number;
        delta_yoy?: number;
        deltaType: 'pp' | 'rel';
        caveats?: string[];
    };
}

// For main dashboard "top insights"
export interface TopInsight {
    id: string;
    title: string;
    subtitle: string;
    value: number | string; // Updated to allow strings (e.g. "SAP")
    referenceValue?: string | number; // New field for reference value (e.g. previous top client)
    delta: number; // The change, as a decimal
    valueType: 'share' | 'currency' | 'count' | 'string'; // Added 'string'
    unit?: string; // New field for units (e.g., "Ausschreibungen")
    prefix?: string; // Added optional prefix (e.g. "Angabequote ")
    deltaType: 'pp' | 'rel'; // pp for percentage points, rel for relative
    provenance: PillType;
    interpretation?: string | string[]; // Can be a single string or an array of strings
    detailData?: any; // This will hold the specific data for the modal/detail view
    calculationNote?: string;
    previewData?: { label: string; value: string; subValue?: string }[]; // New: For custom preview content
}

// For executive summaries
export interface SummaryPoint {
    title: string;
    description: string;
    icon: string;
}
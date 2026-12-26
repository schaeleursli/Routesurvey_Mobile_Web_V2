export interface Overlay {
  type: 'arrow' | 'line' | 'rect' | 'circle' | 'text' | 'path';
  color?: string;
  strokeWidth?: number;
  // Arrow/Line
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  // Rect
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  // Circle
  cx?: number;
  cy?: number;
  r?: number;
  // Text
  text?: string;
  fontSize?: number;
  // Path
  d?: string;
}

export interface Photo {
    id: string;
    uri?: string;
    url?: string;
    timestamp?: string;
    caption?: string;
    photoNotes?: string;
    overlays?: Overlay[];
}

export interface RoadIdentity {
    display?: string | null;
    name?: string | null;
    refPrimary?: string | null;
    refs?: string[];
    source?: string;
    confidence?: number;
    manualOverride?: boolean;
    updatedAt?: string;
}

export interface SurveyPoint {
    id: string;
    category: string;
    type?: string;
    subtype?: string;
    distance?: number;
    lat?: number;
    lng?: number;
    gps?: { lat: number; lng: number; accuracy?: number };
    workflowStatus?: string;
    roadName?: string;
    road?: RoadIdentity;
    notes?: string;
    photos?: Photo[];
    dimensions?: Record<string, number | string | boolean | null>;
}

export interface SchemaField {
    key: string;
    label: string;
    type: 'number' | 'text' | 'select' | 'boolean';
    unit?: string;
    min?: number;
    max?: number;
    step?: number;
    placeholder?: string;
    options?: string[];
    forTypes?: string[];
    forSubtypes?: string[];
}

interface Choice { id: string; label: string; icon?: string }

export interface SurveySchemaV1 {
    config: {
        types: (Choice & { subtypes?: Choice[] })[];
        fields?: SchemaField[];
    };
}

export function getSubtypes(schema: SurveySchemaV1, type?: string | null) {
    return schema.config.types.find(item => item.id === type)?.subtypes ?? [];
}

export function getVisibleDimensionFields(schema: SurveySchemaV1, type?: string | null, subtype?: string | null) {
    return (schema.config.fields ?? []).filter(field =>
        (!field.forTypes?.length || (type && field.forTypes.includes(type))) &&
        (!field.forSubtypes?.length || !subtype || field.forSubtypes.includes(subtype))
    );
}

export type KpiStatus = 'empty' | 'partial' | 'complete';
export type Kpis = Record<'photos' | 'notes' | 'data' | 'overall', KpiStatus>;

export function computeKpis(_schema: SurveySchemaV1, point: SurveyPoint): Kpis {
    const photos = point.photos?.length ? 'complete' : 'empty';
    const notes = point.notes?.trim() ? 'complete' : 'empty';
    const data = Object.values(point.dimensions ?? {}).some(value =>
        value != null && (typeof value !== 'string' || value.trim() !== '')
    ) ? 'complete' : 'empty';
    const overall = photos === notes && notes === data ? data : 'partial';
    return { photos, notes, data, overall };
}

import type { ProjectTemplate } from '@/types/project';

export type ProjectShowData = {
    id: string;
    name: string;
    description?: string;
    color: string;
    status: 'active' | 'archived';
    statusLabel: string;
    template: ProjectTemplate;
    templateLabel: string;
    startedOn: string;
    seedBudget: number;
    goalType: string;
    goalTypeLabel: string;
    goalTarget: number;
    goalDueOn: string;
    modules: string[];
    moduleLabels: string[];
    currency: string;
    currencyExponent: number;
    creator: { id: number; name: string } | null;
    takenColors?: string[];
};

export type ProjectShowProps = {
    project: ProjectShowData;
    tabs: { label: string; href: string; current: boolean }[];
    headcountBatches: ProjectHeadcountBatchData[];
};

export type ProjectHeadcountBatchData = {
    id: string;
    name: string;
    startedOn: string;
    openingCount: number;
    currentCount: number;
    peakCount: number;
    departureCount: number;
    departureRate: number;
    currentDay: number;
    events: ProjectHeadcountEventData[];
};

export type ProjectHeadcountEventData = {
    id: string;
    reason: 'opening' | 'entry' | 'loss' | 'reform';
    quantity: number;
    headcountDelta: number;
    occurredAt: string;
    day: number;
    note: string | null;
};

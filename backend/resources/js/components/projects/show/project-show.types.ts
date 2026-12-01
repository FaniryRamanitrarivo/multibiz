import type { ProjectTemplate } from '@/types/project';

export type ProjectShowData = {
    id: string;
    name: string;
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
};

export type ProjectShowProps = {
    project: ProjectShowData;
    tabs: { label: string; href: string; current: boolean }[];
};

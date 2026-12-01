import type { ProjectTemplate } from '@/types/project';

export type ProjectSectionId =
    | 'overview'
    | 'lots'
    | 'animals'
    | 'weight'
    | 'sales'
    | 'stock'
    | 'planning'
    | 'history'
    | 'tasks'
    | 'settings';

export type ProjectSection = {
    id: ProjectSectionId;
    label: string;
    description: string;
};

const SECTION_CATALOG: Record<ProjectSectionId, ProjectSection> = {
    overview: {
        id: 'overview',
        label: "Vue d'ensemble",
        description: '',
    },
    lots: {
        id: 'lots',
        label: 'Lots',
        description: 'Les bandes, leur effectif et leurs résultats seront regroupés ici.',
    },
    animals: {
        id: 'animals',
        label: 'Effectif',
        description: 'Les entrées, pertes et évolutions de l’effectif seront suivies ici.',
    },
    weight: {
        id: 'weight',
        label: 'Pesées',
        description: 'Les relevés de poids et la croissance seront affichés ici.',
    },
    sales: {
        id: 'sales',
        label: 'Ventes',
        description: 'Les ventes et leurs résultats seront présentés ici.',
    },
    stock: {
        id: 'stock',
        label: 'Ressources et stock',
        description: 'Les ressources, achats et niveaux de stock seront suivis ici.',
    },
    planning: {
        id: 'planning',
        label: 'Planifier',
        description: 'Le calendrier des soins et des prochaines étapes sera affiché ici.',
    },
    history: {
        id: 'history',
        label: 'Historique',
        description: 'Les événements et changements du projet seront consultables ici.',
    },
    tasks: {
        id: 'tasks',
        label: 'Tâches',
        description: 'Les tâches liées à ce projet seront regroupées ici.',
    },
    settings: {
        id: 'settings',
        label: 'Réglages',
        description: 'Les paramètres de ce projet pourront être gérés ici.',
    },
};

const TEMPLATE_SECTIONS: Record<ProjectTemplate, ProjectSectionId[]> = {
    lots: [
        'overview',
        'lots',
        'animals',
        'weight',
        'sales',
        'stock',
        'planning',
        'history',
        'settings',
    ],
    herd: [
        'overview',
        'animals',
        'weight',
        'sales',
        'stock',
        'history',
        'settings',
    ],
    resale: ['overview', 'stock', 'sales', 'history', 'tasks', 'settings'],
    simple: ['overview', 'sales', 'history', 'settings'],
};

const SECTION_MODULE: Partial<Record<ProjectSectionId, string>> = {
    lots: 'lots',
    animals: 'animals',
    weight: 'weight',
    sales: 'sales',
    stock: 'stock',
};

export function getProjectSections(
    template: ProjectTemplate,
    enabledModules: string[],
): ProjectSection[] {
    return TEMPLATE_SECTIONS[template]
        .filter((id) => {
            const requiredModule = SECTION_MODULE[id];

            return !requiredModule || enabledModules.includes(requiredModule);
        })
        .map((id) => SECTION_CATALOG[id]);
}

export function getActiveProjectSection(
    sections: ProjectSection[],
    url: string,
): ProjectSection {
    const query = url.split('?')[1]?.split('#')[0] ?? '';
    const requestedId = new URLSearchParams(query).get('section');

    return (
        sections.find((section) => section.id === requestedId) ??
        sections[0]
    );
}

export function buildProjectSectionTabs(
    sections: ProjectSection[],
    baseHref: string,
    activeSectionId: ProjectSectionId,
): { label: string; href: string; current: boolean }[] {
    const hashIndex = baseHref.indexOf('#');
    const hrefWithoutHash =
        hashIndex === -1 ? baseHref : baseHref.slice(0, hashIndex);
    const hash = hashIndex === -1 ? '' : baseHref.slice(hashIndex);
    const queryIndex = hrefWithoutHash.indexOf('?');
    const basePath =
        queryIndex === -1
            ? hrefWithoutHash
            : hrefWithoutHash.slice(0, queryIndex);
    const query =
        queryIndex === -1 ? '' : hrefWithoutHash.slice(queryIndex + 1);

    return sections.map((section) => {
        const params = new URLSearchParams(query);
        params.set('section', section.id);

        return {
            label: section.label,
            href: `${basePath}?${params.toString()}${hash}`,
            current: section.id === activeSectionId,
        };
    });
}

import {
    Bird,
    Boxes,
    ShoppingBag,
    Wallet,
    type LucideIcon,
} from 'lucide-react';

import type { ProjectTemplate } from '@/types/project';

type ProjectTrackingInfo = {
    title: string;
    module: string;
    description: string;
    icon: LucideIcon;
};

const TRACKING_BY_TEMPLATE: Record<ProjectTemplate, ProjectTrackingInfo> = {
    lots: {
        title: 'Suivi par lots',
        module: 'lots',
        description:
            'Les effectifs, pertes et résultats de chaque lot apparaîtront ici.',
        icon: Boxes,
    },
    herd: {
        title: 'Suivi de l’effectif',
        module: 'animals',
        description:
            'Les évolutions de l’effectif et les données de production apparaîtront ici.',
        icon: Bird,
    },
    resale: {
        title: 'Suivi du stock',
        module: 'stock',
        description: 'Les produits en stock et les ventes apparaîtront ici.',
        icon: ShoppingBag,
    },
    simple: {
        title: 'Suivi de l’activité',
        module: 'sales',
        description: 'Les recettes et dépenses de votre activité apparaîtront ici.',
        icon: Wallet,
    },
};

export function getProjectTracking(
    template: ProjectTemplate,
): ProjectTrackingInfo {
    return TRACKING_BY_TEMPLATE[template];
}

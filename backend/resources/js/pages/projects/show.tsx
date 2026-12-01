import { Head, usePage } from '@inertiajs/react';
import {
    Bird,
    Boxes,
    ShoppingBag,
    Wallet,
    type LucideIcon,
} from 'lucide-react';

import { ProjectHeader } from '@/components/project-header';
import { ProjectOverview } from '@/components/projects/show/project-overview';
import { ProjectSectionPlaceholder } from '@/components/projects/show/project-section-placeholder';
import {
    getProjectSections,
    type ProjectTemplate,
} from '@/components/projects/show/project-sections';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatAmount, formatDate, goalUnitLabel } from '@/lib/utils';

interface ProjectOverview {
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
}

interface ProjectShowProps {
    project: ProjectOverview;
    tabs: { label: string; href: string; current: boolean }[];
}

const TRACKING_BY_TEMPLATE: Record<
    ProjectTemplate,
    { title: string; module: string; description: string; icon: LucideIcon }
> = {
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
        description:
            'Les produits en stock et les ventes apparaîtront ici.',
        icon: ShoppingBag,
    },
    simple: {
        title: 'Suivi de l’activité',
        module: 'sales',
        description:
            'Les recettes et dépenses de votre activité apparaîtront ici.',
        icon: Wallet,
    },
};

function formatNumber(value: number): string {
    return new Intl.NumberFormat('fr-FR').format(value);
}

function formatGoalTarget(project: ProjectOverview): string {
    const isMonetary =
        project.goalType === 'capital_recovery' ||
        project.goalType === 'margin_target';

    if (isMonetary) {
        return formatAmount(
            project.goalTarget,
            project.currency,
            project.currencyExponent,
        );
    }

    const unit = goalUnitLabel(project.goalType, project.currency);

    return `${formatNumber(project.goalTarget)} ${unit}`;
}

function getSectionFromUrl(url: string): string | null {
    const query = url.split('?')[1]?.split('#')[0] ?? '';

    return new URLSearchParams(query).get('section');
}

export default function ProjectShow({ project, tabs }: ProjectShowProps) {
    const { url } = usePage();
    const sections = getProjectSections(project.template, project.modules);
    const activeSection =
        sections.find((section) => section.id === getSectionFromUrl(url)) ??
        sections[0];
    const baseHref = tabs[0]?.href ?? `/projects/${project.id}`;
    const [basePath, query = ''] = baseHref.split('?');
    const projectTabs = sections.map((section) => {
        const params = new URLSearchParams(query);
        params.set('section', section.id);

        return {
            label: section.label,
            href: `${basePath}?${params.toString()}`,
            current: section.id === activeSection.id,
        };
    });
    const tracking = TRACKING_BY_TEMPLATE[project.template];
    const TrackingIcon = tracking.icon;
    const trackingEnabled = project.modules.includes(tracking.module);
    const statusTone = project.status === 'active' ? 'primary' : 'slate';
    const meta = [
        `depuis le ${formatDate(project.startedOn)}`,
        project.statusLabel,
        project.creator ? `créé par ${project.creator.name}` : null,
    ]
        .filter(Boolean)
        .join(' · ');

    return (
        <>
            <Head title={project.name} />
            <div className="flex flex-col gap-5">
                <ProjectHeader
                    backHref="/dashboard"
                    backLabel="Tous les projets"
                    name={project.name}
                    color={project.color}
                    verdictLabel="À compléter"
                    verdictTone={statusTone}
                    modelLabel={project.templateLabel}
                    meta={meta}
                    tabs={projectTabs}
                />

                {activeSection.id === 'overview' ? (
                    <>
                        <ProjectOverview
                            seedBudget={project.seedBudget}
                            goalTitle={`${project.goalTypeLabel} (${formatGoalTarget(project)})`}
                            currency={project.currency}
                            currencyExponent={project.currencyExponent}
                        />

                        <div className="grid gap-4 xl:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <div className="flex items-center gap-2">
                                        <TrackingIcon
                                            aria-hidden="true"
                                            className="size-4 text-primary-text"
                                        />
                                        <CardTitle className="text-base">
                                            {tracking.title}
                                        </CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-start gap-3 rounded-xl border border-border bg-bg p-4">
                                        <div className="flex flex-col gap-1">
                                            <p className="m-0 text-sm font-medium">
                                                {trackingEnabled
                                                    ? 'Aucune donnée enregistrée'
                                                    : 'Module non activé'}
                                            </p>
                                            <p className="m-0 text-sm leading-relaxed text-muted">
                                                {trackingEnabled
                                                    ? tracking.description
                                                    : 'Activez ce module dans les réglages du projet pour suivre ces données.'}
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Modules du projet
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {project.moduleLabels.length > 0 ? (
                                    <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                                        {project.moduleLabels.map((label) => (
                                            <li
                                                key={label}
                                                className="rounded-full border border-border px-3 py-1 text-sm text-text2"
                                            >
                                                {label}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="m-0 text-sm text-muted">
                                        Aucun module n’est activé pour ce projet.
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </>
                ) : (
                    <ProjectSectionPlaceholder section={activeSection} />
                )}
            </div>
        </>
    );
}

ProjectShow.layout = {
    headTitle: 'Projet',
    mainTitle: 'Vue d’ensemble',
};

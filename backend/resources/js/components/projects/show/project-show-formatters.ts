import type { ProjectShowData } from '@/components/projects/show/project-show.types';
import { formatAmount, formatDate, goalUnitLabel } from '@/lib/utils';

function formatNumber(value: number): string {
    return new Intl.NumberFormat('fr-FR').format(value);
}

export function formatProjectGoalTarget(project: ProjectShowData): string {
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

export function formatProjectMeta(project: ProjectShowData): string {
    return [
        `depuis le ${formatDate(project.startedOn)}`,
        project.statusLabel,
        project.creator ? `créé par ${project.creator.name}` : null,
    ]
        .filter(Boolean)
        .join(' · ');
}

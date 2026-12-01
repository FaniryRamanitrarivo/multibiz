import { getProjectTracking } from '@/components/projects/show/project-tracking';
import type { ProjectShowData } from '@/components/projects/show/project-show.types';
import { ProjectOverview } from '@/components/projects/show/project-overview';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatProjectGoalTarget } from '@/components/projects/show/project-show-formatters';

function ProjectOverviewContent({ project }: { project: ProjectShowData }) {
    const tracking = getProjectTracking(project.template);
    const TrackingIcon = tracking.icon;
    const trackingEnabled = project.modules.includes(tracking.module);

    return (
        <>
            <ProjectOverview
                seedBudget={project.seedBudget}
                goalTitle={`${project.goalTypeLabel} (${formatProjectGoalTarget(project)})`}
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
    );
}

export { ProjectOverviewContent };

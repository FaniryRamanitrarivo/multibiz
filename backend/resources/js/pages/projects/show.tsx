import { Head, usePage } from '@inertiajs/react';

import { ProjectHeader } from '@/components/project-header';
import { ProjectHeadcountContent } from '@/components/projects/show/project-headcount-content';
import { ProjectOverviewContent } from '@/components/projects/show/project-overview-content';
import { ProjectSectionPlaceholder } from '@/components/projects/show/project-section-placeholder';
import { ProjectSettingsContent } from '@/components/projects/show/project-settings-content';
import {
    buildProjectSectionTabs,
    getActiveProjectSection,
    getProjectSections,
} from '@/components/projects/show/project-sections';
import { formatProjectMeta } from '@/components/projects/show/project-show-formatters';
import type { ProjectShowProps } from '@/components/projects/show/project-show.types';

export default function ProjectShow({
    project,
    tabs,
    headcountBatches,
}: ProjectShowProps) {
    const { url } = usePage();
    const sections = getProjectSections(project.template, project.modules);
    const activeSection = getActiveProjectSection(sections, url);
    const projectTabs = buildProjectSectionTabs(
        sections,
        tabs[0]?.href ?? `/projects/${project.id}`,
        activeSection.id,
    );
    const statusTone = project.status === 'active' ? 'primary' : 'slate';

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
                    meta={formatProjectMeta(project)}
                    tabs={projectTabs}
                />

                {activeSection.id === 'overview' ? (
                    <ProjectOverviewContent project={project} />
                ) : activeSection.id === 'animals' ? (
                    <ProjectHeadcountContent batches={headcountBatches} />
                ) : activeSection.id === 'settings' ? (
                    <ProjectSettingsContent
                        project={project}
                        takenColors={project.takenColors ?? []}
                    />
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

import { EmptyState } from '@/components/ui/empty-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ProjectSection } from '@/components/projects/show/project-sections';

function ProjectSectionPlaceholder({ section }: { section: ProjectSection }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base">{section.label}</CardTitle>
            </CardHeader>
            <CardContent>
                <EmptyState
                    title={`La section « ${section.label} » arrive bientôt`}
                    description={section.description}
                />
            </CardContent>
        </Card>
    );
}

export { ProjectSectionPlaceholder };

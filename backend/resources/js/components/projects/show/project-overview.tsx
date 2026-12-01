import { CalendarDays } from 'lucide-react';

import {
    TrajectoryChart,
    TrajectoryXAxis,
} from '@/components/charts/trajectory-chart';
import { projectOverviewDemoData } from '@/components/projects/show/project-overview-demo-data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GoalCard } from '@/components/ui/goal-card';
import { InfoNote } from '@/components/ui/info-note';
import { StatTile } from '@/components/ui/stat-tile';
import { formatAmount } from '@/lib/utils';

function ProjectOverview({
    seedBudget,
    goalTitle,
    currency,
    currencyExponent,
}: {
    seedBudget: number;
    goalTitle: string;
    currency: string;
    currencyExponent: number;
}) {
    const demo = projectOverviewDemoData;

    return (
        <div className="flex flex-col gap-5">
            <InfoNote>
                Les indicateurs, objectifs et données de trajectoire ci-dessous
                sont des exemples statiques; ils seront reliés aux données du
                projet dans une prochaine étape.
            </InfoNote>

            <section
                aria-label="Indicateurs du projet"
                className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
            >
                <StatTile
                    label="Capital investi"
                    value={formatAmount(
                        seedBudget,
                        currency,
                        currencyExponent,
                    )}
                    sub="Capital de départ"
                />
                <StatTile
                    label="Résultat cumulé"
                    value={`+ ${formatAmount(
                        demo.cumulativeResult,
                        currency,
                        currencyExponent,
                    )}`}
                    sub={`${demo.soldBatches} bandes vendues`}
                    valueColor="var(--pos)"
                />
                <StatTile
                    label="Capital récupéré"
                    value={`${demo.recoveredCapitalPercent} %`}
                    sub="Donnée de démonstration"
                    variant="featured"
                />
                <StatTile
                    label="Temps passé"
                    value={`${demo.hoursSpent} h`}
                    sub="Donnée de démonstration"
                />
                <StatTile
                    label="Effectif actuel"
                    value={`${demo.currentHeadcount} poulets`}
                    sub={demo.currentBatchLabel}
                />
            </section>

            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Objectifs</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3 md:grid-cols-2">
                    <GoalCard
                        title={goalTitle}
                        badgeLabel={demo.goals[0].badgeLabel}
                        badgeTone={demo.goals[0].badgeTone}
                        progress={demo.goals[0].progress}
                        progressColor={demo.goals[0].progressColor}
                        left={demo.goals[0].left}
                        right={demo.goals[0].right}
                    />
                    <GoalCard
                        title="Maintenir les pertes sous 5 % par bande"
                        badgeLabel={demo.goals[1].badgeLabel}
                        badgeTone={demo.goals[1].badgeTone}
                        progress={demo.goals[1].progress}
                        progressColor={demo.goals[1].progressColor}
                        left={demo.goals[1].left}
                        right={demo.goals[1].right}
                    />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-base">
                        Trajectoire du projet
                    </CardTitle>
                    <p className="m-0 max-w-3xl text-sm leading-relaxed text-muted">
                        Argent cumulé du projet, capital compris. La courbe et
                        sa projection sont des données de démonstration.
                    </p>
                </CardHeader>
                <CardContent className="flex flex-col gap-2">
                    <TrajectoryChart
                        ariaLabel="Trajectoire financière de démonstration du projet"
                        domain={demo.trajectory.domain}
                        height={220}
                        realPoints={demo.trajectory.realPoints}
                        projectionPoints={demo.trajectory.projectionPoints}
                        yTicks={demo.trajectory.yTicks}
                        saleTags={demo.trajectory.saleTags}
                    />
                    <TrajectoryXAxis
                        domain={demo.trajectory.domain}
                        xTicks={demo.trajectory.xTicks}
                    />
                    <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-xs text-text2">
                        <span className="flex items-center gap-2">
                            <span className="size-2 rounded-full bg-chart" />
                            Réalisé
                        </span>
                        <span className="flex items-center gap-2">
                            <span className="h-0 w-5 border-t-2 border-dashed border-chart" />
                            Projection
                        </span>
                        <span className="flex items-center gap-1.5 text-muted">
                            <CalendarDays aria-hidden="true" size={14} />
                            Ventes des bandes
                        </span>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export { ProjectOverview };

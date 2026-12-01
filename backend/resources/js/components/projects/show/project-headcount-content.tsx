import { StepLineChart } from '@/components/charts/step-line-chart';
import { projectHeadcountDemoData } from '@/components/projects/show/project-headcount-demo-data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { InfoNote } from '@/components/ui/info-note';
import { StatTile } from '@/components/ui/stat-tile';

function ProjectHeadcountContent() {
    const { startingCount, currentDay, plannedSaleDay, events } =
        projectHeadcountDemoData;
    const currentCount = events.reduce(
        (count, event) => count - event.qty,
        startingCount,
    );
    const lossCount = events
        .filter((event) => event.kind === 'death')
        .reduce((count, event) => count + event.qty, 0);
    const lossRate =
        startingCount === 0 ? 0 : (lossCount / startingCount) * 100;
    const formatPercent = new Intl.NumberFormat('fr-FR', {
        maximumFractionDigits: 1,
    });

    return (
        <section
            aria-label="Suivi de l’effectif"
            className="flex flex-col gap-5"
        >
            <InfoNote>
                Les chiffres affichés sont des exemples de démonstration. Ils
                seront reliés aux mouvements du projet dans une prochaine
                étape.
            </InfoNote>

            <div className="grid gap-3 sm:grid-cols-3">
                <StatTile
                    label="Effectif actuel"
                    value={`${currentCount} animaux`}
                    sub={`Jour ${currentDay}`}
                />
                <StatTile
                    label="Pertes"
                    value={`${lossCount} animaux`}
                    sub={`${formatPercent.format(lossRate)} % de l’effectif initial`}
                    variant="alert"
                />
                <StatTile
                    label="Effectif initial"
                    value={`${startingCount} animaux`}
                    sub="Au démarrage du suivi"
                />
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">
                            Évolution de l’effectif
                        </CardTitle>
                        <p className="m-0 text-sm leading-relaxed text-muted">
                            Effectif restant et pertes enregistrées depuis le
                            début du suivi.
                        </p>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-2">
                        <StepLineChart
                            ariaLabel={`Effectif de démonstration : ${startingCount} animaux au départ, ${lossCount} pertes, ${currentCount} aujourd’hui`}
                            domain={{ xMax: 56, yMax: 90 }}
                            height={220}
                            start={startingCount}
                            events={events}
                            projection={{
                                currentDay,
                                planDay: plannedSaleDay,
                            }}
                            yTicks={[0, 30, 60, 90].map((value) => ({
                                value,
                                label: String(value),
                            }))}
                        />
                        <div
                            aria-hidden="true"
                            className="ml-[42px] flex justify-between text-[11px] text-muted"
                        >
                            {[0, 14, 28, 42, 56].map((day) => (
                                <span key={day}>J{day}</span>
                            ))}
                        </div>
                        <p className="m-0 pt-2 text-xs text-muted">
                            La ligne pointillée indique la vente prévue à J
                            {plannedSaleDay}.
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">
                            Mouvements récents
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {events.length > 0 ? (
                            <ul
                                aria-label="Mouvements récents de l’effectif"
                                className="m-0 flex list-none flex-col divide-y divide-border p-0"
                            >
                                {[...events].reverse().map((event) => (
                                    <li
                                        key={event.id}
                                        className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                                    >
                                        <div className="flex flex-col gap-1">
                                            <span className="text-sm font-medium">
                                                {event.description}
                                            </span>
                                            <span className="text-xs text-muted">
                                                {event.dateLabel}
                                            </span>
                                        </div>
                                        <span className="num shrink-0 text-sm font-semibold text-neg">
                                            − {event.qty}{' '}
                                            {event.qty === 1 ? 'animal' : 'animaux'}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="m-0 text-sm text-muted">
                                Aucun mouvement d’effectif enregistré.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </section>
    );
}

export { ProjectHeadcountContent };

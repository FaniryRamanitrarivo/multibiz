import { useState } from 'react';

import { StepLineChart } from '@/components/charts/step-line-chart';
import type {
    ProjectHeadcountBatchData,
    ProjectHeadcountEventData,
} from '@/components/projects/show/project-show.types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { StatTile } from '@/components/ui/stat-tile';

const REASON_LABELS: Record<ProjectHeadcountEventData['reason'], string> = {
    opening: 'Effectif initial',
    entry: 'Entrée',
    loss: 'Perte',
    reform: 'Réforme',
};

function formatDate(date: string): string {
    return new Intl.DateTimeFormat('fr-FR', {
        dateStyle: 'medium',
        timeZone: 'UTC',
    }).format(new Date(`${date}T00:00:00Z`));
}

function ProjectHeadcountContent({
    batches,
}: {
    batches: ProjectHeadcountBatchData[];
}) {
    const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
    const batch =
        batches.find(({ id }) => id === selectedBatchId) ?? batches[0];

    if (!batch) {
        return (
            <EmptyState
                title="Aucun lot enregistré"
                description="Créez un lot pour saisir son effectif initial et suivre ses entrées, pertes et réformes."
            />
        );
    }

    const chartEvents = batch.events
        .filter((event) => event.reason !== 'opening')
        .map((event) => ({
            day: event.day,
            qty: event.quantity,
            kind: event.reason === 'entry' ? 'entry' : event.reason,
        }));
    const xMax = Math.max(56, batch.currentDay);
    const yMax = Math.max(10, Math.ceil(batch.peakCount / 10) * 10);
    const yTicks = [0, Math.round(yMax / 3), Math.round((yMax * 2) / 3), yMax];
    const xTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
        Math.round(xMax * ratio),
    );

    return (
        <section
            aria-label="Suivi de l’effectif"
            className="flex flex-col gap-5"
        >
            <div className="flex flex-col gap-2 sm:max-w-xs">
                <Label htmlFor="headcount-batch">Lot suivi</Label>
                <Select
                    value={batch.id}
                    onValueChange={setSelectedBatchId}
                >
                    <SelectTrigger id="headcount-batch">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {batches.map((item) => (
                            <SelectItem key={item.id} value={item.id}>
                                {item.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
                <StatTile
                    label="Effectif actuel"
                    value={`${batch.currentCount} animaux`}
                    sub={batch.name}
                />
                <StatTile
                    label="Sorties cumulées"
                    value={`${batch.departureCount} animaux`}
                    sub={`${batch.departureRate.toLocaleString('fr-FR')} % de l’effectif initial`}
                    variant="alert"
                />
                <StatTile
                    label="Effectif initial"
                    value={`${batch.openingCount} animaux`}
                    sub={`Depuis le ${formatDate(batch.startedOn)}`}
                />
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">
                            Évolution de l’effectif
                        </CardTitle>
                        <p className="m-0 text-sm leading-relaxed text-muted">
                            Effectif restant et sorties enregistrées depuis le
                            début du lot.
                        </p>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-2">
                        <StepLineChart
                            ariaLabel={`Effectif du lot ${batch.name} : ${batch.openingCount} animaux au départ et ${batch.currentCount} actuellement`}
                            domain={{ xMax, yMax }}
                            height={220}
                            start={batch.openingCount}
                            events={chartEvents}
                            currentDay={batch.currentDay}
                            yTicks={yTicks.map((value) => ({
                                value,
                                label: String(value),
                            }))}
                        />
                        <div
                            aria-hidden="true"
                            className="ml-[42px] flex justify-between text-[11px] text-muted"
                        >
                            {xTicks.map((day) => (
                                <span key={day}>J{day}</span>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">
                            Mouvements récents
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul
                            aria-label="Mouvements récents de l’effectif"
                            className="m-0 flex list-none flex-col divide-y divide-border p-0"
                        >
                            {[...batch.events].reverse().map((event) => (
                                <li
                                    key={event.id}
                                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                                >
                                    <div className="flex flex-col gap-1">
                                        <span className="text-sm font-medium">
                                            {event.note ||
                                                REASON_LABELS[event.reason]}
                                        </span>
                                        <span className="text-xs text-muted">
                                            {formatDate(event.occurredAt)}
                                        </span>
                                    </div>
                                    <span
                                        className={`num shrink-0 text-sm font-semibold ${
                                            event.headcountDelta > 0
                                                ? 'text-pos'
                                                : 'text-neg'
                                        }`}
                                    >
                                        {event.headcountDelta > 0 ? '+' : '−'}{' '}
                                        {event.quantity}{' '}
                                        {event.quantity === 1
                                            ? 'animal'
                                            : 'animaux'}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </div>
        </section>
    );
}

export { ProjectHeadcountContent };

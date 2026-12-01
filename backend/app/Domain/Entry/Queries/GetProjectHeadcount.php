<?php

namespace App\Domain\Entry\Queries;

use App\Domain\Entry\Enums\EntryType;
use App\Domain\Entry\Enums\HeadcountReason;
use App\Domain\Entry\Models\Entry;
use App\Domain\Project\Models\Batch;
use App\Domain\Project\Models\Project;
use Illuminate\Support\Carbon;
use LogicException;

class GetProjectHeadcount
{
    /**
     * @return list<array{
     *     id: string,
     *     name: string,
     *     startedOn: string,
     *     openingCount: int,
     *     currentCount: int,
     *     peakCount: int,
     *     departureCount: int,
     *     departureRate: float,
     *     currentDay: int,
     *     events: list<array{
     *         id: string,
     *         reason: string,
     *         quantity: int,
     *         headcountDelta: int,
     *         occurredAt: string,
     *         day: int,
     *         note: string|null
     *     }>
     * }>
     */
    public function handle(Project $project): array
    {
        if (! in_array('animals', $project->modules, true)) {
            return [];
        }

        return array_values($project->batches()
            ->with(['entries' => fn ($query) => $query
                ->where('type', EntryType::HEADCOUNT->value)
                ->orderBy('occurred_at')
                ->orderBy('recorded_at')
                ->orderBy('id')])
            ->orderBy('started_on')
            ->orderBy('name')
            ->get()
            ->map(fn (Batch $batch): array => $this->presentBatch($batch, $project))
            ->all());
    }

    /**
     * @return array{
     *     id: string,
     *     name: string,
     *     startedOn: string,
     *     openingCount: int,
     *     currentCount: int,
     *     peakCount: int,
     *     departureCount: int,
     *     departureRate: float,
     *     currentDay: int,
     *     events: list<array{
     *         id: string,
     *         reason: string,
     *         quantity: int,
     *         headcountDelta: int,
     *         occurredAt: string,
     *         day: int,
     *         note: string|null
     *     }>
     * }
     */
    private function presentBatch(Batch $batch, Project $project): array
    {
        $entries = $batch->entries;
        $opening = $entries->first(
            fn (Entry $entry): bool => $entry->headcount_reason === HeadcountReason::OPENING,
        );

        if (! $opening) {
            throw new LogicException("Batch {$batch->id} has no opening headcount entry.");
        }

        if ($opening->quantity === null) {
            throw new LogicException("Batch {$batch->id} has an invalid opening entry.");
        }

        $balance = 0;
        $peakCount = 0;
        $departureCount = 0;
        $events = [];

        foreach ($entries as $entry) {
            if (
                $entry->headcount_reason === null
                || $entry->quantity === null
                || $entry->headcount_delta === null
            ) {
                throw new LogicException("Entry {$entry->id} has incomplete headcount data.");
            }

            $balance += $entry->headcount_delta;
            $peakCount = max($peakCount, $balance);

            if ($entry->headcount_reason->isDeparture()) {
                $departureCount += $entry->quantity;
            }

            $events[] = [
                'id' => $entry->id,
                'reason' => $entry->headcount_reason->value,
                'quantity' => $entry->quantity,
                'headcountDelta' => $entry->headcount_delta,
                'occurredAt' => $entry->occurred_at->toDateString(),
                'day' => (int) $batch->started_on->diffInDays($entry->occurred_at),
                'note' => $entry->note,
            ];
        }

        $openingCount = $opening->quantity;
        $today = Carbon::today($project->organization->timezone);

        return [
            'id' => $batch->id,
            'name' => $batch->name,
            'startedOn' => $batch->started_on->toDateString(),
            'openingCount' => $openingCount,
            'currentCount' => $balance,
            'peakCount' => $peakCount,
            'departureCount' => $departureCount,
            'departureRate' => round(($departureCount / $openingCount) * 100, 1),
            'currentDay' => max(0, (int) $batch->started_on->diffInDays($today)),
            'events' => $events,
        ];
    }
}

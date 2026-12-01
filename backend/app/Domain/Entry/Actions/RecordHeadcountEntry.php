<?php

namespace App\Domain\Entry\Actions;

use App\Domain\Entry\Data\RecordHeadcountData;
use App\Domain\Entry\Enums\EntryType;
use App\Domain\Entry\Enums\HeadcountReason;
use App\Domain\Entry\Models\Entry;
use App\Domain\Identity\Models\User;
use App\Domain\Project\Models\Batch;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RecordHeadcountEntry
{
    public function handle(
        Batch $batch,
        RecordHeadcountData $data,
        User $actor,
    ): Entry {
        return DB::transaction(function () use ($batch, $data, $actor): Entry {
            $lockedBatch = Batch::query()
                ->lockForUpdate()
                ->findOrFail($batch->id);
            $occurredAt = Carbon::parse($data->occurredAt);

            if ($data->quantity < 1) {
                throw ValidationException::withMessages([
                    'quantity' => 'La quantité doit être supérieure à zéro.',
                ]);
            }

            if ($occurredAt->lt($lockedBatch->started_on)) {
                throw ValidationException::withMessages([
                    'occurred_at' => 'La date doit être égale ou postérieure au démarrage du lot.',
                ]);
            }

            $today = Carbon::today($lockedBatch->project->organization->timezone);

            if ($occurredAt->gt($today)) {
                throw ValidationException::withMessages([
                    'occurred_at' => 'La date ne peut pas être dans le futur.',
                ]);
            }

            $openingEntry = $lockedBatch->entries()
                ->where('headcount_reason', HeadcountReason::OPENING->value)
                ->first();

            if ($data->reason === HeadcountReason::OPENING && $openingEntry) {
                throw ValidationException::withMessages([
                    'opening_count' => 'L’effectif initial de ce lot a déjà été enregistré.',
                ]);
            }

            if ($data->reason !== HeadcountReason::OPENING && ! $openingEntry) {
                throw ValidationException::withMessages([
                    'reason' => 'L’effectif initial doit être enregistré avant les mouvements.',
                ]);
            }

            $delta = $data->reason->delta($data->quantity);
            $dailyDeltas = [];

            foreach ($lockedBatch->entries()->whereNotNull('headcount_delta')->get() as $entry) {
                $entryDate = $entry->occurred_at->toDateString();
                $dailyDeltas[$entryDate] = ($dailyDeltas[$entryDate] ?? 0) + (int) $entry->headcount_delta;
            }

            $occurredOn = $occurredAt->toDateString();
            $dailyDeltas[$occurredOn] = ($dailyDeltas[$occurredOn] ?? 0) + $delta;
            ksort($dailyDeltas);

            $balance = 0;

            foreach ($dailyDeltas as $dailyDelta) {
                $balance += $dailyDelta;

                if ($balance < 0) {
                    throw ValidationException::withMessages([
                        'quantity' => 'Le mouvement ne peut pas rendre l’effectif négatif.',
                    ]);
                }
            }

            return $lockedBatch->entries()->create([
                'project_id' => $lockedBatch->project_id,
                'created_by' => $actor->id,
                'type' => EntryType::HEADCOUNT,
                'quantity' => $data->quantity,
                'headcount_delta' => $delta,
                'headcount_reason' => $data->reason,
                'occurred_at' => $occurredAt->toDateString(),
                'recorded_at' => now(),
                'note' => $data->note,
            ]);
        });
    }
}

<?php

namespace App\Domain\Project\Actions;

use App\Domain\Entry\Actions\RecordHeadcountEntry;
use App\Domain\Entry\Data\RecordHeadcountData;
use App\Domain\Entry\Enums\HeadcountReason;
use App\Domain\Identity\Models\User;
use App\Domain\Project\Data\CreateBatchData;
use App\Domain\Project\Models\Batch;
use App\Domain\Project\Models\Project;
use Illuminate\Support\Facades\DB;

class CreateBatch
{
    public function __construct(
        private readonly RecordHeadcountEntry $recordHeadcountEntry,
    ) {}

    public function handle(
        Project $project,
        CreateBatchData $data,
        User $actor,
    ): Batch {
        return DB::transaction(function () use ($project, $data, $actor): Batch {
            $batch = $project->batches()->create([
                'name' => $data->name,
                'started_on' => $data->startedOn,
            ]);

            $this->recordHeadcountEntry->handle(
                $batch,
                new RecordHeadcountData(
                    reason: HeadcountReason::OPENING,
                    quantity: $data->openingCount,
                    occurredAt: $data->startedOn,
                    note: $data->note,
                ),
                $actor,
            );

            return $batch;
        });
    }
}

<?php

namespace App\Http\Controllers;

use App\Domain\Entry\Actions\RecordHeadcountEntry;
use App\Domain\Entry\Data\RecordHeadcountData;
use App\Domain\Project\Models\Batch;
use App\Domain\Project\Models\Project;
use App\Http\Requests\RecordHeadcountEntryRequest;
use Illuminate\Http\RedirectResponse;

class HeadcountEntryController extends Controller
{
    public function store(
        RecordHeadcountEntryRequest $request,
        Project $project,
        Batch $batch,
        RecordHeadcountEntry $recordHeadcountEntry,
    ): RedirectResponse {
        $recordHeadcountEntry->handle(
            $batch,
            RecordHeadcountData::from($request->validated()),
            $request->user(),
        );

        return to_route('projects.show', [
            'project' => $project,
            'section' => 'animals',
        ]);
    }
}

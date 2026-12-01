<?php

namespace App\Http\Controllers;

use App\Domain\Project\Actions\CreateBatch;
use App\Domain\Project\Data\CreateBatchData;
use App\Domain\Project\Models\Project;
use App\Http\Requests\CreateBatchRequest;
use Illuminate\Http\RedirectResponse;

class BatchController extends Controller
{
    public function store(
        CreateBatchRequest $request,
        Project $project,
        CreateBatch $createBatch,
    ): RedirectResponse {
        $createBatch->handle(
            $project,
            CreateBatchData::from($request->validated()),
            $request->user(),
        );

        return to_route('projects.show', [
            'project' => $project,
            'section' => 'animals',
        ]);
    }
}

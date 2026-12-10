<?php

namespace App\Domain\Project\Actions;

use App\Domain\Project\Models\Project;

class DeleteProject
{
    public function handle(Project $project): void
    {
        $project->delete(); // Soft delete
    }
}
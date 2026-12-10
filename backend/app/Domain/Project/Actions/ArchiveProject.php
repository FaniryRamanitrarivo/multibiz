<?php

namespace App\Domain\Project\Actions;

use App\Domain\Project\Models\Project;

class ArchiveProject
{
    public function handle(Project $project): Project
    {
        $project->status = $project->status::ARCHIVED;
        $project->save();

        return $project;
    }
}
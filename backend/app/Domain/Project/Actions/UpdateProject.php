<?php

namespace App\Domain\Project\Actions;

use App\Domain\Project\Models\Project;
use App\Domain\Project\Data\ProjectData;
use App\Support\Money;

class UpdateProject
{
    public function handle(Project $project, ProjectData $data): Project
    {
        $currency = $project->organization->currency->value;

        $project->name = $data->name;
        $project->project_template = $data->projectTemplate;
        $project->graph_color = $data->graphColor;
        $project->started_on = $data->startedOn;
        $project->seed_budget = Money::fromMajorUnits($data->seedBudget, $currency)->amount;
        $project->goal_type = $data->goalType;
        $project->goal_target = $this->goalTargetInStorageUnits($data, $currency);
        $project->goal_due_on = $data->goalDueOn;
        $project->modules = $data->modules;
        $project->description = $data->description;

        $project->save();

        return $project;
    }

    private function goalTargetInStorageUnits(ProjectData $data, string $currency): int
    {
        return $data->goalType->isMonetary()
            ? Money::fromMajorUnits($data->goalTarget, $currency)->amount
            : (int) round($data->goalTarget);
    }
}
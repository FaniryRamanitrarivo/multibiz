<?php

namespace App\Domain\Project\Actions;

use App\Domain\Project\Data\ProjectData;
use App\Domain\Project\Data\ProjectSettingsData;
use App\Domain\Project\Models\Project;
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

        // Handle settings JSON column
        if ($data->settings !== null) {
            $project->settings = $this->mergeSettings($project->settings, $data->settings);
        }

        $project->save();

        return $project;
    }

    private function mergeSettings(array $currentSettings, ProjectSettingsData $newSettings): array
    {
        $settings = $currentSettings;

        // Only update fields that are explicitly provided (not null)
        if ($newSettings->profitableThreshold !== null) {
            $settings['profitable_threshold'] = $newSettings->profitableThreshold;
        }
        if ($newSettings->watchThreshold !== null) {
            $settings['watch_threshold'] = $newSettings->watchThreshold;
        }
        if ($newSettings->verdictFromBatches !== null) {
            $settings['verdict_from_batches'] = $newSettings->verdictFromBatches;
        }
        if ($newSettings->calendarSteps !== null) {
            $settings['calendar_steps'] = $newSettings->calendarSteps;
        }
        if ($newSettings->expenseCategories !== null) {
            $settings['expense_categories'] = $newSettings->expenseCategories;
        }
        if ($newSettings->salesCategories !== null) {
            $settings['sales_categories'] = $newSettings->salesCategories;
        }
        if ($newSettings->unitLabel !== null) {
            $settings['unit_label'] = $newSettings->unitLabel;
        }
        if ($newSettings->cycleLabel !== null) {
            $settings['cycle_label'] = $newSettings->cycleLabel;
        }
        if ($newSettings->weightUnit !== null) {
            $settings['weight_unit'] = $newSettings->weightUnit;
        }
        if ($newSettings->recipeSummary !== null) {
            $settings['recipe_summary'] = $newSettings->recipeSummary;
        }

        return $settings;
    }

    private function goalTargetInStorageUnits(ProjectData $data, string $currency): int
    {
        return $data->goalType->isMonetary()
            ? Money::fromMajorUnits($data->goalTarget, $currency)->amount
            : (int) round($data->goalTarget);
    }
}

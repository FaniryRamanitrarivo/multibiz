<?php

namespace App\Domain\Project\Actions;

use App\Domain\Identity\Models\User;
use App\Domain\Project\Data\ProjectData;
use App\Domain\Project\Data\ProjectSettingsData;
use App\Domain\Project\Models\Project;
use App\Support\Money;

/**
 * Creates a project owned by the acting user's organization.
 */
class CreateProject
{
    public function handle(User $user, ProjectData $data): Project
    {
        $currency = $user->organization->currency->value;

        // organization_id and created_by aren't mass-assignable (see Project's
        // #[Fillable]) — the relation sets organization_id, created_by is set
        // directly, same convention as CreateOrganization::handle.
        $project = $user->organization->projects()->make([
            'name' => $data->name,
            'project_template' => $data->projectTemplate,
            'graph_color' => $data->graphColor,
            'started_on' => $data->startedOn,
            'seed_budget' => Money::fromMajorUnits($data->seedBudget, $currency)->amount,
            'goal_type' => $data->goalType,
            'goal_target' => $this->goalTargetInStorageUnits($data, $currency),
            'goal_due_on' => $data->goalDueOn,
            'modules' => $data->modules,
            'description' => $data->description,
        ]);

        $project->created_by = $user->id;

        // Handle settings JSON column
        if ($data->settings !== null) {
            $project->settings = $this->buildSettings($data->settings);
        }

        $project->save();

        return $project;
    }

    private function goalTargetInStorageUnits(ProjectData $data, string $currency): int
    {
        return $data->goalType->isMonetary()
            ? Money::fromMajorUnits($data->goalTarget, $currency)->amount
            : (int) round($data->goalTarget);
    }

    private function buildSettings(ProjectSettingsData $settings): array
    {
        $result = [];

        if ($settings->profitableThreshold !== null) {
            $result['profitable_threshold'] = $settings->profitableThreshold;
        }
        if ($settings->watchThreshold !== null) {
            $result['watch_threshold'] = $settings->watchThreshold;
        }
        if ($settings->verdictFromBatches !== null) {
            $result['verdict_from_batches'] = $settings->verdictFromBatches;
        }
        if ($settings->calendarSteps !== null && $settings->calendarSteps !== []) {
            $result['calendar_steps'] = $settings->calendarSteps;
        }
        if ($settings->expenseCategories !== null && $settings->expenseCategories !== []) {
            $result['expense_categories'] = $settings->expenseCategories;
        }
        if ($settings->salesCategories !== null && $settings->salesCategories !== []) {
            $result['sales_categories'] = $settings->salesCategories;
        }
        if ($settings->unitLabel !== null) {
            $result['unit_label'] = $settings->unitLabel;
        }
        if ($settings->cycleLabel !== null) {
            $result['cycle_label'] = $settings->cycleLabel;
        }
        if ($settings->weightUnit !== null) {
            $result['weight_unit'] = $settings->weightUnit;
        }
        if ($settings->recipeSummary !== null) {
            $result['recipe_summary'] = $settings->recipeSummary;
        }

        return $result;
    }
}

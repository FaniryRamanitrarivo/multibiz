<?php

namespace App\Http\Requests;

use App\Domain\Project\Data\ProjectSettingsData;
use App\Domain\Project\Enums\ProjectColor;
use App\Domain\Project\Enums\ProjectGoalType;
use App\Domain\Project\Enums\ProjectModule;
use App\Domain\Project\Enums\ProjectTemplate;
use App\Domain\Project\Models\Project;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProjectRequest extends FormRequest
{
    /**
     * Only an owner or manager can create projects — see `ProjectPolicy`.
     */
    public function authorize(): bool
    {
        if ($project = $this->route('project')) {
            return $this->user()?->can('update', $project) ?? false;
        }

        return $this->user()?->can('create', Project::class) ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $goalTarget = ['required', 'numeric', 'min:0'];

        if ($this->input('goal_type') === ProjectGoalType::LOSS_LIMIT->value) {
            $goalTarget[] = 'max:100';
        }

        return [
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'project_template' => ['required', Rule::enum(ProjectTemplate::class)],
            'graph_color' => [
                'required',
                Rule::enum(ProjectColor::class),
                Rule::unique('projects', 'graph_color')
                    ->where('organization_id', $this->user()?->organization_id)
                    ->when($this->route('project'), function ($query, $project) {
                        return $query->ignore($project->id);
                    }),
            ],
            'started_on' => ['required', 'date'],
            'seed_budget' => ['required', 'numeric', 'min:0'],
            'goal_type' => ['required', Rule::enum(ProjectGoalType::class)],
            'goal_target' => $goalTarget,
            'goal_due_on' => ['required', 'date', 'after:started_on'],
            'modules' => ['present', 'array'],
            'modules.*' => [Rule::enum(ProjectModule::class)],
            'description' => ['nullable', 'string', 'max:1000'],
            // Settings fields (stored in project.settings JSON column)
            'profitable_threshold' => ['nullable', 'integer', 'min:0'],
            'watch_threshold' => ['nullable', 'integer', 'min:0', 'max:100'],
            'verdict_from_batches' => ['nullable', 'integer', 'min:1', 'max:3'],
            'calendar_steps' => ['nullable', 'array'],
            'calendar_steps.*.id' => ['required', 'string'],
            'calendar_steps.*.day' => ['required', 'string'],
            'calendar_steps.*.title' => ['required', 'string'],
            'calendar_steps.*.subtitle' => ['required', 'string'],
            'calendar_steps.*.is_task' => ['required', 'boolean'],
            'expense_categories' => ['nullable', 'array'],
            'expense_categories.*.id' => ['required', 'string'],
            'expense_categories.*.name' => ['required', 'string'],
            'expense_categories.*.count' => ['required', 'integer', 'min:0'],
            'sales_categories' => ['nullable', 'array'],
            'sales_categories.*.id' => ['required', 'string'],
            'sales_categories.*.name' => ['required', 'string'],
            'sales_categories.*.count' => ['required', 'integer', 'min:0'],
            'unit_label' => ['nullable', 'string', 'max:100'],
            'cycle_label' => ['nullable', 'string', 'max:100'],
            'weight_unit' => ['nullable', 'string', 'max:100'],
            'recipe_summary' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * Get the settings data as a ProjectSettingsData object.
     */
    public function getSettingsData(): ProjectSettingsData
    {
        $validated = $this->validated();

        return new ProjectSettingsData(
            profitableThreshold: array_key_exists('profitable_threshold', $validated)
                ? ($validated['profitable_threshold'] !== null ? (int) $validated['profitable_threshold'] : null)
                : null,
            watchThreshold: array_key_exists('watch_threshold', $validated)
                ? ($validated['watch_threshold'] !== null ? (int) $validated['watch_threshold'] : null)
                : null,
            verdictFromBatches: array_key_exists('verdict_from_batches', $validated)
                ? ($validated['verdict_from_batches'] !== null ? (int) $validated['verdict_from_batches'] : null)
                : null,
            calendarSteps: array_key_exists('calendar_steps', $validated)
                ? $validated['calendar_steps']
                : null,
            expenseCategories: array_key_exists('expense_categories', $validated)
                ? $validated['expense_categories']
                : null,
            salesCategories: array_key_exists('sales_categories', $validated)
                ? $validated['sales_categories']
                : null,
            unitLabel: array_key_exists('unit_label', $validated) ? $validated['unit_label'] : null,
            cycleLabel: array_key_exists('cycle_label', $validated) ? $validated['cycle_label'] : null,
            weightUnit: array_key_exists('weight_unit', $validated) ? $validated['weight_unit'] : null,
            recipeSummary: array_key_exists('recipe_summary', $validated) ? $validated['recipe_summary'] : null,
        );
    }
}

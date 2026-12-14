<?php

namespace App\Http\Controllers;

use App\Domain\Entry\Queries\GetProjectHeadcount;
use App\Domain\Project\Actions\ArchiveProject;
use App\Domain\Project\Actions\CreateProject;
use App\Domain\Project\Actions\DeleteProject;
use App\Domain\Project\Actions\UpdateProject;
use App\Domain\Project\Data\ProjectData;
use App\Domain\Project\Enums\ProjectColor;
use App\Domain\Project\Enums\ProjectGoalType;
use App\Domain\Project\Enums\ProjectModule;
use App\Domain\Project\Enums\ProjectTemplate;
use App\Domain\Project\Models\Project;
use App\Http\Requests\ProjectRequest;
use App\Support\Money;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function create(): Response
    {
        Gate::authorize('create', Project::class);

        $user = auth()->user();

        $takenColors = Project::where('organization_id', $user->organization_id)
            ->get()
            ->map(fn (Project $project) => $project->graph_color->value)
            ->all();

        return Inertia::render('projects/create', [
            'templates' => ProjectTemplate::definitions(),
            'colors' => ProjectColor::options(),
            'takenColors' => $takenColors,
            'goalTypes' => ProjectGoalType::options(),
            'modules' => ProjectModule::catalog(),
            'currency' => $user->organization->currency->value,
        ]);
    }

    public function store(ProjectRequest $request, CreateProject $createProject): RedirectResponse
    {
        $projectData = ProjectData::from($request->validated());
        $projectData->settings = $request->getSettingsData();
        $project = $createProject->handle(
            $request->user(),
            $projectData,
        );

        return redirect()->route('projects.show', $project);
    }

    public function show(Project $project, GetProjectHeadcount $getProjectHeadcount): Response
    {
        Gate::authorize('view', $project);

        $project->loadMissing(['creator', 'organization']);
        $currency = $project->organization->currency->value;
        $goalType = $project->goal_type;

        // Get taken colors for the color picker
        $takenColors = Project::where('organization_id', $project->organization_id)
            ->where('id', '!=', $project->id)
            ->get()
            ->map(fn (Project $p) => $p->graph_color->value)
            ->all();

        // Get settings from the JSON column (with defaults if null)
        $settings = $project->settings ?? [];

        return Inertia::render('projects/show', [
            'headcountBatches' => $getProjectHeadcount->handle($project),
            'project' => [
                'id' => $project->id,
                'name' => $project->name,
                'description' => $project->description ?? '',
                'color' => 'var(--'.$project->graph_color->value.')',
                'status' => $project->status->value,
                'statusLabel' => $project->status->label(),
                'template' => $project->project_template->value,
                'templateLabel' => $project->project_template->label(),
                'startedOn' => $project->started_on->toDateString(),
                'seedBudget' => (new Money(
                    $project->seed_budget,
                    $currency,
                ))->toMajorUnits(),
                'goalType' => $goalType->value,
                'goalTypeLabel' => $goalType->label(),
                'goalTarget' => $goalType->isMonetary()
                    ? (new Money($project->goal_target, $currency))->toMajorUnits()
                    : $project->goal_target,
                'goalDueOn' => $project->goal_due_on->toDateString(),
                'modules' => $project->modules,
                'currencyExponent' => $project->organization->currency->exponent(),
                'moduleLabels' => collect(ProjectModule::catalog())
                    ->filter(fn (array $module) => in_array(
                        $module['value'],
                        $project->modules,
                        true,
                    ))
                    ->map(fn (array $module) => $module['label'])
                    ->values()
                    ->all(),
                'currency' => $currency,
                'creator' => $project->creator
                    ? ['id' => $project->creator->id, 'name' => $project->creator->name]
                    : null,
                'takenColors' => $takenColors,
                // Settings from JSON column
                'profitableThreshold' => $settings['profitable_threshold'] ?? 250000,
                'watchThreshold' => $settings['watch_threshold'] ?? 8,
                'verdictFromBatches' => $settings['verdict_from_batches'] ?? '2',
                'calendarSteps' => $settings['calendar_steps'] ?? [],
                'expenseCategories' => $settings['expense_categories'] ?? [],
                'salesCategories' => $settings['sales_categories'] ?? [],
                'unitLabel' => $settings['unit_label'] ?? '',
                'cycleLabel' => $settings['cycle_label'] ?? '',
                'weightUnit' => $settings['weight_unit'] ?? '',
                'recipeSummary' => $settings['recipe_summary'] ?? '',
            ],
            'tabs' => [[
                'label' => 'Vue d\'ensemble',
                'href' => route('projects.show', $project),
                'current' => true,
            ]],
        ]);
    }

    public function update(ProjectRequest $request, UpdateProject $updateProject, Project $project): RedirectResponse
    {
        Gate::authorize('update', $project);

        $projectData = ProjectData::from($request->validated());
        $projectData->settings = $request->getSettingsData();
        $updateProject->handle(
            $project,
            $projectData,
        );

        return Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Projet mis à jour.',
        ])->back();
    }

    public function archive(ArchiveProject $archiveProject, Project $project): RedirectResponse
    {
        Gate::authorize('archive', $project);

        $archivedProject = $archiveProject->handle($project);

        return redirect()->route('dashboard')
            ->with('flash.success', 'Projet archivé.');
    }

    public function destroy(DeleteProject $deleteProject, Project $project): RedirectResponse
    {
        Gate::authorize('delete', $project);

        $deleteProject->handle($project);

        return redirect()->route('dashboard')
            ->with('flash.success', 'Projet supprimé.');
    }
}

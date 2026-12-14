<?php

use App\Domain\Identity\Models\User;
use App\Domain\Organization\Enums\Role;
use App\Domain\Project\Models\Project;

test('updating project settings stores complete values and can remove lists', function () {
    $user = User::factory()->forOrganization(null, Role::Owner)->create();
    $project = Project::factory()->for($user->organization)->create([
        'settings' => [
            'profitable_threshold' => 250000,
            'watch_threshold' => 8,
            'verdict_from_batches' => 2,
            'calendar_steps' => [
                ['id' => 'old', 'day' => '1', 'title' => 'Ancien', 'subtitle' => '', 'is_task' => false],
            ],
            'expense_categories' => [
                ['id' => 'old-expense', 'name' => 'Aliment', 'count' => 2],
            ],
            'sales_categories' => [
                ['id' => 'old-sales', 'name' => 'Restaurant', 'count' => 1],
            ],
        ],
    ]);

    $settingsUrl = route('projects.show', $project).'?section=settings';

    $this->from($settingsUrl)->actingAs($user)->put(route('projects.update', $project), [
        'name' => 'Poulets reformes',
        'project_template' => $project->project_template->value,
        'graph_color' => $project->graph_color->value,
        'started_on' => $project->started_on->toDateString(),
        'seed_budget' => $project->seed_budget,
        'goal_type' => $project->goal_type->value,
        'goal_target' => $project->goal_target,
        'goal_due_on' => $project->goal_due_on->toDateString(),
        'modules' => ['lots', 'sales'],
        'description' => 'Description mise a jour',
        'profitable_threshold' => 300000,
        'watch_threshold' => 12,
        'verdict_from_batches' => 3,
        'calendar_steps' => [],
        'expense_categories' => [],
        'sales_categories' => [],
        'unit_label' => 'Poulets',
        'cycle_label' => 'Bande 45 jours',
        'weight_unit' => 'kg',
        'recipe_summary' => 'Recette standard',
    ])->assertRedirect($settingsUrl)
        ->assertInertiaFlash('toast.type', 'success')
        ->assertInertiaFlash('toast.message', 'Projet mis à jour.');

    $project->refresh();

    expect($project->name)->toBe('Poulets reformes')
        ->and($project->modules)->toBe(['lots', 'sales'])
        ->and($project->description)->toBe('Description mise a jour')
        ->and($project->settings['profitable_threshold'])->toBe(300000)
        ->and($project->settings['watch_threshold'])->toBe(12)
        ->and($project->settings['verdict_from_batches'])->toBe(3)
        ->and($project->settings['calendar_steps'])->toBe([])
        ->and($project->settings['expense_categories'])->toBe([])
        ->and($project->settings['sales_categories'])->toBe([])
        ->and($project->settings['unit_label'])->toBe('Poulets')
        ->and($project->settings['cycle_label'])->toBe('Bande 45 jours')
        ->and($project->settings['weight_unit'])->toBe('kg')
        ->and($project->settings['recipe_summary'])->toBe('Recette standard');
});

test('entry and viewer roles cannot update a project', function (Role $role) {
    $user = User::factory()->forOrganization(null, $role)->create();
    $project = Project::factory()->for($user->organization)->create();

    $this->actingAs($user)
        ->put(route('projects.update', $project), [
            'name' => 'Modification interdite',
        ])
        ->assertForbidden();

    expect($project->refresh()->name)->not->toBe('Modification interdite');
})->with([Role::Entry, Role::Viewer]);

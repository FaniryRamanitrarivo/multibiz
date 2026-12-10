<?php

use App\Domain\Identity\Models\User;
use App\Domain\Organization\Enums\Role;
use App\Domain\Project\Models\Project;

test('owner can archive a project', function () {
    $user = User::factory()->forOrganization(null, Role::Owner)->create();
    $project = Project::factory()->for($user->organization)->create([
        'status' => 'active',
    ]);

    $response = $this->actingAs($user)
        ->put(route('projects.archive', $project))
        ->assertRedirect(route('dashboard'))
        ->assertSessionHas('flash.success', 'Projet archivé.');

    $project->refresh();
    expect($project->status->value)->toBe('archived');
});

test('manager can archive a project', function () {
    $user = User::factory()->forOrganization(null, Role::Manager)->create();
    $project = Project::factory()->for($user->organization)->create([
        'status' => 'active',
    ]);

    $response = $this->actingAs($user)
        ->put(route('projects.archive', $project))
        ->assertRedirect(route('dashboard'))
        ->assertSessionHas('flash.success', 'Projet archivé.');

    $project->refresh();
    expect($project->status->value)->toBe('archived');
});

test('entry cannot archive a project', function () {
    $user = User::factory()->forOrganization(null, Role::Entry)->create();
    $project = Project::factory()->for($user->organization)->create([
        'status' => 'active',
    ]);

    $this->actingAs($user)
        ->put(route('projects.archive', $project))
        ->assertForbidden();

    $project->refresh();
    expect($project->status->value)->toBe('active');
});

test('viewer cannot archive a project', function () {
    $user = User::factory()->forOrganization(null, Role::Viewer)->create();
    $project = Project::factory()->for($user->organization)->create([
        'status' => 'active',
    ]);

    $this->actingAs($user)
        ->put(route('projects.archive', $project))
        ->assertForbidden();

    $project->refresh();
    expect($project->status->value)->toBe('active');
});

test('user from another organization cannot archive a project', function () {
    $owner = User::factory()->forOrganization(null, Role::Owner)->create();
    $otherUser = User::factory()->forOrganization(null, Role::Owner)->create();
    $project = Project::factory()->for($owner->organization)->create([
        'status' => 'active',
    ]);

    $this->actingAs($otherUser)
        ->put(route('projects.archive', $project))
        ->assertForbidden();

    $project->refresh();
    expect($project->status->value)->toBe('active');
});

test('owner can delete a project permanently', function () {
    $user = User::factory()->forOrganization(null, Role::Owner)->create();
    $project = Project::factory()->for($user->organization)->create();

    $response = $this->actingAs($user)
        ->delete(route('projects.destroy', $project))
        ->assertRedirect(route('dashboard'))
        ->assertSessionHas('flash.success', 'Projet supprimé.');

    // Project should be soft deleted
    expect(Project::where('id', $project->id)->count())->toBe(0);
    // But can be found with withTrashed
    expect(Project::withTrashed()->where('id', $project->id)->count())->toBe(1);
});

test('manager cannot delete a project permanently', function () {
    $user = User::factory()->forOrganization(null, Role::Manager)->create();
    $project = Project::factory()->for($user->organization)->create();

    $this->actingAs($user)
        ->delete(route('projects.destroy', $project))
        ->assertForbidden();

    expect(Project::count())->toBe(1);
});

test('entry cannot delete a project permanently', function () {
    $user = User::factory()->forOrganization(null, Role::Entry)->create();
    $project = Project::factory()->for($user->organization)->create();

    $this->actingAs($user)
        ->delete(route('projects.destroy', $project))
        ->assertForbidden();

    expect(Project::count())->toBe(1);
});

test('viewer cannot delete a project permanently', function () {
    $user = User::factory()->forOrganization(null, Role::Viewer)->create();
    $project = Project::factory()->for($user->organization)->create();

    $this->actingAs($user)
        ->delete(route('projects.destroy', $project))
        ->assertForbidden();

    expect(Project::count())->toBe(1);
});

test('user from another organization cannot delete a project', function () {
    $owner = User::factory()->forOrganization(null, Role::Owner)->create();
    $otherUser = User::factory()->forOrganization(null, Role::Owner)->create();
    $project = Project::factory()->for($owner->organization)->create();

    $this->actingAs($otherUser)
        ->delete(route('projects.destroy', $project))
        ->assertForbidden();

    expect(Project::count())->toBe(1);
});

test('guest cannot archive a project', function () {
    $project = Project::factory()->create();

    $this->put(route('projects.archive', $project))
        ->assertRedirect(route('login'));
});

test('guest cannot delete a project', function () {
    $project = Project::factory()->create();

    $this->delete(route('projects.destroy', $project))
        ->assertRedirect(route('login'));
});
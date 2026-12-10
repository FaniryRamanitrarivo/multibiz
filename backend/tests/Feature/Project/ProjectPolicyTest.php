<?php

use App\Domain\Identity\Models\User;
use App\Domain\Organization\Enums\Role;
use App\Domain\Project\Models\Project;

test('owner and manager can create projects', function (Role $role) {
    $user = User::factory()->forOrganization(null, $role)->create();

    expect($user->can('create', Project::class))->toBeTrue();
})->with([Role::Owner, Role::Manager]);

test('entry and viewer cannot create projects', function (Role $role) {
    $user = User::factory()->forOrganization(null, $role)->create();

    expect($user->can('create', Project::class))->toBeFalse();
})->with([Role::Entry, Role::Viewer]);

test('a user with no organization cannot create projects', function () {
    $user = User::factory()->create();

    expect($user->can('create', Project::class))->toBeFalse();
});

test('only owner and manager can archive a project', function (Role $role) {
    $user = User::factory()->forOrganization(null, $role)->create();
    $project = Project::factory()->for($user->organization)->create();

    if ($role === Role::Owner || $role === Role::Manager) {
        expect($user->can('archive', $project))->toBeTrue();
    } else {
        expect($user->can('archive', $project))->toBeFalse();
    }
})->with([Role::Owner, Role::Manager, Role::Entry, Role::Viewer]);

test('only owner can delete a project permanently', function (Role $role) {
    $user = User::factory()->forOrganization(null, $role)->create();
    $project = Project::factory()->for($user->organization)->create();

    if ($role === Role::Owner) {
        expect($user->can('delete', $project))->toBeTrue();
    } else {
        expect($user->can('delete', $project))->toBeFalse();
    }
})->with([Role::Owner, Role::Manager, Role::Entry, Role::Viewer]);

<?php

use App\Domain\Entry\Enums\EntryType;
use App\Domain\Entry\Enums\HeadcountReason;
use App\Domain\Entry\Models\Entry;
use App\Domain\Identity\Models\User;
use App\Domain\Organization\Enums\Role;
use App\Domain\Project\Enums\ProjectTemplate;
use App\Domain\Project\Models\Batch;
use App\Domain\Project\Models\Project;
use Tests\TestCase;

function headcountTestProject(User $user, array $overrides = []): Project
{
    return Project::factory()->for($user->organization)->create([
        'project_template' => ProjectTemplate::LOTS,
        'started_on' => '2026-01-01',
        'modules' => ['lots', 'animals'],
        ...$overrides,
    ]);
}

function createHeadcountBatch(
    TestCase $test,
    User $user,
    Project $project,
    int $openingCount = 10,
): Batch {
    $test->actingAs($user)->post(
        route('projects.batches.store', $project),
        [
            'name' => 'Bande 4',
            'started_on' => '2026-09-01',
            'opening_count' => $openingCount,
        ],
    )->assertRedirect(route('projects.show', [
        'project' => $project,
        'section' => 'animals',
    ]));

    return Batch::query()->sole();
}

test('creating a batch records its opening headcount as an immutable entry', function () {
    $user = User::factory()->forOrganization(null, Role::Owner)->create();
    $project = headcountTestProject($user);

    $batch = createHeadcountBatch($this, $user, $project, 80);
    $opening = Entry::query()->sole();

    expect($batch->project_id)->toBe($project->id)
        ->and($opening->project_id)->toBe($project->id)
        ->and($opening->batch_id)->toBe($batch->id)
        ->and($opening->type)->toBe(EntryType::HEADCOUNT)
        ->and($opening->headcount_reason)->toBe(HeadcountReason::OPENING)
        ->and($opening->quantity)->toBe(80)
        ->and($opening->headcount_delta)->toBe(80)
        ->and($opening->created_by)->toBe($user->id);
});

test('the project page exposes derived per-batch headcount and departure metrics', function () {
    $user = User::factory()->forOrganization(null, Role::Owner)->create();
    $project = headcountTestProject($user);
    $batch = createHeadcountBatch($this, $user, $project, 10);

    $this->actingAs($user)->post(
        route('projects.batches.headcount-entries.store', [
            'project' => $project,
            'batch' => $batch,
        ]),
        ['reason' => 'entry', 'quantity' => 4, 'occurred_at' => '2026-09-02'],
    )->assertRedirect();

    $this->actingAs($user)->post(
        route('projects.batches.headcount-entries.store', [
            'project' => $project,
            'batch' => $batch,
        ]),
        ['reason' => 'loss', 'quantity' => 2, 'occurred_at' => '2026-09-03'],
    )->assertRedirect();

    $this->actingAs($user)->post(
        route('projects.batches.headcount-entries.store', [
            'project' => $project,
            'batch' => $batch,
        ]),
        ['reason' => 'reform', 'quantity' => 1, 'occurred_at' => '2026-09-04'],
    )->assertRedirect();

    $this->actingAs($user)
        ->get(route('projects.show', [
            'project' => $project,
            'section' => 'animals',
        ]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('headcountBatches.0.id', $batch->id)
            ->where('headcountBatches.0.openingCount', 10)
            ->where('headcountBatches.0.currentCount', 11)
            ->where('headcountBatches.0.peakCount', 14)
            ->where('headcountBatches.0.departureCount', 3)
            ->where('headcountBatches.0.departureRate', 30)
            ->has('headcountBatches.0.events', 4)
            ->where('headcountBatches.0.events.0.reason', 'opening'));
});

test('a headcount departure cannot reduce a batch below zero', function () {
    $user = User::factory()->forOrganization(null, Role::Owner)->create();
    $project = headcountTestProject($user);
    $batch = createHeadcountBatch($this, $user, $project, 2);

    $this->actingAs($user)->post(
        route('projects.batches.headcount-entries.store', [
            'project' => $project,
            'batch' => $batch,
        ]),
        ['reason' => 'loss', 'quantity' => 3, 'occurred_at' => '2026-09-02'],
    )->assertSessionHasErrors('quantity');

    expect($batch->entries()->count())->toBe(1);
});

test('a retroactive departure cannot make a later headcount negative', function () {
    $user = User::factory()->forOrganization(null, Role::Owner)->create();
    $project = headcountTestProject($user);
    $batch = createHeadcountBatch($this, $user, $project, 10);

    $this->actingAs($user)->post(
        route('projects.batches.headcount-entries.store', [
            'project' => $project,
            'batch' => $batch,
        ]),
        ['reason' => 'loss', 'quantity' => 8, 'occurred_at' => '2026-09-05'],
    )->assertRedirect();

    $this->actingAs($user)->post(
        route('projects.batches.headcount-entries.store', [
            'project' => $project,
            'batch' => $batch,
        ]),
        ['reason' => 'loss', 'quantity' => 5, 'occurred_at' => '2026-09-02'],
    )->assertSessionHasErrors('quantity');

    expect($batch->entries()->count())->toBe(2);
});

test('only users allowed to record entries can change headcount', function (Role $role, int $status) {
    $user = User::factory()->forOrganization(null, $role)->create();
    $project = headcountTestProject($user);

    $this->actingAs($user)
        ->post(route('projects.batches.store', $project), [
            'name' => 'Bande 4',
            'started_on' => '2026-09-01',
            'opening_count' => 10,
        ])
        ->assertStatus($status);
})->with([
    'entry can record' => [Role::Entry, 302],
    'viewer cannot record' => [Role::Viewer, 403],
]);

test('a project without the animals module cannot create a batch', function () {
    $user = User::factory()->forOrganization(null, Role::Owner)->create();
    $project = headcountTestProject($user, ['modules' => ['lots']]);

    $this->actingAs($user)
        ->post(route('projects.batches.store', $project), [
            'name' => 'Bande 4',
            'started_on' => '2026-09-01',
            'opening_count' => 10,
        ])
        ->assertForbidden();

    expect(Batch::query()->count())->toBe(0);
});

test('entries cannot be updated or deleted', function () {
    $user = User::factory()->forOrganization(null, Role::Owner)->create();
    $project = headcountTestProject($user);
    $batch = createHeadcountBatch($this, $user, $project);
    $entry = $batch->entries()->sole();

    expect(fn () => $entry->update(['quantity' => 12]))
        ->toThrow(LogicException::class);
    expect(fn () => $entry->delete())->toThrow(LogicException::class);
});

test('a batch cannot be addressed through a different project', function () {
    $user = User::factory()->forOrganization(null, Role::Owner)->create();
    $project = headcountTestProject($user);
    $otherProject = headcountTestProject($user);
    $batch = createHeadcountBatch($this, $user, $otherProject);

    $this->actingAs($user)
        ->post(
            route('projects.batches.headcount-entries.store', [
                'project' => $project,
                'batch' => $batch,
            ]),
            ['reason' => 'loss', 'quantity' => 1, 'occurred_at' => '2026-09-02'],
        )
        ->assertNotFound();
});

<?php

namespace App\Domain\Project\Policies;

use App\Domain\Identity\Models\User;
use App\Domain\Project\Enums\ProjectModule;
use App\Domain\Project\Enums\ProjectStatus;
use App\Domain\Project\Models\Project;

class ProjectPolicy
{
    public function view(User $user, Project $project): bool
    {
        return $user->organization_id === $project->organization_id;
    }

    public function recordHeadcount(User $user, Project $project): bool
    {
        return $user->organization_id === $project->organization_id
            && $user->role?->canRecordEntries() === true
            && $project->status === ProjectStatus::ACTIVE
            && in_array(ProjectModule::ANIMALS->value, $project->modules, true);
    }

    /**
     * Only an owner or manager can create projects (CLAUDE.md rule 7) — `entry`
     * and `viewer` are denied.
     */
    public function create(User $user): bool
    {
        return $user->role?->canManageProjects() ?? false;
    }

    /**
     * Only an owner or manager can update projects.
     */
    public function update(User $user, Project $project): bool
    {
        return $user->organization_id === $project->organization_id
            && $user->role?->canManageProjects() === true;
    }

    /**
     * Only an owner or manager can archive projects.
     */
    public function archive(User $user, Project $project): bool
    {
        return $user->organization_id === $project->organization_id
            && $user->role?->canManageProjects() === true;
    }

    /**
     * Only an owner can delete projects permanently.
     */
    public function delete(User $user, Project $project): bool
    {
        return $user->organization_id === $project->organization_id
            && $user->role?->isOwner() === true;
    }
}

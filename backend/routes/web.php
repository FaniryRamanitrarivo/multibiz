<?php

use App\Http\Controllers\BatchController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\HeadcountEntryController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\ProjectController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => redirect()->to(auth()->check() ? route('dashboard') : route('login')))
    ->name('home');

// Placeholder landing page for authenticated users — replaced by the real
// dashboard once the Project/Finance/Analytics domains are rebuilt.
Route::middleware(['auth', 'verified'])->group(function () {

    Route::middleware('check-user-organization')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])
            ->name('dashboard');

        Route::get('/projects/create', [ProjectController::class, 'create'])
            ->name('projects.create');

        Route::post('/projects', [ProjectController::class, 'store'])
            ->name('projects.store');

        Route::put('/projects/{project}', [ProjectController::class, 'update'])
            ->name('projects.update');

        Route::put('/projects/{project}/archive', [ProjectController::class, 'archive'])
            ->name('projects.archive');

        Route::delete('/projects/{project}', [ProjectController::class, 'destroy'])
            ->name('projects.destroy');

        Route::post('/projects/{project}/batches', [BatchController::class, 'store'])
            ->name('projects.batches.store');

        Route::post(
            '/projects/{project}/batches/{batch}/headcount-entries',
            [HeadcountEntryController::class, 'store'],
        )->scopeBindings()->name('projects.batches.headcount-entries.store');

        Route::get('/projects/{project}', [ProjectController::class, 'show'])
            ->name('projects.show');
    });

    // Onboarding: only for users who don't have an organization yet.
    Route::middleware('user-without-organization')->group(function () {
        Route::get('/organization/create', [OrganizationController::class, 'create'])
            ->name('organization.create');

        Route::post('/organization/store', [OrganizationController::class, 'store'])
            ->name('organization.store');
    });
});

if (app()->environment('local')) {
    Route::inertia('_dev/ui', 'dev/ui')->name('dev.ui');
}

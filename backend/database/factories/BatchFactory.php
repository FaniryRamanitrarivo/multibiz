<?php

namespace Database\Factories;

use App\Domain\Project\Models\Batch;
use App\Domain\Project\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Batch>
 */
class BatchFactory extends Factory
{
    protected $model = Batch::class;

    public function definition(): array
    {
        return [
            'project_id' => Project::factory(),
            'name' => fake()->words(2, true),
            'started_on' => fake()->dateTimeBetween('-6 months', 'now'),
        ];
    }
}

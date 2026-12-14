<?php

namespace App\Domain\Project\Data;

use Spatie\LaravelData\Attributes\MapInputName;
use Spatie\LaravelData\Data;
use Spatie\LaravelData\Mappers\SnakeCaseMapper;

#[MapInputName(SnakeCaseMapper::class)]
class ProjectSettingsData extends Data
{
    public function __construct(
        /** Verdict threshold: profitable if margin per batch reaches this (minor units) */
        public ?int $profitableThreshold = null,

        /** Verdict threshold: watch if losses exceed this percentage */
        public ?int $watchThreshold = null,

        /** Verdict threshold: judge project starting from N batches (1, 2, or 3) */
        public ?int $verdictFromBatches = null,

        /** Calendar steps for a typical batch cycle */
        /** @var list<CalendarStepData> */
        public ?array $calendarSteps = null,

        /** Expense categories */
        /** @var list<CategoryItemData> */
        public ?array $expenseCategories = null,

        /** Sales categories */
        /** @var list<CategoryItemData> */
        public ?array $salesCategories = null,

        /** Unit label (e.g., "poulets") */
        public ?string $unitLabel = null,

        /** Cycle label (e.g., "bande · 45 jours") */
        public ?string $cycleLabel = null,

        /** Weight unit (e.g., "kg, moyenne de 10 sujets") */
        public ?string $weightUnit = null,

        /** Recipe summary */
        public ?string $recipeSummary = null,
    ) {}
}
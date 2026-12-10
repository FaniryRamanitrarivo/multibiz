<?php

namespace App\Domain\Project\Data;

use Spatie\LaravelData\Attributes\MapInputName;
use Spatie\LaravelData\Data;
use Spatie\LaravelData\Mappers\SnakeCaseMapper;

#[MapInputName(SnakeCaseMapper::class)]
class CalendarStepData extends Data
{
    public function __construct(
        public string $id,
        public string $day,
        public string $title,
        public string $subtitle,
        public bool $isTask,
    ) {}
}
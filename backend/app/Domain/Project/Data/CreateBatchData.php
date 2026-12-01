<?php

namespace App\Domain\Project\Data;

use Spatie\LaravelData\Attributes\MapInputName;
use Spatie\LaravelData\Data;
use Spatie\LaravelData\Mappers\SnakeCaseMapper;

#[MapInputName(SnakeCaseMapper::class)]
class CreateBatchData extends Data
{
    public function __construct(
        public string $name,
        public string $startedOn,
        public int $openingCount,
        public ?string $note = null,
    ) {}
}

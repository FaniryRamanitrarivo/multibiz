<?php

namespace App\Domain\Project\Data;

use Spatie\LaravelData\Attributes\MapInputName;
use Spatie\LaravelData\Data;
use Spatie\LaravelData\Mappers\SnakeCaseMapper;

#[MapInputName(SnakeCaseMapper::class)]
class CategoryItemData extends Data
{
    public function __construct(
        public string $id,
        public string $name,
        public int $count = 0,
    ) {}
}
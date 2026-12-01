<?php

namespace App\Domain\Entry\Data;

use App\Domain\Entry\Enums\HeadcountReason;
use Spatie\LaravelData\Attributes\MapInputName;
use Spatie\LaravelData\Data;
use Spatie\LaravelData\Mappers\SnakeCaseMapper;

#[MapInputName(SnakeCaseMapper::class)]
class RecordHeadcountData extends Data
{
    public function __construct(
        public HeadcountReason $reason,
        public int $quantity,
        public string $occurredAt,
        public ?string $note = null,
    ) {}
}

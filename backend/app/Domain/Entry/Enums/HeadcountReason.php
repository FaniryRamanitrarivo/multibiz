<?php

namespace App\Domain\Entry\Enums;

enum HeadcountReason: string
{
    case OPENING = 'opening';
    case ENTRY = 'entry';
    case LOSS = 'loss';
    case REFORM = 'reform';

    public function delta(int $quantity): int
    {
        return match ($this) {
            self::OPENING, self::ENTRY => $quantity,
            self::LOSS, self::REFORM => -$quantity,
        };
    }

    public function isDeparture(): bool
    {
        return match ($this) {
            self::LOSS, self::REFORM => true,
            self::OPENING, self::ENTRY => false,
        };
    }
}

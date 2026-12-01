<?php

namespace App\Domain\Entry\Models;

use App\Domain\Entry\Enums\EntryType;
use App\Domain\Entry\Enums\HeadcountReason;
use App\Domain\Identity\Models\User;
use App\Domain\Project\Models\Batch;
use App\Domain\Project\Models\Project;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use LogicException;

/**
 * @property string $id
 * @property string $project_id
 * @property string|null $batch_id
 * @property int|null $created_by
 * @property EntryType $type
 * @property int|null $quantity
 * @property int|null $headcount_delta
 * @property HeadcountReason|null $headcount_reason
 * @property Carbon $occurred_at
 * @property Carbon $recorded_at
 * @property string|null $note
 * @property Carbon|null $created_at
 */
#[Fillable([
    'project_id',
    'batch_id',
    'created_by',
    'type',
    'quantity',
    'headcount_delta',
    'headcount_reason',
    'occurred_at',
    'recorded_at',
    'note',
])]
class Entry extends Model
{
    use HasUuids;

    public const UPDATED_AT = null;

    protected function casts(): array
    {
        return [
            'type' => EntryType::class,
            'quantity' => 'integer',
            'headcount_delta' => 'integer',
            'headcount_reason' => HeadcountReason::class,
            'occurred_at' => 'date',
            'recorded_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::updating(fn () => throw new LogicException(
            'Entries are immutable; record a correcting entry instead.',
        ));
        static::deleting(fn () => throw new LogicException(
            'Entries are immutable and cannot be deleted.',
        ));
    }

    /**
     * @return BelongsTo<Project, $this>
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * @return BelongsTo<Batch, $this>
     */
    public function batch(): BelongsTo
    {
        return $this->belongsTo(Batch::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}

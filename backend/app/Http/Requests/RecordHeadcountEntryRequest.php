<?php

namespace App\Http\Requests;

use App\Domain\Entry\Enums\HeadcountReason;
use App\Domain\Project\Models\Batch;
use App\Domain\Project\Models\Project;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

class RecordHeadcountEntryRequest extends FormRequest
{
    public function authorize(): bool
    {
        $project = $this->route('project');
        $batch = $this->route('batch');

        return $project instanceof Project
            && $batch instanceof Batch
            && $this->user()?->can('recordHeadcount', $project) === true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Project $project */
        $project = $this->route('project');
        /** @var Batch $batch */
        $batch = $this->route('batch');
        $today = Carbon::today($project->organization->timezone)->toDateString();

        return [
            'reason' => [
                'required',
                Rule::in([
                    HeadcountReason::ENTRY->value,
                    HeadcountReason::LOSS->value,
                    HeadcountReason::REFORM->value,
                ]),
            ],
            'quantity' => ['required', 'integer', 'min:1', 'max:2147483647'],
            'occurred_at' => [
                'required',
                'date',
                'after_or_equal:'.$batch->started_on->toDateString(),
                'before_or_equal:'.$today,
            ],
            'note' => ['nullable', 'string', 'max:1000'],
        ];
    }
}

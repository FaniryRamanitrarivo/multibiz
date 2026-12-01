<?php

namespace App\Http\Requests;

use App\Domain\Project\Models\Project;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;

class CreateBatchRequest extends FormRequest
{
    public function authorize(): bool
    {
        $project = $this->route('project');

        return $project instanceof Project
            && ($this->user()?->can('recordHeadcount', $project) ?? false);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Project $project */
        $project = $this->route('project');
        $today = Carbon::today($project->organization->timezone)->toDateString();

        return [
            'name' => ['required', 'string', 'min:1', 'max:120'],
            'started_on' => [
                'required',
                'date',
                'after_or_equal:'.$project->started_on->toDateString(),
                'before_or_equal:'.$today,
            ],
            'opening_count' => ['required', 'integer', 'min:1', 'max:2147483647'],
            'note' => ['nullable', 'string', 'max:1000'],
        ];
    }
}

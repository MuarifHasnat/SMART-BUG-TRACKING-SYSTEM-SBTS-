<?php

namespace App\Http\Requests;

use App\Enums\IssueStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Enum;

class StoreIssueRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'project_id' => ['required', 'exists:projects,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'status' => ['sometimes', new Enum(IssueStatus::class)],
            'priority' => ['required', 'in:LOW,MEDIUM,HIGH,CRITICAL'],
            'story_points' => ['nullable', 'integer', 'min:0', 'max:100'],
            'initial_story_points' => ['nullable', 'integer', 'min:0', 'max:100'],
            'dev_story_points' => ['nullable', 'integer', 'min:0', 'max:100'],
            'assignee_id' => ['nullable', 'exists:users,id'],
            'assignee' => ['nullable'],
            'file' => ['nullable', 'file', 'max:10240'],
        ];
    }
}
<?php

namespace App\Http\Requests\Hr;

use App\Support\PhotoRules;
use Illuminate\Foundation\Http\FormRequest;

class CandidatePhotoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return ['photo' => PhotoRules::file()];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return PhotoRules::messages();
    }
}

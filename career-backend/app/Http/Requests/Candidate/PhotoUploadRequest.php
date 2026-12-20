<?php

namespace App\Http\Requests\Candidate;

use App\Support\PhotoRules;
use Illuminate\Foundation\Http\FormRequest;

class PhotoUploadRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user('candidate') !== null;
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

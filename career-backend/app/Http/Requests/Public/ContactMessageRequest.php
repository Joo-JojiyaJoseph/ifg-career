<?php

namespace App\Http\Requests\Public;

use App\Rules\PhoneNumber;
use Illuminate\Foundation\Http\FormRequest;

class ContactMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['email' => mb_strtolower((string) $this->input('email'))]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:100'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:20', new PhoneNumber],
            'topic' => ['required', 'in:careers,application,partnership,other'],
            'message' => ['required', 'string', 'min:10', 'max:2000'],
            'turnstile_token' => ['nullable', 'string'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Tell us your name.',
            'email.required' => 'Enter your email address.',
            'email.email' => 'Enter a valid email address.',
            'topic.required' => 'Choose what your message is about.',
            'topic.in' => 'Choose what your message is about.',
            'message.required' => 'Write your message.',
            'message.min' => 'Write a little more so we can help (at least 10 characters).',
            'message.max' => 'Keep the message under 2000 characters.',
        ];
    }
}

<?php

namespace App\Support;

use App\Rules\VirusFree;

class PhotoRules
{
    /**
     * @return array<int, mixed>
     */
    public static function file(): array
    {
        return ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096', new VirusFree];
    }

    /**
     * @return array<string, string>
     */
    public static function messages(): array
    {
        return [
            'photo.required' => 'Choose a photo.',
            'photo.file' => 'Choose a photo.',
            'photo.image' => 'Upload a JPG, PNG or WebP image.',
            'photo.mimes' => 'Upload a JPG, PNG or WebP image.',
            'photo.max' => 'The photo must be 4 MB or smaller.',
        ];
    }
}

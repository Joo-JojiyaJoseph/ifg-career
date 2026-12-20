<?php

use App\Mail\ContactMessageReceived;
use App\Models\SiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

beforeEach(function () {
    Mail::fake();
    config(['services.turnstile.secret' => null]);
});

function contactPayload(array $overrides = []): array
{
    return $overrides + [
        'name' => 'Asha Menon',
        'email' => 'Asha@Example.com',
        'topic' => 'careers',
        'message' => 'Do you have any data annotation roles open in Kochi?',
    ];
}

it('sends a contact message to the HR contact address', function () {
    SiteSetting::query()->create(['key' => 'footer', 'value' => ['contact_email' => 'hr@example.com']]);

    $this->postJson('/api/v1/public/contact', contactPayload())->assertOk()->assertJsonStructure(['message']);

    Mail::assertQueued(ContactMessageReceived::class, fn ($mail) => $mail->hasTo('hr@example.com') && $mail->senderEmail === 'asha@example.com');
});

it('validates the contact form', function () {
    $this->postJson('/api/v1/public/contact', contactPayload(['message' => 'short', 'topic' => 'nope', 'email' => 'bad']))
        ->assertStatus(422)->assertJsonValidationErrors(['message', 'topic', 'email']);
    Mail::assertNothingQueued();
});

it('rejects the contact form when the honeypot is filled', function () {
    $this->postJson('/api/v1/public/contact', contactPayload(['company_website' => 'http://spam.test']))->assertStatus(422);
    Mail::assertNothingQueued();
});

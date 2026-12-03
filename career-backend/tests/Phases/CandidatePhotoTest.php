<?php

use App\Models\Candidate;
use Database\Seeders\EntitySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

require_once __DIR__.'/Support.php';

uses(TestCase::class, RefreshDatabase::class);

beforeEach(function () {
    Queue::fake();
    Storage::fake('private');
    Storage::fake('public');
    $this->seed(EntitySeeder::class);
});

function photoFile(string $name = 'me.png'): UploadedFile
{
    return UploadedFile::fake()->image($name, 600, 600);
}

it('lets a candidate upload and remove their own photo', function () {
    $candidate = Candidate::factory()->create(['avatar_url' => null]);

    $response = $this->actingAs($candidate, 'candidate')
        ->post('/api/v1/candidate/profile/photo', ['photo' => photoFile()], ['Accept' => 'application/json'])
        ->assertOk()
        ->assertJsonPath('data.avatar_url', fn ($value) => filled($value));

    $stored = $candidate->fresh()->getRawOriginal('avatar_url');
    expect($stored)->toStartWith('content/');
    Storage::disk('public')->assertExists($stored);

    $this->actingAs($candidate->fresh(), 'candidate')
        ->deleteJson('/api/v1/candidate/profile/photo')
        ->assertOk()
        ->assertJsonPath('data.avatar_url', null);

    expect($candidate->fresh()->getRawOriginal('avatar_url'))->toBeNull();
    Storage::disk('public')->assertMissing($stored);
});

it('replaces the previous photo when a new one is uploaded', function () {
    $candidate = Candidate::factory()->create(['avatar_url' => null]);

    $this->actingAs($candidate, 'candidate')->post('/api/v1/candidate/profile/photo', ['photo' => photoFile()], ['Accept' => 'application/json'])->assertOk();
    $first = $candidate->fresh()->getRawOriginal('avatar_url');

    $this->actingAs($candidate->fresh(), 'candidate')->post('/api/v1/candidate/profile/photo', ['photo' => photoFile('b.png')], ['Accept' => 'application/json'])->assertOk();
    $second = $candidate->fresh()->getRawOriginal('avatar_url');

    expect($second)->not->toBe($first);
    Storage::disk('public')->assertMissing($first);
    Storage::disk('public')->assertExists($second);
});

it('rejects non-image and oversized candidate photos', function () {
    $candidate = Candidate::factory()->create();

    $this->actingAs($candidate, 'candidate')
        ->post('/api/v1/candidate/profile/photo', ['photo' => UploadedFile::fake()->create('cv.pdf', 20, 'application/pdf')], ['Accept' => 'application/json'])
        ->assertStatus(422)->assertJsonValidationErrors('photo');

    $this->actingAs($candidate, 'candidate')
        ->post('/api/v1/candidate/profile/photo', ['photo' => UploadedFile::fake()->image('big.png')->size(5000)], ['Accept' => 'application/json'])
        ->assertStatus(422)->assertJsonValidationErrors('photo');
});

it('requires a signed-in candidate to upload a photo', function () {
    $this->post('/api/v1/candidate/profile/photo', ['photo' => photoFile()], ['Accept' => 'application/json'])->assertUnauthorized();
});

it('keeps an external (Google) avatar URL untouched when it is removed', function () {
    $candidate = Candidate::factory()->create(['avatar_url' => 'https://lh3.googleusercontent.com/a/photo']);

    $this->actingAs($candidate, 'candidate')->getJson('/api/v1/candidate/profile')
        ->assertOk()->assertJsonPath('data.avatar_url', 'https://lh3.googleusercontent.com/a/photo');

    $this->actingAs($candidate, 'candidate')->deleteJson('/api/v1/candidate/profile/photo')
        ->assertOk()->assertJsonPath('data.avatar_url', null);
});

it('lets HR update and remove a candidate photo', function () {
    actingAsHr();
    $candidate = Candidate::factory()->create(['avatar_url' => null]);

    $this->post("/api/v1/hr/candidates/{$candidate->id}/photo", ['photo' => photoFile()], ['Accept' => 'application/json'])
        ->assertOk()
        ->assertJsonPath('data.avatar_url', fn ($value) => filled($value));

    $stored = $candidate->fresh()->getRawOriginal('avatar_url');
    Storage::disk('public')->assertExists($stored);

    $this->deleteJson("/api/v1/hr/candidates/{$candidate->id}/photo")
        ->assertOk()->assertJsonPath('data.avatar_url', null);
    Storage::disk('public')->assertMissing($stored);
});

it('validates HR photo uploads', function () {
    actingAsHr();
    $candidate = Candidate::factory()->create();

    $this->post("/api/v1/hr/candidates/{$candidate->id}/photo", ['photo' => UploadedFile::fake()->create('x.exe', 10)], ['Accept' => 'application/json'])
        ->assertStatus(422)->assertJsonValidationErrors('photo');
});

it('blocks HR users without candidate update permission from changing photos', function () {
    \Spatie\Permission\Models\Role::findOrCreate('Viewer', 'web')->givePermissionTo(
        \Spatie\Permission\Models\Permission::findOrCreate('candidates.view', 'web')
    );
    actingAsHr('Viewer');
    $candidate = Candidate::factory()->create();

    $this->post("/api/v1/hr/candidates/{$candidate->id}/photo", ['photo' => photoFile()], ['Accept' => 'application/json'])->assertForbidden();
    $this->deleteJson("/api/v1/hr/candidates/{$candidate->id}/photo")->assertForbidden();
});

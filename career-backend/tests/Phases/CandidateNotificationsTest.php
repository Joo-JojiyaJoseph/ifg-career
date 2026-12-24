<?php

/*
 * The candidate's bell: a notification is written when an application is received or moves on, and a candidate
 * can list, count and mark only their own.
 */

use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\Candidate;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

it('tells the candidate when their application is received and when its status changes', function () {
    $application = Application::factory()->create(['status' => ApplicationStatus::Applied]);
    $candidate = $application->candidate;

    expect($candidate->notifications()->where('data->type', 'application_received')->count())->toBe(1);

    $application->status = ApplicationStatus::Shortlisted;
    $application->save();

    expect($candidate->fresh()->notifications()->where('data->type', 'application_shortlisted')->count())->toBe(1);
});

it('lists, counts and marks a candidate\'s own notifications', function () {
    $application = Application::factory()->create();
    $candidate = $application->candidate;
    $other = Candidate::factory()->create();

    $this->actingAs($candidate, 'candidate');
    $this->getJson('/api/v1/candidate/notifications/unread-count')->assertOk()->assertJsonPath('data.unread', 1);

    $list = $this->getJson('/api/v1/candidate/notifications')->assertOk()->assertJsonPath('unread', 1);
    $id = $list->json('data.0.id');
    expect($list->json('data.0.url'))->toBe('/my-applications/'.$application->public_id);

    $this->postJson("/api/v1/candidate/notifications/{$id}/read")->assertOk();
    $this->getJson('/api/v1/candidate/notifications/unread-count')->assertJsonPath('data.unread', 0);

    $this->actingAs($other, 'candidate');
    $this->postJson("/api/v1/candidate/notifications/{$id}/read")->assertNotFound();
});

it('marks every notification as read at once', function () {
    $application = Application::factory()->create();
    $application->status = ApplicationStatus::UnderReview;
    $application->save();

    $this->actingAs($application->candidate, 'candidate');
    $this->postJson('/api/v1/candidate/notifications/read-all')->assertOk()->assertJsonPath('data.updated', 2);
    $this->getJson('/api/v1/candidate/notifications/unread-count')->assertJsonPath('data.unread', 0);
});

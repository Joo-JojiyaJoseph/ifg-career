<?php

namespace App\Services;

use App\Enums\ApplicationResult;
use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\InterviewRound;
use App\Notifications\CandidateAlert;
use Illuminate\Support\Facades\Log;

/**
 * Writes the candidate-facing notifications: application received, status and result changes, interviews.
 * A failure here never stops the action that caused it.
 */
class CandidateNotifier
{
    public function applied(Application $application): void
    {
        $this->send($application, 'application_received', 'Application received', 'We received your application for '.$this->role($application).'. The hiring team will review it soon.', 'success');
    }

    public function statusChanged(Application $application, ?ApplicationStatus $from, ApplicationStatus $to): void
    {
        $role = $this->role($application);

        match ($to) {
            ApplicationStatus::UnderReview => $this->send($application, 'application_in_review', 'Your application is in review', "The hiring team is now reviewing your application for {$role}."),
            ApplicationStatus::Shortlisted => $this->send($application, 'application_shortlisted', 'You have been shortlisted', "Good news. You are shortlisted for {$role}. The team will arrange an interview.", 'success'),
            ApplicationStatus::Rejected => $this->send($application, 'application_closed', 'Update on your application', "There is an update on your application for {$role}. Open it to see the details."),
            default => null,
        };
    }

    public function resultSet(Application $application, ApplicationResult $result): void
    {
        $role = $this->role($application);

        if ($result === ApplicationResult::Selected) {
            $this->send($application, 'application_selected', 'Congratulations, you are selected', "You have been selected for {$role}. The hiring team will contact you about the next steps.", 'success');
        } else {
            $this->send($application, 'application_not_selected', 'Update on your application', "Thank you for interviewing for {$role}. You were not selected this time.");
        }
    }

    public function interviewScheduled(InterviewRound $round): void
    {
        $application = $round->application;

        if ($application) {
            $this->send($application, 'interview_scheduled', 'Interview scheduled', "{$round->round_name} for {$this->role($application)} is on {$this->when($round)}. Open the application for the joining details.", 'info');
        }
    }

    public function interviewUpdated(InterviewRound $round): void
    {
        $application = $round->application;

        if ($application) {
            $this->send($application, 'interview_updated', 'Interview time changed', "{$round->round_name} for {$this->role($application)} is now on {$this->when($round)}.", 'warning');
        }
    }

    public function interviewCancelled(InterviewRound $round): void
    {
        $application = $round->application;

        if ($application) {
            $this->send($application, 'interview_cancelled', 'Interview cancelled', "{$round->round_name} for {$this->role($application)} was cancelled. The team will contact you if it is rescheduled.", 'warning');
        }
    }

    private function role(Application $application): string
    {
        return $application->snapshot['job_title'] ?? $application->jobPosting?->title ?? 'this role';
    }

    private function when(InterviewRound $round): string
    {
        return $round->scheduled_at?->timezone(config('app.timezone'))->format('d M Y, g:i A') ?? 'a date to be confirmed';
    }

    private function send(Application $application, string $type, string $title, string $message, string $level = 'info'): void
    {
        try {
            $candidate = $application->candidate;

            $candidate?->notify(new CandidateAlert([
                'type' => $type,
                'title' => $title,
                'message' => $message,
                'url' => '/my-applications/'.$application->public_id,
                'level' => $level,
            ]));
        } catch (\Throwable $exception) {
            Log::warning('Candidate notification failed: '.$exception->getMessage());
        }
    }
}

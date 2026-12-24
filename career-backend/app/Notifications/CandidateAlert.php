<?php

namespace App\Notifications;

use Illuminate\Notifications\Notification;

/**
 * An in-app notification for a candidate (shown under the bell on the careers site). It is written straight away
 * to the database, never queued, so it appears even when no queue worker is running.
 */
class CandidateAlert extends Notification
{
    /**
     * @param  array{type: string, title: string, message: string, url?: string|null, level?: string}  $payload
     */
    public function __construct(private array $payload) {}

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => $this->payload['type'],
            'title' => $this->payload['title'],
            'message' => $this->payload['message'],
            'url' => $this->payload['url'] ?? null,
            'level' => $this->payload['level'] ?? 'info',
        ];
    }
}

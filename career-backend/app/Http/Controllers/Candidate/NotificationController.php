<?php

namespace App\Http\Controllers\Candidate;

use App\Http\Controllers\Controller;
use App\Http\Resources\NotificationResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** A candidate reads and marks only their own notifications. */
class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $candidate = $request->user('candidate');
        $page = $candidate->notifications()->latest()->paginate(min((int) $request->query('per_page', 20), 50));

        return NotificationResource::collection($page)
            ->additional(['unread' => $candidate->unreadNotifications()->count()])
            ->response();
    }

    public function unreadCount(Request $request): JsonResponse
    {
        return response()->json(['data' => ['unread' => $request->user('candidate')->unreadNotifications()->count()]]);
    }

    public function read(Request $request, string $id): JsonResponse
    {
        $notification = $request->user('candidate')->notifications()->whereKey($id)->firstOrFail();
        $notification->markAsRead();

        return response()->json(['data' => (new NotificationResource($notification))->resolve()]);
    }

    public function readAll(Request $request): JsonResponse
    {
        $updated = $request->user('candidate')->unreadNotifications()->update(['read_at' => now()]);

        return response()->json(['data' => ['updated' => $updated]]);
    }
}

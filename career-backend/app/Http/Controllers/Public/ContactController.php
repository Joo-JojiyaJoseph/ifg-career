<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\ContactMessageRequest;
use App\Mail\ContactMessageReceived;
use App\Services\ContentService;
use App\Services\SpamProtectionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    private const TOPICS = [
        'careers' => 'Careers and roles',
        'application' => 'My application',
        'partnership' => 'Partnership or media',
        'other' => 'Something else',
    ];

    public function store(ContactMessageRequest $request, ContentService $content, SpamProtectionService $spam): JsonResponse
    {
        $spam->assertHuman($request);

        $to = $content->setting('footer')['contact_email'] ?? config('mail.from.address');
        $data = $request->validated();

        Mail::to($to)->queue(new ContactMessageReceived(
            $data['name'],
            $data['email'],
            $data['phone'] ?? null,
            self::TOPICS[$data['topic']],
            $data['message'],
        ));

        return response()->json(['message' => 'Thanks, your message is on its way. We usually reply within two working days.']);
    }
}

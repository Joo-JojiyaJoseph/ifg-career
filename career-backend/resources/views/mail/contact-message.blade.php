<x-mail::message>
# New message from the careers site

**From:** {{ $senderName }} ({{ $senderEmail }})@if($senderPhone) · {{ $senderPhone }}@endif

**About:** {{ $topic }}

<x-mail::panel>
{{ $body }}
</x-mail::panel>

Reply to this email to answer {{ $senderName }} directly.
</x-mail::message>

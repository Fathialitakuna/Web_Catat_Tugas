<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller; // ← WAJIB
use Illuminate\Http\Request;
// use Illuminate\Http\JsonResponse;
// use Illuminate\Http\RedirectResponse;
// use Illuminate\Routing\Redirector;
use App\Models\Task; // ← untuk error Task
use Google\Client as GoogleClient;
use Google\Service\Calendar;
        

class GoogleCalendarController extends Controller
{
    private function client(): GoogleClient
    {
        $client = new GoogleClient();
        $client->setClientId(env('GOOGLE_CLIENT_ID'));
        $client->setClientSecret(env('GOOGLE_CLIENT_SECRET'));
        $client->setRedirectUri(env('GOOGLE_REDIRECT_URI'));
        $client->addScope(Calendar::CALENDAR);
        $client->setAccessType('offline');
        return $client;
    }

    public function redirect()
    {
        return redirect($this->client()->createAuthUrl());
    }

    public function callback(Request $request)
    {
        $token = $this->client()->fetchAccessTokenWithAuthCode($request->code);
        session(['google_token' => $token]);
        return redirect('http://localhost:3000/dashboard');
    }

    public function syncTask($id)
    {
        $task = Task::findOrFail($id);

        $client = $this->client();
        $client->setAccessToken(session('google_token'));

        $service = new Calendar($client);

        $event = new Calendar\Event([
            'summary' => $task->title,
            'description' => $task->description,
            'start' => ['date' => $task->due_date],
            'end' => ['date' => $task->due_date],
        ]);

        $service->events->insert('primary', $event);

        return response()->json(['message' => 'Task synced']);
    }
}
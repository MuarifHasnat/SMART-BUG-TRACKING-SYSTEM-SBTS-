<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Throwable;

class GoogleAuthController extends Controller
{
    public function redirect(Request $request)
    {
        $clientId = config('services.google.client_id');
        if (!$clientId || !config('services.google.client_secret')) {
            return redirect($this->frontendUrl() . '/login?error=google_not_configured');
        }

        $state = Str::random(48);

        return redirect()->away('https://accounts.google.com/o/oauth2/v2/auth?' . http_build_query([
            'client_id' => $clientId,
            'redirect_uri' => config('services.google.redirect'),
            'response_type' => 'code',
            'scope' => 'openid email profile',
            'state' => $state,
            'prompt' => 'select_account',
        ]))->withCookie(cookie('google_oauth_state', $state, 5, '/', null, $request->isSecure(), true, false, 'Lax'));
    }

    public function callback(Request $request)
    {
        $state = $request->cookie('google_oauth_state');
        if (!$state || !$request->query('state') || !hash_equals($state, (string) $request->query('state'))) {
            return $this->fail('google_auth_failed', $request);
        }
        if ($request->query('error') || !$request->query('code')) {
            return $this->fail('google_sign_in_cancelled', $request);
        }

        try {
            $tokenResponse = Http::asForm()->post('https://oauth2.googleapis.com/token', [
                'code' => $request->query('code'),
                'client_id' => config('services.google.client_id'),
                'client_secret' => config('services.google.client_secret'),
                'redirect_uri' => config('services.google.redirect'),
                'grant_type' => 'authorization_code',
            ])->throw()->json();

            $googleUser = Http::withToken($tokenResponse['access_token'] ?? '')
                ->get('https://www.googleapis.com/oauth2/v2/userinfo')->throw()->json();

            if (empty($googleUser['email']) || empty($googleUser['verified_email'])) {
                return $this->fail('google_email_unverified', $request);
            }

            $user = User::where('email', $googleUser['email'])->first();
            if (!$user) {
                $user = User::create([
                    'name' => $googleUser['name'] ?? Str::before($googleUser['email'], '@'),
                    'email' => $googleUser['email'],
                    'password' => Hash::make(Str::random(64)),
                    'role' => UserRole::PROJECT_MANAGER->value,
                    'last_login_at' => now(),
                    'last_seen_at' => now(),
                ]);
            } else {
                $user->forceFill(['last_login_at' => now(), 'last_seen_at' => now()])->save();
            }

            $token = $user->createToken('sbts-google')->plainTextToken;
            return redirect($this->frontendUrl() . '/login#access_token=' . rawurlencode($token))
                ->withCookie(cookie()->forget('google_oauth_state'));
        } catch (Throwable $exception) {
            report($exception);
            return $this->fail('google_auth_failed', $request);
        }
    }

    private function fail(string $reason, ?Request $request = null)
    {
        $response = redirect($this->frontendUrl() . '/login?error=' . rawurlencode($reason));
        return $request ? $response->withCookie(cookie()->forget('google_oauth_state')) : $response;
    }

    private function frontendUrl(): string
    {
        return rtrim((string) config('services.frontend_url'), '/');
    }
}

<?php

namespace Tests\Feature;

use App\Models\Issue;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AnalyticsTest extends TestCase
{
    /**
     * Test that unauthenticated users are denied access to analytics dashboard.
     */
    public function test_unauthenticated_users_cannot_access_analytics_dashboard(): void
    {
        $response = $this->getJson('/api/analytics/dashboard');

        $response->assertStatus(401);
    }

    /**
     * Test that an authenticated QA/Manager can fetch dashboard metrics.
     */
    public function test_authenticated_user_can_access_dashboard_metrics(): void
    {
        $user = User::first() ?? User::factory()->make(['role' => 'MANAGER']);

        $response = $this->actingAs($user, 'sanctum')
            ->getJson('/api/analytics/dashboard?project_id=1');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'metrics' => [
                    'total',
                    'open',
                    'in_progress',
                    'in_review',
                    'resolved',
                    'closed',
                    'critical',
                    'mttr_hours',
                ],
                'severity_breakdown' => [
                    'critical',
                    'high',
                    'medium',
                    'low',
                ],
                'workload',
                'recent_issues',
                'activity_stream',
            ]);
    }

    /**
     * Test CSV defect export returns correct stream headers.
     */
    public function test_csv_defect_export_returns_streamed_csv(): void
    {
        $user = User::first() ?? User::factory()->make(['role' => 'MANAGER']);

        $response = $this->actingAs($user, 'sanctum')
            ->get('/api/analytics/export/issues-csv?project_id=1');

        $response->assertStatus(200);
        $response->assertHeader('Content-Type', 'text/csv; charset=UTF-8');
    }

    /**
     * Test system health diagnostics endpoint returns valid report.
     */
    public function test_system_health_diagnostics_endpoint_returns_valid_structure(): void
    {
        $user = User::first() ?? User::factory()->make(['role' => 'MANAGER']);

        $response = $this->actingAs($user, 'sanctum')
            ->getJson('/api/analytics/system-health');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'status',
                'timestamp',
                'database' => [
                    'connected',
                    'driver',
                    'host',
                    'database',
                    'latency_ms',
                ],
                'runtime' => [
                    'php_version',
                    'laravel_version',
                    'memory_usage_mb',
                ],
                'counts' => [
                    'issues',
                    'users',
                    'projects',
                ],
            ]);
    }
}

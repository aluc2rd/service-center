<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    /** Проверка доступности API и подключения к PostgreSQL. */
    public function test_health_endpoint_returns_database_info(): void
    {
        $response = $this->getJson('/api/health');

        $response->assertOk()
            ->assertJsonStructure(['user', 'version']);
    }
}

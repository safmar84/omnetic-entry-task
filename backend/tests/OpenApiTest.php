<?php

declare(strict_types=1);

namespace App\Tests;

use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Routing\RouterInterface;
use Symfony\Component\Yaml\Yaml;

/**
 * Keeps public/openapi.yaml honest: every API route is documented and nothing else is.
 */
final class OpenApiTest extends KernelTestCase
{
    public function testDocumentsExactlyTheApiRoutes(): void
    {
        $routes = [];
        foreach (self::getContainer()->get(RouterInterface::class)->getRouteCollection() as $route) {
            if (!str_starts_with($route->getPath(), '/api/')) {
                continue;
            }
            // The firewall handles logout and accepts any method; the API documents POST.
            foreach ($route->getMethods() ?: ['POST'] as $method) {
                $routes[] = strtolower($method).' '.$route->getPath();
            }
        }

        $documented = [];
        $spec = Yaml::parseFile(\dirname(__DIR__).'/public/openapi.yaml');
        foreach ($spec['paths'] as $path => $operations) {
            foreach (array_keys($operations) as $method) {
                if ('parameters' !== $method) {
                    $documented[] = $method.' '.$path;
                }
            }
        }

        sort($routes);
        sort($documented);
        self::assertSame($routes, $documented);
    }
}

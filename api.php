<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0755, true);
}
$htFile = $dataDir . '/.htaccess';
if (!file_exists($htFile)) {
    @file_put_contents($htFile, "Deny from all\n");
}

function mr_json_out(array $payload, int $code = 200): void {
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function mr_clean_track(string $track): string {
    $clean = preg_replace('/[^a-zA-Z0-9_\-]/', '', $track);
    return $clean ?: 'daily_' . date('Y-m-d');
}

function mr_load_board(string $file): array {
    if (!file_exists($file)) return [];
    $raw = @file_get_contents($file);
    $decoded = $raw ? json_decode($raw, true) : null;
    return is_array($decoded) ? $decoded : [];
}

$action = $_GET['action'] ?? ($_POST['action'] ?? 'get_leaderboard');

if ($action === 'get_leaderboard') {
    $track = mr_clean_track((string)($_GET['track'] ?? ''));
    $file = $dataDir . '/lb_' . $track . '.json';
    $rows = mr_load_board($file);

    $publicRows = [];
    foreach (array_slice($rows, 0, 25) as $r) {
        $publicRows[] = [
            'player' => $r['player'] ?? 'راننده',
            'time_ms' => (int)($r['time_ms'] ?? 0),
            'car' => $r['car'] ?? 'crimson',
            'updated_at' => (int)($r['updated_at'] ?? 0),
        ];
    }

    $topGhost = null;
    if (!empty($rows[0]['ghost']) && is_array($rows[0]['ghost'])) {
        $topGhost = [
            'player' => $rows[0]['player'] ?? 'قهرمان',
            'time_ms' => (int)($rows[0]['time_ms'] ?? 0),
            'car' => $rows[0]['car'] ?? 'crimson',
            'frames' => $rows[0]['ghost'],
        ];
    }

    mr_json_out([
        'ok' => true,
        'track' => $track,
        'entries' => $publicRows,
        'top_ghost' => $topGhost,
    ]);
}

if ($action === 'submit_score') {
    $raw = file_get_contents('php://input');
    $data = $raw ? json_decode($raw, true) : null;
    if (!is_array($data)) {
        mr_json_out(['ok' => false, 'error' => 'Invalid JSON payload'], 400);
    }

    $track = mr_clean_track((string)($data['track'] ?? ''));
    $player = trim((string)($data['player'] ?? ''));
    if ($player === '') $player = 'راننده مهمان';
    $player = mb_substr($player, 0, 24);
    $timeMs = (int)($data['time_ms'] ?? 0);
    $car = preg_replace('/[^a-zA-Z0-9_\-]/', '', (string)($data['car'] ?? 'crimson')) ?: 'crimson';
    $ghost = $data['ghost'] ?? [];

    if ($timeMs < 3000 || $timeMs > 600000) {
        mr_json_out(['ok' => false, 'error' => 'Invalid race time'], 400);
    }

    // Cap ghost frames to keep storage lean
    $cleanGhost = [];
    if (is_array($ghost)) {
        foreach (array_slice($ghost, 0, 900) as $f) {
            if (is_array($f) && count($f) >= 4) {
                $cleanGhost[] = [
                    round((float)$f[0], 3),
                    round((float)$f[1], 1),
                    round((float)$f[2], 1),
                    round((float)$f[3], 3),
                ];
            }
        }
    }

    $file = $dataDir . '/lb_' . $track . '.json';
    $fp = fopen($file, 'c+');
    if (!$fp) {
        mr_json_out(['ok' => false, 'error' => 'Storage unavailable'], 500);
    }
    flock($fp, LOCK_EX);
    $contents = stream_get_contents($fp);
    $rows = $contents ? json_decode($contents, true) : [];
    if (!is_array($rows)) $rows = [];

    $found = false;
    foreach ($rows as &$r) {
        if (mb_strtolower((string)($r['player'] ?? '')) === mb_strtolower($player)) {
            $found = true;
            if ($timeMs < (int)($r['time_ms'] ?? PHP_INT_MAX)) {
                $r['time_ms'] = $timeMs;
                $r['car'] = $car;
                $r['ghost'] = $cleanGhost;
                $r['updated_at'] = time();
            }
            break;
        }
    }
    unset($r);

    if (!$found) {
        $rows[] = [
            'player' => $player,
            'time_ms' => $timeMs,
            'car' => $car,
            'ghost' => $cleanGhost,
            'updated_at' => time(),
        ];
    }

    usort($rows, function ($a, $b) {
        return ((int)($a['time_ms'] ?? 0)) <=> ((int)($b['time_ms'] ?? 0));
    });
    $rows = array_slice($rows, 0, 30);

    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($rows, JSON_UNESCAPED_UNICODE));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);

    $rank = 1;
    foreach ($rows as $idx => $r) {
        if (mb_strtolower((string)($r['player'] ?? '')) === mb_strtolower($player)) {
            $rank = $idx + 1;
            break;
        }
    }

    mr_json_out([
        'ok' => true,
        'rank' => $rank,
        'total' => count($rows),
    ]);
}

mr_json_out(['ok' => false, 'error' => 'Unsupported action'], 400);

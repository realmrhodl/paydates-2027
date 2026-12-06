<?php
/**
 * Paydates V3 — optionele proxy voor Chaturbate Users Online v2.
 *
 * Standaard haalt /cams de feed zelf op in de browser:
 *   GET /api/public/affiliates/onlinerooms/?wm=dO72t&client_ip=request_ip
 * Deze proxy is alleen nodig als je de wm-code van de frontend wilt houden,
 * of als client-side ophalen ergens geblokkeerd is.
 *
 * HTTP-gebruik (aanbevolen): geef de IP van de bezoeker door als client_ip.
 * Cron-cache: geo-filtering is dan van de server, niet van de bezoeker.
 *
 *   iedere 2 minuten: php /var/www/paydates/bin/cams-proxy.php
 *
 * CAMS_WM overschrijft de standaardcode dO72t. CAMS_CACHE is het cachebestand.
 */
declare(strict_types=1);

$wm = getenv('CAMS_WM') ?: 'dO72t';
$out = getenv('CAMS_CACHE') ?: (__DIR__ . '/../api/cams.json');
$endpoint = 'https://chaturbate.com/api/public/affiliates/onlinerooms/';

$asHttp = (PHP_SAPI !== 'cli' && isset($_SERVER['REQUEST_METHOD']));
$ip = '';
if ($asHttp) {
    $fwd = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '';
    $ip = trim(explode(',', $fwd)[0] ?? '');
    if ($ip === '') {
        $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    }
}

$query = [
    'wm' => $wm,
    'format' => 'json',
    'limit' => 40,
    'offset' => 0,
];
if ($asHttp) {
    if (isset($_GET['limit'])) $query['limit'] = max(1, min(500, (int) $_GET['limit']));
    if (isset($_GET['offset'])) $query['offset'] = max(0, (int) $_GET['offset']);
    if (!empty($_GET['gender']) && in_array($_GET['gender'], ['f', 'm', 't', 'c'], true)) {
        $query['gender'] = $_GET['gender'];
    }
    if (!empty($_GET['region'])) $query['region'] = $_GET['region'];
    if (!empty($_GET['tag'])) $query['tag'] = $_GET['tag'];
}
if ($ip !== '') {
    $query['client_ip'] = $ip;
} elseif ($asHttp) {
    $query['client_ip'] = 'request_ip';
}

$url = $endpoint . '?' . http_build_query($query, '', '&', PHP_QUERY_RFC3986);
$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_TIMEOUT => 20,
    CURLOPT_HTTPHEADER => ['Accept: application/json', 'User-Agent: PaydatesCamsCache/1.0'],
]);
$body = curl_exec($ch);
$code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
$err = curl_error($ch);
curl_close($ch);

if ($body === false || $code !== 200) {
    fwrite(STDERR, "Ophalen mislukt (HTTP $code) $err\n");
    if ($asHttp) {
        http_response_code(502);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['count' => 0, 'results' => [], 'error' => 'proxy']);
    }
    exit(1);
}

$data = json_decode($body, true);
if (!is_array($data)) {
    fwrite(STDERR, "Ongeldig JSON-antwoord\n");
    exit(1);
}

if ($asHttp) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: private, max-age=30');
    header('X-Robots-Tag: noindex');
    echo $body;
    exit(0);
}

$dir = dirname($out);
if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
    fwrite(STDERR, "Kan cachemap niet maken: $dir\n");
    exit(1);
}

$payload = json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
$tmp = $out . '.tmp';
if (file_put_contents($tmp, $payload) === false) {
    fwrite(STDERR, "Kan cache niet schrijven\n");
    exit(1);
}
rename($tmp, $out);

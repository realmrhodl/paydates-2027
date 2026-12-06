<?php
/**
 * Paydates V3 — cache-proxy voor de live-cams-feed (Hetzner, niet GitHub Pages).
 *
 * Doel
 *   De publieke /cams-pagina leest een JSON-bestand op hetzelfde domein
 *   (CAMS_CONFIG.proxyUrl, bijv. /api/cams.json). Daardoor is er geen CORS-
 *   probleem en blijft de affiliate-code (wm) van de server.
 *
 * Cron (elke 2 minuten)
 *   iedere 2 minuten: php /var/www/paydates/bin/cams-proxy.php
 *
 * Configuratie
 *   Zet CAMS_WM in de omgeving of in een bestand buiten de document root.
 *   Schrijf de cache atomair (temp + rename) zodat de site nooit een halve
 *   JSON ziet. Toon alleen rooms die nu online zijn (dat is wat de feed is).
 */
declare(strict_types=1);

$wm = getenv('CAMS_WM') ?: '';
$out = getenv('CAMS_CACHE') ?: (__DIR__ . '/../api/cams.json');
$endpoint = 'https://chaturbate.com/affiliates/api/onlinerooms/?format=json';

if ($wm === '') {
    fwrite(STDERR, "CAMS_WM ontbreekt\n");
    exit(1);
}

$url = $endpoint . '&wm=' . rawurlencode($wm);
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
    exit(1);
}

$data = json_decode($body, true);
if (!is_array($data)) {
    fwrite(STDERR, "Ongeldig JSON-antwoord\n");
    exit(1);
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

/* Als je dit bestand ook als HTTP-endpoint gebruikt (in plaats van een
   statisch cams.json), stuur dan cache-headers mee:

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=60');
header('X-Robots-Tag: noindex');
readfile($out);
*/

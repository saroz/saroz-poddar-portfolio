<?php
// Receives the contact form (components/ContactForm.tsx) and emails the answers to the site's owner.
// The site is a static export, so this one PHP file is the only code that runs on the server.
// It answers in JSON: {"ok": true}, or {"ok": false, "error": "..."} with one of the codes
// invalid, file, rate, send or setup. The form shows a message for each.
//
// No address or password is written here. scripts/write-contact-config.mjs adds two things beside this
// file, neither of which is in the repository (the deploy workflow runs it; so does `pnpm contact:config`):
//   phpmailer/   the PHPMailer classes (installed from php/composer.lock)
//   config.php   the mail server, the mailbox and its password, where to send, and the site's name

declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

// PHP names its version in this header on every answer. Nobody needs to know it.
header_remove('X-Powered-By');

// This file needs PHP 8 (match, str_starts_with) and these extensions. If the host is switched to something
// older or leaner, say so in the PHP error log and tell the form "setup" (it then offers to open an email).
if (PHP_VERSION_ID < 80100 || array_filter(['mbstring', 'openssl', 'filter', 'json'], fn ($name) => !extension_loaded($name))) {
    error_log('Contact form: needs PHP 8.1+ with mbstring, openssl, filter and json.');
    http_response_code(503);
    header('Content-Type: application/json; charset=utf-8');
    echo '{"ok":false,"error":"setup"}';
    exit;
}

const MAX_FILE = 5 * 1024 * 1024;
// No old Word (.doc), RTF or OpenDocument files: those are the formats harmful documents usually come in.
const FILE_TYPES = ['pdf', 'docx', 'txt', 'md', 'png', 'jpg', 'jpeg', 'webp'];
// Messages accepted in an hour: from one address, and from everyone together (a script can change its address).
// The count for a whole day keeps a script that stays under the hourly one from filling my inbox.
const PER_HOUR = 5;
const SITE_PER_HOUR = 30;
const SITE_PER_DAY = 100;
// A person needs longer than this to fill the form in; a script does not.
const MIN_MS = 3000;

function reply(int $status, array $body): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($body);
    exit;
}

function fail(int $status, string $error): void
{
    reply($status, ['ok' => false, 'error' => $error]);
}

// One answer on one line: line breaks and repeated spaces become a single space.
function line(string $key, int $max): string
{
    $value = $_POST[$key] ?? '';
    if (!is_string($value)) return '';
    return mb_substr(trim(preg_replace('/\s+/u', ' ', $value) ?? ''), 0, $max);
}

// Counts one more message for $who and says whether that is still within $max in the last $seconds. $who is
// stored only as a salted hash, in the name of a file in the server's temp folder that holds the times of its
// last messages.
function underLimit(string $who, int $max, string $salt, int $seconds = 3600): bool
{
    $file = sys_get_temp_dir() . '/contact-' . hash('sha256', $salt . $who) . '.json';
    $now = time();
    $saved = is_file($file) ? json_decode((string) @file_get_contents($file), true) : [];
    $times = array_values(array_filter(is_array($saved) ? $saved : [], fn ($time) => is_int($time) && $time > $now - $seconds));
    if (count($times) >= $max) return false;
    $times[] = $now;
    @file_put_contents($file, json_encode($times), LOCK_EX);
    return true;
}

// The visitor's address. The host's CDN stands between the visitor and PHP, so REMOTE_ADDR can be the CDN's
// own address, the same for everyone; the CDN passes the visitor's on as the first entry of X-Forwarded-For.
// A script can write that header itself, which is why the count for everyone together exists.
function visitor(): string
{
    $forwarded = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '';
    $first = is_string($forwarded) ? trim(explode(',', $forwarded)[0]) : '';
    return filter_var($first, FILTER_VALIDATE_IP) ?: (string) ($_SERVER['REMOTE_ADDR'] ?? '');
}

// Whether a file starts with the bytes its extension promises, so a program renamed to brief.pdf is refused.
// Text files have no such mark; they only must not hold the zero bytes of binary data (UTF-16 text has
// them, and says so in its first two bytes).
// Two kinds of document can carry a program inside, and are refused when they do: a PDF with a script, a
// "launch" action or a file packed into it, and a Word file with macros. Both leave these names readable
// in the file unless someone took the trouble to hide them, so this is a filter and not a virus scan.
function looksLike(string $type, string $path): bool
{
    $whole = in_array($type, ['pdf', 'docx'], true);
    $head = (string) @file_get_contents($path, false, null, 0, $whole ? MAX_FILE : 4096);
    $starts = fn (string $bytes) => str_starts_with($head, $bytes);
    return match ($type) {
        'pdf' => str_contains(substr($head, 0, 1024), '%PDF-')
            && !preg_match('~/(JavaScript|Launch|EmbeddedFile)\b~', $head),
        'docx' => $starts("PK\x03\x04") && str_contains($head, 'word/document.xml') && !str_contains($head, 'vbaProject'),
        'png' => $starts("\x89PNG\r\n\x1A\n"),
        'jpg', 'jpeg' => $starts("\xFF\xD8\xFF"),
        'webp' => $starts('RIFF') && substr($head, 8, 4) === 'WEBP',
        default => $starts("\xFF\xFE") || $starts("\xFE\xFF") || !str_contains($head, "\0"),
    };
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    fail(405, 'invalid');
}

// Browsers send Origin with a form post; it must be this site.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host = preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? '');
if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== $host) fail(403, 'invalid');

// PHP empties $_POST when the upload is over the server's own limit, so that case is caught by size.
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > MAX_FILE + 64 * 1024) fail(413, 'file');

$library = __DIR__ . '/phpmailer';
$settings = __DIR__ . '/config.php';
if (!is_file("$library/PHPMailer.php") || !is_file($settings)) fail(503, 'setup');

// host, port, secure ('ssl', 'tls' or ''), user, password, to, site_name, site_url and time_zone.
// A local test server may have no password.
$config = (array) require $settings;
foreach (['host', 'port', 'user', 'to', 'site_name', 'site_url', 'time_zone'] as $key) {
    if (empty($config[$key])) fail(503, 'setup');
}
$config += ['secure' => '', 'password' => ''];

// Two checks a script fails and a person passes: "website" is a field people cannot see, and "elapsed" is
// the time the form was open. A script is told the message was sent, so it has no reason to try again.
$elapsed = $_POST['elapsed'] ?? '';
if (line('website', 200) !== '' || !is_string($elapsed) || (int) $elapsed < MIN_MS) reply(200, ['ok' => true]);

$need = line('need', 120);
// The budget is optional: an amount as typed (digits, commas, dots, spaces) and a three-letter currency code.
$budget = line('budget', 15);
$currency = strtoupper(line('currency', 3));
$name = line('name', 80);
$email = line('email', 120);
$source = line('source', 120);
$message = $_POST['message'] ?? '';
$message = is_string($message) ? mb_substr(trim(str_replace(["\r\n", "\r"], "\n", $message)), 0, 2000) : '';

if ($need === '' || $name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) fail(422, 'invalid');
if ($budget !== '' && (!preg_match('/^\d[\d,. ]*$/', $budget) || !preg_match('/^[A-Z]{3}$/', $currency))) fail(422, 'invalid');

// The attachment goes straight from PHP's upload folder into the email. It is never saved on the server.
$upload = $_FILES['brief'] ?? null;
$attachment = null;
if (is_array($upload) && is_int($upload['error']) && $upload['error'] !== UPLOAD_ERR_NO_FILE) {
    $type = strtolower(pathinfo((string) $upload['name'], PATHINFO_EXTENSION));
    if (
        $upload['error'] !== UPLOAD_ERR_OK
        || $upload['size'] > MAX_FILE
        || !in_array($type, FILE_TYPES, true)
        || !is_uploaded_file($upload['tmp_name'])
        || !looksLike($type, $upload['tmp_name'])
    ) {
        fail(422, 'file');
    }
    $base = preg_replace('/[^A-Za-z0-9_-]+/', '-', pathinfo((string) $upload['name'], PATHINFO_FILENAME)) ?? '';
    $attachment = ['path' => $upload['tmp_name'], 'name' => (trim(substr($base, 0, 60), '-') ?: 'brief') . ".$type"];
}

$salt = $config['user'] . $config['password'];
if (!underLimit(visitor(), PER_HOUR, $salt)) fail(429, 'rate');
if (!underLimit('everyone', SITE_PER_HOUR, $salt)) fail(429, 'rate');
if (!underLimit('everyone today', SITE_PER_DAY, $salt, 86400)) fail(429, 'rate');

// The answers that have a value, as label and value. They fill the "Details" block of the HTML email
// (email.php) and, with the name, address and message, the plain-text copy sent alongside it.
$rows = array_values(array_filter([
    ['Needs', $need],
    ['Budget', $budget !== '' ? "$currency $budget" : ''],
    ['Found me through', $source],
], fn (array $row) => $row[1] !== ''));

$lines = array_filter([
    "Name: $name",
    "Email: $email",
    ...array_map(fn (array $row) => "$row[0]: $row[1]", $rows),
    $message !== '' ? "Message:\n$message" : '',
]);

require __DIR__ . '/email.php';

require "$library/Exception.php";
require "$library/PHPMailer.php";
require "$library/SMTP.php";

try {
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host = (string) $config['host'];
    $mail->Port = (int) $config['port'];
    $mail->SMTPSecure = (string) $config['secure'];
    $mail->SMTPAuth = $config['password'] !== '';
    $mail->Username = (string) $config['user'];
    $mail->Password = (string) $config['password'];
    $mail->Timeout = 15;
    $mail->CharSet = PHPMailer::CHARSET_UTF8;
    // Sent from the site's own mailbox, so the domain's mail records vouch for it. Replying goes to the visitor.
    $mail->setFrom((string) $config['user'], parse_url((string) $config['site_url'], PHP_URL_HOST) . ' contact form');
    $mail->addAddress((string) $config['to']);
    $mail->addReplyTo($email, $name);
    $mail->Subject = "Project enquiry from $name";
    $mail->isHTML(true);
    $mail->Body = enquiryEmail($name, $email, $rows, $message, $attachment['name'] ?? null, $config);
    // Mail programs that show no HTML, and the preview line in an inbox, use this.
    $mail->AltBody = implode("\n\n", $lines);
    if ($attachment) $mail->addAttachment($attachment['path'], $attachment['name']);
    $mail->send();
} catch (Throwable $error) {
    // The reason goes to the server's PHP error log, never to the visitor.
    error_log('Contact form: ' . $error->getMessage());
    fail(502, 'send');
}

reply(200, ['ok' => true]);

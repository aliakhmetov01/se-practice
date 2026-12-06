<?php
/*
 * contact.php: the contact form handler (FR-08, AC-05, NFR-05).
 *
 * - POST only (405 otherwise).
 * - Trims and checks the same rules as contact.js, counting UTF-8 characters:
 *   name 2-80, e-mail valid and at most 120, message 10-2000.
 * - Honeypot: if the hidden "website" field is filled, it answers success and saves nothing.
 * - Invalid input: HTTP 400 {"ok":false,"errors":{"field":"code"}}.
 * - Valid input: appends one JSON line (time, lang, name, email, message) to data/messages.jsonl
 *   (past 5 MB to messages-2.jsonl, then -3, ... up to 50 files)
 *   with LOCK_EX and answers {"ok":true}; if the write fails: HTTP 500 {"ok":false,"errors":{"form":"server"}}.
 * - fetch() sends "Accept: application/json"; a plain HTML form (no JavaScript) is redirected back
 *   to contact.html?sent=1 or ?error=1 instead.
 * - Never echoes user input, stores no IP address, contains no password, key or token.
 *   data/ is closed to the web by data/.htaccess and by the rule in the root .htaccess.
 */

declare(strict_types=1);

const LANGS = ['kk', 'ru', 'en'];
const NAME_MIN = 2;
const NAME_MAX = 80;
const EMAIL_MAX = 120;
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 2000;
const DATA_FILE = __DIR__ . '/data/messages.jsonl';
// When a file grows past 5 MB, new messages go to the next file (messages-2.jsonl, messages-3.jsonl,
// ...), so a flood of spam never blocks real visitors. Only after 50 full files does saving stop.
const DATA_FILE_MAX_BYTES = 5 * 1024 * 1024;
const DATA_FILE_MAX_COUNT = 50;

header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

/** True when the request came from contact.js (fetch), false for a plain HTML form post. */
function wants_json(): bool
{
    $accept = (string) ($_SERVER['HTTP_ACCEPT'] ?? '');
    $requestedWith = (string) ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '');
    return stripos($accept, 'application/json') !== false || $requestedWith !== '';
}

/** Sends the answer and stops. JSON for fetch, a redirect back to the form otherwise. */
function respond(int $status, array $body, string $lang): void
{
    if (wants_json()) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    } else {
        // $lang is always one of LANGS, so nothing from the visitor reaches this header.
        $target = !empty($body['ok']) ? '&sent=1#form-sent' : '&error=1#form-error';
        header('Location: contact.html?lang=' . $lang . $target, true, 303);
    }
    exit;
}

function text_length(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : (int) preg_match_all('/./us', $value);
}

function is_utf8(string $value): bool
{
    return function_exists('mb_check_encoding') ? mb_check_encoding($value, 'UTF-8') : preg_match('//u', $value) === 1;
}

/** A posted field as a UTF-8 string; arrays and broken encodings count as empty. */
function posted(string $name): string
{
    $value = $_POST[$name] ?? '';
    return is_string($value) && is_utf8($value) ? $value : '';
}

/**
 * Trims Unicode spaces (U+00A0 ...) as JavaScript's trim() does, and also invisible format
 * characters (U+200B ...), so a text made only of such characters counts as empty (finding R-06).
 */
function trim_unicode(string $value): string
{
    return (string) preg_replace('/^[\s\p{Z}\p{Cf}]+|[\s\p{Z}\p{Cf}]+$/u', '', $value);
}

/** One-line fields (name, e-mail): no control characters, no line breaks. */
function clean_line(string $value): string
{
    return trim_unicode((string) preg_replace('/[\x00-\x1F\x7F]/u', '', $value));
}

/** The message: unified line breaks, other control characters removed. Stored as plain text. */
function clean_text(string $value): string
{
    $value = str_replace(["\r\n", "\r"], "\n", $value);
    return trim_unicode((string) preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $value));
}

function save_line(string $line): bool
{
    $dir = dirname(DATA_FILE);
    if (!is_dir($dir) && !@mkdir($dir, 0750, true) && !is_dir($dir)) {
        return false;
    }
    $file = current_data_file();
    if ($file === '') {
        return false;
    }
    return @file_put_contents($file, $line . "\n", FILE_APPEND | LOCK_EX) !== false;
}

/** The first messages file that is still under the size limit, or '' when all are full. */
function current_data_file(): string
{
    for ($n = 1; $n <= DATA_FILE_MAX_COUNT; $n++) {
        $file = $n === 1 ? DATA_FILE : substr(DATA_FILE, 0, -strlen('.jsonl')) . '-' . $n . '.jsonl';
        clearstatcache(true, $file);
        if (!is_file($file) || filesize($file) <= DATA_FILE_MAX_BYTES) {
            return $file;
        }
    }
    return '';
}

$postedLang = $_POST['lang'] ?? '';
$lang = is_string($postedLang) && in_array($postedLang, LANGS, true) ? $postedLang : 'en';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'errors' => ['form' => 'method']]);
    exit;
}

// Honeypot: people never see the "website" field; simple bots fill it. Pretend success, keep nothing.
if (trim(posted('website')) !== '') {
    respond(200, ['ok' => true], $lang);
}

$name = clean_line(posted('name'));
$email = clean_line(posted('email'));
$message = clean_text(posted('message'));
$errors = [];

$nameLength = text_length($name);
if ($name === '') {
    $errors['name'] = 'required';
} elseif ($nameLength < NAME_MIN || $nameLength > NAME_MAX) {
    $errors['name'] = 'length';
}

if ($email === '') {
    $errors['email'] = 'required';
} elseif (text_length($email) > EMAIL_MAX) {
    $errors['email'] = 'length';
} elseif (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    $errors['email'] = 'invalid';
}

$messageLength = text_length($message);
if ($message === '') {
    $errors['message'] = 'required';
} elseif ($messageLength < MESSAGE_MIN || $messageLength > MESSAGE_MAX) {
    $errors['message'] = 'length';
}

if ($errors) {
    respond(400, ['ok' => false, 'errors' => $errors], $lang);
}

// One JSON object per line. The message is kept as plain text; JSON_HEX_TAG / JSON_HEX_AMP also
// write < > & as \u003C \u003E \u0026, so the file can never be read as HTML by accident.
$line = json_encode([
    'time' => gmdate('Y-m-d\TH:i:s\Z'),
    'lang' => $lang,
    'name' => $name,
    'email' => $email,
    'message' => $message,
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);

if ($line === false || !save_line($line)) {
    respond(500, ['ok' => false, 'errors' => ['form' => 'server']], $lang);
}

respond(200, ['ok' => true], $lang);

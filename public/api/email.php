<?php
// The enquiry email as HTML, used by contact.php (which also sends the same answers as plain text).
// The layout is a 600px column of tables with a
// coloured header band, a white card for the heading, a tinted block for the details, one button and a
// dark footer. The colours are this site's: the signature red, the dark page colour and its greys.
// Styles are written on each element because mail programs drop most stylesheets; the <style> block only
// adds the phone and dark-mode changes for the programs that do read it.
// This file cannot be opened from the web: /api/.htaccess allows contact.php only.

declare(strict_types=1);

// $rows is a list of [label, value] pairs. Every value is text typed by a visitor, so all of it is escaped.
// $site is the settings in config.php; site_name, site_url and time_zone are used here.
function enquiryEmail(string $name, string $email, array $rows, string $message, ?string $fileName, array $site): string
{
    $safe = fn (string $text): string => htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $font = "font-family: Karla, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;";
    // The @ stays as it is: some mail programs do not decode %40 in the address of a mailto: link.
    $reply = 'mailto:' . str_replace('%40', '@', rawurlencode($email)) . '?subject=' . rawurlencode('Re: your enquiry');
    $date = (new DateTimeImmutable('now', new DateTimeZone((string) $site['time_zone'])))->format('j F Y, g:i A') . " ({$site['time_zone']})";
    $owner = mb_strtoupper((string) $site['site_name']);
    $home = (string) $site['site_url'];
    $host = (string) parse_url($home, PHP_URL_HOST);

    $details = '';
    foreach ($rows as $index => [$label, $value]) {
        $rule = $index > 0 ? 'border-top: 1px solid #e2e2dc;' : '';
        $details .= <<<HTML
              <tr>
                <td class="dk-muted dk-border" width="150" valign="top" style="{$rule} padding: 12px 16px 12px 0; font-size: 13px; line-height: 20px; color: #5f6168;">{$safe($label)}</td>
                <td class="dk-h dk-border" valign="top" style="{$rule} padding: 12px 0; font-size: 15px; line-height: 20px; font-weight: 700; color: #111214;">{$safe($value)}</td>
              </tr>

HTML;
    }

    $messageBlock = '';
    if ($message !== '') {
        $text = nl2br($safe($message), false);
        $messageBlock = <<<HTML
          <tr>
            <td class="mobile-pad dk-card" style="background-color: #ffffff; padding: 36px 40px 8px;">
              <p class="dk-muted" style="margin: 0 0 10px; font-size: 11px; line-height: 16px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: #5f6168;">Message</p>
              <p class="dk-body" style="margin: 0; font-size: 16px; line-height: 26px; color: #2b2d31;">{$text}</p>
            </td>
          </tr>

HTML;
    }

    $fileBlock = '';
    if ($fileName !== null) {
        $fileBlock = <<<HTML
              <p class="dk-muted" style="margin: 0 0 24px; font-size: 13px; line-height: 20px; color: #5f6168;">Attached: <strong class="dk-h" style="color: #111214;">{$safe($fileName)}</strong></p>

HTML;
    }

    return <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>Project enquiry from {$safe($name)}</title>
<style>
  :root { color-scheme: light dark; supported-color-schemes: light dark; }
  body { margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: #f2f2ee; }
  table, td { border-collapse: collapse; }
  @media screen and (max-width: 600px) {
    .email-container { width: 100% !important; max-width: 100% !important; }
    .mobile-pad { padding-left: 24px !important; padding-right: 24px !important; }
    .mobile-title { font-size: 24px !important; line-height: 30px !important; }
  }
  @media (prefers-color-scheme: dark) {
    body, .dk-page-bg { background-color: #070d0f !important; }
    .dk-card { background-color: #0d171a !important; }
    .dk-tint { background-color: #121e22 !important; }
    .dk-h, a.dk-h { color: #ecece8 !important; }
    .dk-body { color: #dee1ec !important; }
    .dk-muted { color: #9aa5a8 !important; }
    .dk-border { border-color: #22333a !important; }
    a.dk-link { color: #ff4d55 !important; }
  }
</style>
</head>
<body style="margin: 0; padding: 0; background-color: #f2f2ee; {$font}">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" class="dk-page-bg" style="background-color: #f2f2ee;">
    <tr>
      <td align="center" style="padding: 24px 0;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" class="email-container" style="max-width: 600px; width: 100%; {$font}">

          <tr>
            <td class="mobile-pad" style="background-color: #b3121b; padding: 32px 40px 28px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                <tr>
                  <td style="font-size: 18px; line-height: 24px; font-weight: 700; letter-spacing: 3px; color: #ffffff;">{$safe($owner)}</td>
                  <td align="right" style="font-size: 11px; line-height: 24px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: #ffd9db;">New enquiry</td>
                </tr>
                <tr>
                  <td colspan="2" style="padding-top: 8px; font-size: 13px; line-height: 18px; color: #ffd9db;">From the contact form on {$safe($host)}</td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td class="mobile-pad dk-card" style="background-color: #ffffff; padding: 40px 40px 32px;">
              <p class="dk-muted" style="margin: 0 0 6px; font-size: 12px; line-height: 16px; color: #5f6168;">{$safe($date)}</p>
              <h1 class="mobile-title dk-h" style="margin: 0 0 10px; font-size: 28px; line-height: 34px; font-weight: 700; color: #111214;">{$safe($name)}</h1>
              <p style="margin: 0; font-size: 16px; line-height: 24px;"><a class="dk-link" href="{$safe($reply)}" style="color: #c8161e; text-decoration: underline;">{$safe($email)}</a></p>
            </td>
          </tr>

          <tr>
            <td class="mobile-pad dk-tint" style="background-color: #f7f7f4; padding: 28px 40px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="background-color: #b3121b; padding: 4px 10px; font-size: 10px; line-height: 14px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: #ffffff;">Details</td>
                </tr>
              </table>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin-top: 12px;">
{$details}              </table>
            </td>
          </tr>

{$messageBlock}          <tr>
            <td class="mobile-pad dk-card" style="background-color: #ffffff; padding: 28px 40px 40px;">
{$fileBlock}              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="background-color: #b3121b; border-radius: 6px;">
                    <a href="{$safe($reply)}" style="display: inline-block; padding: 14px 24px; font-size: 15px; line-height: 20px; color: #ffffff; text-decoration: none;">Reply to {$safe($name)} &rarr;</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td class="mobile-pad" align="center" style="background-color: #0d171a; padding: 28px 40px;">
              <p style="margin: 0; font-size: 12px; line-height: 18px; color: #9aa5a8;">Sent by the contact form on <a href="{$safe($home)}/" style="color: #ecece8; text-decoration: none;">{$safe($host)}</a>.<br>Pressing Reply writes to the visitor, not to this mailbox.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
HTML;
}

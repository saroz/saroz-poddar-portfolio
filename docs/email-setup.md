# Set up email for the contact form

## Hostinger
1. In hPanel, open **Emails** and create a mailbox, such as `form@example.com`.
2. In the domain's DNS settings, check that the SPF and DKIM records hPanel
   shows for email are there. Without them, messages may go to spam.
3. On GitHub, open **Settings → Environments → Prod** and add these secrets:
   - `HOSTINGER_SMTP_USER`: the full mailbox address
   - `HOSTINGER_SMTP_PASSWORD`: the mailbox password
   - `CONTACT_TO`: where you want to read messages (optional)
4. Run the deploy workflow again, then send a test message.

## Gmail or another provider
For Gmail, turn on 2-Step Verification and create an **app password**. Use
`smtp.gmail.com`, port `465` and `ssl`. Other providers list their own values.

Set `HOSTINGER_SMTP_HOST`, `HOSTINGER_SMTP_PORT` and `HOSTINGER_SMTP_SECURE`,
and add all three to the "Write the contact form settings" step in `deploy.yml`.

## If it does not work
| What you see | What to check |
| --- | --- |
| "Message not sent" | The PHP error log on your host: look for `Contact form:` |
| Error 503 | A mail setting is missing, or PHP is older than 8.1 |
| Error 502 | Wrong mailbox, password, server or port |
| Error 429 | The hourly or daily message limit was reached |
| "Sent", but no email | The spam folder, `CONTACT_TO`, and SPF and DKIM |
| "Sent" within 3 seconds of opening the page | It was treated as spam and dropped |

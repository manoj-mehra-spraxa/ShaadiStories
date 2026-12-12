# ShaadiStories — authentication email setup

## What the app does
- The existing email sign-in form uses Supabase Auth OTP/magic links. Supabase creates a new account on first sign-in (when email signups are enabled) and signs returning users in.
- The app now explicitly redirects the verified user back to the current ShaadiStories site URL.
- Branded HTML for Supabase Auth → Email Templates → Magic Link is in `supabase/email-templates/magic-link.html`.
- Suggested subject: **Your ShaadiStories sign-in link**

## Apply the email design
1. Open the [ShaadiStories Supabase Auth email templates](https://supabase.com/dashboard/project/fyxkzqxcevgmiwumnayw/auth/templates).
2. Open the **Magic Link** template.
3. Set the subject to `Your ShaadiStories sign-in link`.
4. Replace the template body with the contents of `supabase/email-templates/magic-link.html`, then save.
5. In Authentication → URL Configuration, set the Site URL to `https://shaadistories.netlify.app` and add that URL to the Redirect URLs allow-list. Add your preview/local URLs only if you use them.

## Send authentication emails from manojmehra9014@gmail.com
Supabase Auth sends these emails. The Gmail connector connected to ChatGPT is not available to the public website and must not be embedded in frontend code.

If you want the From address to be your Gmail address, configure SMTP in the Supabase dashboard yourself:
1. Secure the Google account with 2-Step Verification and create a Google App Password (never share it in chat or commit it).
2. In Supabase → Project Settings → Authentication/SMTP (or Auth → SMTP settings), enable custom SMTP and enter:
   - Host: `smtp.gmail.com`
   - Port: `465` (SSL) or `587` (STARTTLS)
   - Username: `manojmehra9014@gmail.com`
   - Password: your Google App Password
   - Sender email: `manojmehra9014@gmail.com`
   - Sender name: `ShaadiStories`
3. Save the settings and send a test sign-in link to an address you control.

**Important:** Gmail personal accounts have sending limits and may restrict automated/transactional traffic. This is suitable only for low-volume testing; it is not a dependable production mail service. For customer traffic, use a transactional email provider and a verified sending domain. Never put SMTP credentials, an App Password, Supabase service-role key, or provider API key in the React app, Netlify/Vercel frontend variables, or GitHub.

## Rate limits
Supabase's built-in email sender is rate-limited. Custom SMTP is required before real users can reliably receive authentication emails. Avoid repeatedly requesting links while rate-limited; wait for the limit window to reset.

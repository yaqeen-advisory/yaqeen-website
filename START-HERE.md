# Yaqeen website: start here

You do not need to code. This guide takes you from "files on my computer" to "live website that I can edit from my browser".
Total time for first launch: about 1 hour. Cost: free to start. You only pay for your domain name (about ₹800 to ₹1,200 a year for a .com or .in).

---

## 1. What you have

A folder called `yaqeen-site`. Inside it:

| Part | What it is |
|---|---|
| `src/` | The website itself (pages, text, design) |
| `src/admin/` | The editing screen you will log into |
| `src/insights/` | Your articles (the 6 starter articles are here) |
| `src/jobs/` | Job posts (empty for now) |
| `src/_data/` | Settings: contact info, services, FAQs, cost-comparison numbers |

Think of it like this: **GitHub** stores your website files. **Netlify** turns them into a live website and collects form submissions. **Your admin page** (yourwebsite.com/admin) is where you edit.

---

## 2. Before you launch: fill these in (10 minutes)

The site works without these, but a few things stay hidden or generic until you add them.

1. **Contact details**: email, phone, WhatsApp number. The WhatsApp button and footer contacts only show once you fill them.
2. **Social media links**: Instagram, LinkedIn, X. They currently point to each platform's home page.
3. **Yaqeen fees on the home page**: the comparison uses **placeholder fees I chose** (India Core ₹15,000, Full ₹49,000; Saudi SAR 6,000 / 18,000; UAE AED 6,000 / 18,000). Replace them with the fees you really want to advertise.
4. **Claims to confirm are true for you**: "ACCA-qualified team", "Big 4 and startup experience", "starts in about a week", "5 to 7 days month-end", "NDA before we see anything". Edit or delete anything you cannot stand behind.

You will do this in the admin page in step 5. Fill them in after the site is live.

---

## 3. Go live (about 45 minutes)

### Step 1. Create a GitHub account
1. Go to **github.com** and sign up (free).
2. Click **+** (top right) > **New repository**.
3. Name it `yaqeen-website`. Choose **Private**. Click **Create repository**.

### Step 2. Upload the website files
1. Unzip the file I gave you.
2. On your new repository page click **uploading an existing file**.
3. Open the unzipped `yaqeen-site` folder and **drag everything inside it** (not the folder itself) into the browser. You should see `src`, `package.json`, `netlify.toml` and others.
4. Click **Commit changes**.

### Step 3. Create a Netlify account and publish
1. Go to **netlify.com** and sign up using **Continue with GitHub**.
2. Click **Add new project** > **Import an existing project** > **GitHub**. Pick `yaqeen-website`.
3. Do not change any setting. Click **Deploy**.
4. Wait 1 to 2 minutes. Netlify shows a link like `something.netlify.app`. **That is your live website.**

### Step 4. Connect your own domain
1. Buy a domain from a registrar you trust (GoDaddy, Namecheap, Hostinger, Cloudflare). Try `yaqeen` plus your suffix, and check the name is free to use as a brand first.
2. In Netlify: **Domain management** > **Add a domain**. Follow the on-screen steps. It tells you exactly what to change at your registrar (called DNS records).
3. Wait up to a few hours. HTTPS (the padlock) is added automatically.
4. Then in the admin page set **Website address** to your domain (step 5). This makes Google use the right address.

### Step 5. Turn on your editing page (one-time, 15 minutes)
This lets you log in at `yourwebsite.com/admin`.

1. **Tell the admin your GitHub name.** In GitHub, open `src/admin/config.yml`. Click the pencil icon. Change `YOUR-GITHUB-USERNAME` to your real username. Also change both `https://example.com` lines to your website address. Click **Commit changes**.
2. **Create a GitHub login key.** In GitHub: your profile picture > **Settings** > **Developer settings** > **OAuth Apps** > **New OAuth App**.
   - Application name: `Yaqeen admin`
   - Homepage URL: your website address
   - Authorization callback URL: `https://api.netlify.com/auth/done`
   - Click **Register application**, then **Generate a new client secret**. Keep this page open.
3. **Give the key to Netlify.** In Netlify open your project > **Project configuration** (or Site configuration) > **Access & security** > **OAuth** > **Install provider**. Choose **GitHub** and paste the **Client ID** and **Client secret**. (Menu names move around sometimes. Search "OAuth" in Netlify's settings if you cannot find it.)
4. Visit `yourwebsite.com/admin` and click **Login with GitHub**. You are in.

If login fails, check that the callback URL is exactly as above and that the repository name in `config.yml` is right.

---

## 4. Everyday jobs

Every change you publish goes live in about 1 to 2 minutes.

### Edit text and settings
Admin > **Site settings & content**. You can change:
- Contact details, WhatsApp, social links, booking link
- The cost-comparison numbers on the home page
- Home page FAQs
- All six service areas and every service under them

Other text (home headlines, About, Careers, market pages) lives in files. To edit one: open the file in GitHub (for example `src/about/index.njk`), click the pencil, change the words **between** the `<p>`, `<h2>` and similar tags, and click **Commit changes**. Do not touch anything inside `{% %}` or `{{ }}`. If unsure, ask Claude to make the change.

### Post an article (News & Insights)
1. Admin > **News & Insights (articles)** > **New Article**.
2. Fill in: **Title**, **Category**, **Summary** (1 or 2 sentences), then the article.
3. Use **Publish** > **Publish now**.

Tips that help Google:
- One topic per article. Put the main phrase in the title ("Zakat or income tax in Saudi Arabia").
- 600 to 1,200 words. Short paragraphs. Use headings.
- Add 1 or 2 links to your own service pages.
- Name your sources at the end.
- Set a future date to schedule it. Tick **Hide for now** to save a draft.

### Post a job
1. Admin > **Job openings** > **New Job**.
2. Fill the details. Keep **Status = open**.
3. Publish. It shows on the Careers page with its own Apply form, and Google can list it in job search.
4. When filled, change **Status** to **closed**. It disappears from Careers.

### Read applications and enquiries
1. Netlify > your project > **Forms**.
2. Open **contact**, **talent-pool** or **job-application** to read entries. CVs can be downloaded.
3. Get an email for each new entry: **Forms** > **Form notifications** > **Add notification** > **Email notification**.

Netlify's free plan has a monthly allowance (credits) that covers visits, builds and form entries. If a site uses it all, Netlify pauses the site until the next month, and emails you at 50%, 75% and 100%. Check **Usage** now and then. A paid plan removes the worry.

### See who visits (analytics)
1. Go to **analytics.google.com** > create an account and a **Property** > **Web** data stream. Copy the **Measurement ID** (looks like `G-XXXXXXXXXX`).
2. Admin > **Site settings** > **Google Analytics ID** > paste > Publish.
3. The site already sends two useful events: `generate_lead` (someone sent a form) and `finance_health_check_complete`. In Google Analytics > **Admin** > **Events**, mark them as **Key events**.
4. Optional: **clarity.microsoft.com** is free and shows heatmaps and recordings. Paste its project ID in the same settings page.

Add a cookie notice if you target visitors who expect one. Ask a lawyer if unsure.

### Get found on Google (do this in week 1)
1. **search.google.com/search-console** > add your domain > verify (it gives you a code to add at your registrar).
2. Open **Sitemaps** and submit `sitemap.xml`.
3. Create a **Google Business Profile** for your Kozhikode office. This helps people searching "accountant near me".
4. Share every new article on LinkedIn and WhatsApp. Links from real people matter.

What to check each Monday (5 minutes): visitors, top pages, form entries, Search Console clicks.

---

## 5. What is already built in for search (SEO)

- Own page for each of the 6 services and 3 markets (India, Saudi Arabia, UAE)
- Page titles and descriptions, share images, sitemap, robots file and RSS feed
- Rich data for Google (organisation, FAQs, articles, breadcrumbs, job posts)
- Free tools (calculators and health check) that attract visitors and links
- Fast pages, mobile friendly, accessible

Biggest lever from here: **publish 2 useful articles a month** and keep the Google Business Profile active.

---

## 6. Things I could not decide for you

- **Trademark.** Your logo guide says "Yaqeen" has not been searched in India or the GCC. Do it before you spend on branding.
- **Who can sign what.** In India, audit and some tax representation are reserved for CAs, and ACCA status does not replace that. In Saudi Arabia and the UAE, accounting and tax-agent services can need local licences. Check this with a local adviser before you promise services in each country. The site already says you do not sign audits.
- **Privacy and terms pages.** They are plain-language drafts. Have a lawyer read them once.
- **Salary data.** The comparison cites Indeed India (Sep 2026), Jooble Saudi Arabia (Nov 2026) and Jooble UAE (Jul 2026). Averages move. Refresh them every quarter.
- **Arabic version.** Not built. Worth doing later for Saudi reach.

---

## 7. If something goes wrong

- **A change broke the site.** Netlify > **Deploys**. Find the last good one > **Publish deploy**. Site is back in seconds.
- **A deploy failed.** Open it and read the red text. Send it to Claude with the zip.
- **Admin will not log in.** See the last lines of step 5.
- **Not sure how to do something.** Ask Claude. Attach this folder and describe what you want in plain words.

You can also preview on your own computer (optional): install Node.js, open the folder in a terminal, run `npm install` then `npm start`, and visit `localhost:8080`.

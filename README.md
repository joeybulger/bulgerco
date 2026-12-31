# Boarhog V1 — standalone GitHub Pages prototype

This is the initial dark graphite / ivory / brass corporate site for review at **bulgerco.com**. It is independent of joeybulger.com. All source files and assets are flat in the root; no build process, packages, paid services or backend.

## Deploy to bulgerco.com
1. Visit https://github.com/new. Create a **new** repository named `boarhog-preview` (a normal project repository, not your existing joeybulger repository or your account's username.github.io repository). Choose Public for free GitHub Pages. Do not upload confidential documents.
2. Extract the ZIP. Upload its **contents**, not the ZIP or surrounding folder, to the root of the new repository using Add file → Upload files. Commit to main. Check that index.html, style.css, site.js, content.js, market.js, the other HTML files and the images/PDF all sit next to one another.
3. In the new repository, go to Settings → Pages. Select Deploy from a branch, main, /(root), Save. GitHub will show the deployment URL when ready.
4. Under your GitHub account Settings → Pages, verify the custom domain if that option is available. GitHub supplies a unique verification TXT record; follow its own displayed instructions at your DNS provider. This is not the same as the CNAME record below.
5. In the new repository's Pages settings, enter `bulgerco.com` under Custom domain and Save. GitHub will normally create a CNAME file in the repository. Keep that file. Do not upload a CNAME file to a different repository.
6. In Namecheap → Domain List → Manage next to **bulgerco.com** → Advanced DNS → Host Records, if using Namecheap BasicDNS/PremiumDNS/FreeDNS, set these records:

   | Type | Host | Value |
   | --- | --- | --- |
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | YOUR-GITHUB-USERNAME.github.io |

   Use your exact GitHub account or organization username, not the repository name or a URL with a path. TTL Automatic is fine. Remove conflicting old web A/AAAA/CNAME/redirect records for @ or www only if they are obsolete; preserve MX, email-validation TXT, DKIM, SPF, DMARC, verification and unrelated records. If the domain uses third-party nameservers, configure the DNS there instead.
7. Wait for Pages to pass its DNS check, then select Enforce HTTPS when available. Visit https://bulgerco.com and https://www.bulgerco.com. Deployment can take several minutes and certificate availability may take up to 24 hours. Do not change joeybulger.com DNS/settings.

Official instructions:
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- https://www.namecheap.com/support/knowledgebase/article.aspx/9645/2208/how-do-i-link-my-domain-to-github-pages/

## Content editing
- **Home, text:** edit index.html. All five main homepage sections follow the agreed order; Current Employees and Store have separate pages.
- **Theme:** style.css; change color variables at the top.
- **Photography:** temporary, user-supplied maritime shots are included as hero.webp, drydock.webp and fleet.webp. Replace an existing image with the same filename, or update the image reference and its photo note in index.html. boarhog-logo.webp is the supplied logo.
- **Leadership portraits:** upload portrait files to the root, then populate the matching entries in content.js. Suggested names: joseph-bulger-iii.webp, john-quintana.webp, joseph-bulger-iv.webp, tonya-carroll.webp. The placeholder is replaced only if the photo successfully loads.
- **Core competencies:** Boarhog_Core_Competencies_Draft.pdf is a preliminary, one-page condensed document for review; replace the file after approval. Its content is adapted from the eight-competency document previously supplied and does not include confidential rate, task-order or program details.
- **SeaPort-NxG / additional download:** upload an approved, publicly releasable PDF, set its filename under documents in content.js. Links remain absent until configured. Never place restricted contract materials in a public repository.
- **Current Employees:** edit bulletin and newsletters arrays in content.js after approval. Upload an approved public newsletter PDF next to the HTML. The newest edition can be listed first. Private associate material must remain within approved authenticated company services.
- **Workforce geography:** the prototype marks only confirmed San Diego headquarters, not residential or unverified employee locations. Replace workforce-map.svg or update its static labels with approved city-level regional data.
- **Career submissions:** Eddy links route applicants to the live company job listings; a careers email link supports attaching a résumé manually. This prototype has no file collection, storage or secure upload backend. An approved applicant intake system is required for any actual direct upload feature.
- **Market intelligence:** edit the market object in market.js to add verified public data. Each category labels its distinct measure. The SeaPort tab uses NAVSEA professional support task-order obligations as a limited proxy, not overall vehicle spending. Future-year values are a clearly labeled optional illustration, not government forecasts. No external API is queried.
- **Visit status:** one local browser storage flag, no global visitor counting or third-party analytics.
- Noindex/nofollow metadata is deliberately present in all four pages during review. The site and repository are nevertheless public; noindex is not access control.

## Migrate to boarhogllc.com and reclaim bulgerco.com
The site uses relative file links, so it can be deployed at a different domain without code changes. Keep the existing Boarhog website live until all content, photos, downloads, career links and approvals are ready.
1. Export and back up the old Boarhog website and its hosting/DNS configuration. Record current web records plus mail records; preserve Microsoft 365 mail/service DNS.
2. Decide whether the production website will use a Boarhog-controlled GitHub organization/repository or a different static web host. For corporate ownership, copy/transfer the tested site to the company's account. Test before changing the live domain.
3. If continuing with GitHub Pages, verify boarhogllc.com in the corporate account and set the production repository's Pages custom domain to boarhogllc.com. Do not assign the same custom domain to two Pages sites. Remove noindex/nofollow only when ownership approves public indexing.
4. Change only production web DNS records once the replacement is ready. Keep previous hosting active until HTTPS and redirects are verified.
5. Once the migration is proven, remove bulgerco.com from the preview repository's Pages custom domain and change/remove its web DNS records promptly. You can repurpose bulgerco.com with a new repository or other hosting; do not leave a dangling GitHub Pages DNS record.
6. If the production launch has problems, restore the previous web DNS and old host. DNS caching can cause a temporary delay in rollback. Revert deployment commits in GitHub if a content change alone is the problem.

## Public data citations
- Navy FY2024 request: https://www.secnav.navy.mil/fmc/fmb/Documents/24pres/Budget_Highlights_Book.pdf
- Navy FY2025 request: https://www.secnav.navy.mil/fmc/fmb/Documents/25pres/Highlights_Book.pdf
- Navy FY2026 request: https://www.secnav.navy.mil/fmc/fmb/Documents/26pres/Highlights_Book.pdf
- Navy FY2027 request: https://www.navy.mil/Press-Office/Press-Releases/display-pressreleases/Article/4464720/department-of-the-navy-releases-fy27-budget-request/
- Defense FY25 actuals, FY26 enacted, FY27 requested: https://comptroller.war.gov/Portals/45/Documents/defbudget/FY2027/FY2027_Budget_Request_Overview_Book.pdf
- NAVSEA professional support services (GAO report): https://files.gao.gov/reports/GAO-26-107889/index.html
- GSA MAS historical sales: https://origin-www.gsa.gov/system/files/FY%202025%20GSA%20Annual%20Performance%20Report%20%28APR%29%2005-13-26.pdf
- Government-wide contract obligations: https://files.gao.gov/reports/GAO-26-108615/index.html
- Official SBA address lookup: https://maps.certify.sba.gov/hubzone/map

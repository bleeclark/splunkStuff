# Profile Demo 5

Splunk app id: `profileDemo5`

This folder is the app. Splunk reads `default/`, `appserver/`, `metadata/`, and `bin/`. You edit `src/`. `npm run build` writes the bundles Splunk actually runs.

```
src/pages/                  pages you edit (profile, feedback, nt_dashboard, drilldowns)
src/pages/profile/ProfileStyles.jsx
src/pages/profile/data/     demo charts, entity list, loadjob names
src/components/             charts
default/                    views, nav, saved searches, app.conf
default/savedsearches.conf  td_entity_list, td_profile_cards, td_profile_charts, td_profile_metrics
appserver/templates/        HTML that loads each page
appserver/static/pages/     generated bundles — do not edit
bin/snow_ticket.py          ServiceNow ticket endpoint
```

## Edit on the computer where the tar is installed

Requires Node 20 or newer.

```bash
cd "$SPLUNK_HOME/etc/apps/profileDemo5"
npm install
# change files under src/pages
npm run build
```

The build prints a `?v=` value. Open the page with that query string, or hard-refresh.

```
http://<splunk-host>:8000/en-US/app/profileDemo5/profile?v=<stamp>
```

`npm start` rebuilds when you save a file.

ServiceNow credentials stay in `local/snow.conf` on the server (create that file; it is not in the tar). Restart Splunk once after the first install so the ticket endpoint and saved searches register.

# Anonymous usage events

ActiveYear records one data point per event in the Cloudflare Analytics Engine dataset `activeyear_events`. The `EVENTS` binding is configured in `wrangler.toml`. The app writes events through `POST /api/event` (`src/routes/api/event/+server.ts`).

The columns are `blob1` = event, `blob2` = value, `blob3` = Cloudflare's country, `double1` = 1, and `index1` = event. We do not record an IP address, user agent, ID, or our own timestamp. Event names and allowed values are in `src/lib/constants/events.ts`; any other value gets a 400 response. The client does nothing in development and E2E.

Events and values:

- `upload_success`: activity count bucket (`1-10`, `11-50`, `51-200`, `200+`)
- `upload_error`: why the upload failed
  - `invalid-extension`: not a `.csv`, `.json` or `.zip` file
  - `zip-unreadable`: a zip that could not be opened (corrupt, encrypted or an unknown compression)
  - `zip-unsupported-browser`: a compressed zip in a browser without `DecompressionStream('deflate-raw')` (Safari before 16.4)
  - `zip-missing-activities`: a zip without `activities.csv`
  - `unrecognised`: a CSV no parser recognises
  - `strava-unsupported-language`: a Strava export in a language the parser cannot read
  - `strava-wrong-csv`: a CSV from the Strava archive other than `activities.csv`, matched by its file name or header (the name is never sent)
  - `rows-rejected`: no row could be read
  - `no-activities-in-year`: rows read, none in the target year
  - `invalid-saved-year`: a saved `.json` year that could not be loaded
  - `read-failed`: the browser could not read the file
  - Data from before these values used `unsupported-file-type` (now `invalid-extension` and the zip values) and `unsupported-format` (now `unrecognised`, `strava-unsupported-language` and `strava-wrong-csv`). The endpoint still accepts both from older open tabs.
- `theme_selected`: theme
- `export`: theme
- `more_stats_opened`
- `sports_count`: bucket (`1`, `2`, `3-5`, `6+`)
- `support_clicked`: placement (`export`, `footer`, `floating`)
- `client_error`: where the client hit an error, at most once per value per page load. No message or stack is sent.
  - `uncaught`: an error thrown outside a handler, from SvelteKit's `handleError` or the window `error` event. Cross-origin "Script error." events carry no error and are skipped.
  - `unhandled-rejection`: a promise rejection nothing caught
  - `export-failed`: card export failed
  - `export-fonts`: card export stopped because the theme fonts did not load

## Weekly summary

This Analytics Engine SQL API query accounts for sampling:

```sql
SELECT
  toStartOfInterval(timestamp, INTERVAL '7' DAY) AS week,
  blob1 AS event,
  blob2 AS value,
  SUM(_sample_interval) AS events
FROM activeyear_events
WHERE timestamp > NOW() - INTERVAL '90' DAY
GROUP BY week, event, value
ORDER BY week DESC, event, events DESC
```

Save the query as `query.sql`, then run:

```sh
curl "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/analytics_engine/sql" -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" --data-binary @query.sql
```

The token needs Account Analytics Read.

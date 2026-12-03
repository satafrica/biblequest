Daily 9 AM ET watch on mybiblegem.com.
- assets: sorted, unique assets/*.js|css names from https://mybiblegem.com/ raw HTML.
- questions fingerprint SQL:
  select count(*) n, count(*) filter (where status='published') pub, md5(string_agg(md5(q::text), '' order by q.id)) fp from questions q
If either differs from baseline.json: run tests/e2e/draft-rewrites.spec.ts against the live site, clean up the test guests, then update baseline.json.
Database access (since 2026-12-02): the dashboard tab no longer allows scripted lookups.
Use tests/live-watch/db.sh with SUPA_HANDLE=custom-cred:7f502c0a-b878-4726-b867-83972cb1beb0@api.supabase.com
(scoped Supabase token: MyBibleGem project only, Database read and write). HTTP 201 = success.

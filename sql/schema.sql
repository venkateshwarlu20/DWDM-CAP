-- PostgreSQL star schema: one row per observed asset/date.
CREATE TABLE IF NOT EXISTS dim_date (
  date_key INTEGER PRIMARY KEY, calendar_date DATE UNIQUE NOT NULL,
  day SMALLINT NOT NULL, month SMALLINT NOT NULL, month_name TEXT NOT NULL,
  quarter SMALLINT NOT NULL, year SMALLINT NOT NULL, weekday SMALLINT NOT NULL
);
CREATE TABLE IF NOT EXISTS dim_asset (
  asset_key SMALLSERIAL PRIMARY KEY, asset_code TEXT UNIQUE NOT NULL,
  asset_name TEXT NOT NULL, currency CHAR(3) NOT NULL, unit TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS dim_source (
  source_key SMALLSERIAL PRIMARY KEY, filename TEXT UNIQUE NOT NULL,
  source_type TEXT NOT NULL, imported_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS fact_daily_price (
  date_key INTEGER NOT NULL REFERENCES dim_date(date_key),
  asset_key SMALLINT NOT NULL REFERENCES dim_asset(asset_key),
  source_key SMALLINT NOT NULL REFERENCES dim_source(source_key),
  close NUMERIC(16,6) NOT NULL, open NUMERIC(16,6), high NUMERIC(16,6), low NUMERIC(16,6), volume NUMERIC(20,4),
  PRIMARY KEY(date_key, asset_key)
);
CREATE INDEX IF NOT EXISTS fact_daily_asset_date ON fact_daily_price(asset_key,date_key);
-- Snowflake hierarchy (optional normalized alternative).
CREATE TABLE IF NOT EXISTS dim_year (year_key SMALLINT PRIMARY KEY, calendar_year SMALLINT UNIQUE NOT NULL);
CREATE TABLE IF NOT EXISTS dim_quarter (quarter_key INTEGER PRIMARY KEY, year_key SMALLINT NOT NULL REFERENCES dim_year(year_key), quarter_number SMALLINT NOT NULL);
CREATE TABLE IF NOT EXISTS dim_month (month_key INTEGER PRIMARY KEY, quarter_key INTEGER NOT NULL REFERENCES dim_quarter(quarter_key), month_number SMALLINT NOT NULL, month_name TEXT NOT NULL);
-- Snowflake date path: link each calendar date to its normalized month.
ALTER TABLE dim_date ADD COLUMN IF NOT EXISTS month_key INTEGER REFERENCES dim_month(month_key);
-- Example OLAP roll-up: monthly mean, extrema and observation count.
-- SELECT a.asset_code, date_trunc('month', d.calendar_date) AS month,
--        AVG(f.close), MIN(f.close), MAX(f.close), COUNT(*)
-- FROM fact_daily_price f JOIN dim_asset a USING(asset_key) JOIN dim_date d USING(date_key)
-- GROUP BY 1,2 ORDER BY 2,1;

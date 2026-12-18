create table if not exists rate_limits (
  bucket text not null,
  ip text not null,
  window_start timestamptz not null,
  hits integer not null,
  primary key (bucket, ip, window_start)
);

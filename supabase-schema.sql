-- Run this once in your Supabase SQL Editor
-- Dashboard → SQL Editor → New Query → paste → Run

create table if not exists leads (
  id                            bigserial primary key,
  submitted_at                  timestamptz default now(),
  
  -- LeadProsper response
  lead_id                       text,
  status                        text,
  lp_code                       integer,
  lp_message                    text,
  
  -- Personal
  first_name                    text,
  last_name                     text,
  email                         text,
  phone                         text,
  alt_phone                     text,
  date_of_birth                 text,
  street                        text,
  city                          text,
  state                         text,
  zip                           text,
  
  -- Medical
  diagnosis_date                text,
  other_cancer_type             text,
  medication                    text,
  who_is_doctor                 text,
  where_diagnosed               text,
  diagnosed_address             text,
  diagnosed_phone               text,
  diagnosing_doctor             text,
  where_treated                 text,
  treated_address               text,
  treated_phone                 text,
  treated_doctor                text,
  
  -- Legal
  currently_working_with_attorney text,
  social_security               text,
  
  -- Verification
  verification_id               text,
  verification_id_2             text,
  plaid_id                      text,
  external_id                   text,
  
  -- Campaign
  agent_name                    text,
  center_code                   text,
  data_source                   text,
  lp_subid1                     text,
  lp_subid2                     text,
  ip_address                    text,
  inquiry_date                  text,
  notes                         text,
  
  -- Documents
  proof_of_cancer               text,
  proof_of_medication           text,
  photo_id_url                  text
);

-- Index for common filters
create index if not exists leads_status_idx on leads(status);
create index if not exists leads_submitted_at_idx on leads(submitted_at desc);
create index if not exists leads_email_idx on leads(email);
create index if not exists leads_center_code_idx on leads(center_code);

-- Disable row-level security so the service key can read/write freely
alter table leads disable row level security;

-- WAREFLOW foundation schema (PostgreSQL 17+)
-- Apply through a reviewed migration process. Do not run against production without DBA review.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;

CREATE TYPE record_status AS ENUM ('ACTIVE','INACTIVE','ARCHIVED');
CREATE TYPE membership_status AS ENUM ('INVITED','ACTIVE','SUSPENDED','REVOKED');
CREATE TYPE location_status AS ENUM ('ACTIVE','BLOCKED','INACTIVE');
CREATE TYPE audit_action AS ENUM ('CREATE','UPDATE','DELETE','LOGIN','LOGOUT','APPROVE','REJECT','EXPORT','ACCESS_DENIED','SYSTEM');

CREATE TABLE tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug citext NOT NULL UNIQUE,
  legal_name text NOT NULL,
  trading_name text,
  country_code char(2) NOT NULL DEFAULT 'AU',
  default_currency char(3) NOT NULL DEFAULT 'AUD',
  timezone text NOT NULL DEFAULT 'Australia/Sydney',
  status record_status NOT NULL DEFAULT 'ACTIVE',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  legal_name text NOT NULL, trading_name text, abn varchar(11), email citext, phone text,
  address jsonb NOT NULL DEFAULT '{}'::jsonb, status record_status NOT NULL DEFAULT 'ACTIVE',
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id), UNIQUE (tenant_id,abn)
);
CREATE TABLE app_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), identity_subject text NOT NULL UNIQUE,
  email citext NOT NULL UNIQUE, display_name text NOT NULL, status record_status NOT NULL DEFAULT 'ACTIVE',
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  company_id uuid, user_id uuid NOT NULL REFERENCES app_users(id), status membership_status NOT NULL DEFAULT 'INVITED',
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (tenant_id,company_id) REFERENCES companies(tenant_id,id),
  UNIQUE (tenant_id,user_id)
);
CREATE TABLE roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid REFERENCES tenants(id),
  code text NOT NULL, name text NOT NULL, description text, is_system boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (tenant_id,code)
);
CREATE TABLE permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL UNIQUE, description text NOT NULL
);
CREATE TABLE role_permissions (
  role_id uuid NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id uuid NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY(role_id,permission_id)
);
CREATE TABLE membership_roles (
  membership_id uuid NOT NULL REFERENCES memberships(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES roles(id), PRIMARY KEY(membership_id,role_id)
);
CREATE TABLE clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  company_id uuid, client_code text NOT NULL, legal_name text NOT NULL, trading_name text, abn varchar(11),
  contacts jsonb NOT NULL DEFAULT '[]'::jsonb, configuration jsonb NOT NULL DEFAULT '{}'::jsonb,
  status record_status NOT NULL DEFAULT 'ACTIVE', created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (tenant_id,company_id) REFERENCES companies(tenant_id,id),
  UNIQUE(tenant_id,id), UNIQUE(tenant_id,client_code), UNIQUE(tenant_id,abn)
);
CREATE TABLE warehouses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  company_id uuid NOT NULL, code text NOT NULL, name text NOT NULL, timezone text NOT NULL DEFAULT 'Australia/Sydney',
  address jsonb NOT NULL DEFAULT '{}'::jsonb, operating_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  status record_status NOT NULL DEFAULT 'ACTIVE', created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY(tenant_id,company_id) REFERENCES companies(tenant_id,id),
  UNIQUE(tenant_id,id), UNIQUE(tenant_id,code)
);
CREATE TABLE warehouse_access (
  membership_id uuid NOT NULL REFERENCES memberships(id) ON DELETE CASCADE,
  warehouse_id uuid NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
  PRIMARY KEY(membership_id,warehouse_id)
);
CREATE TABLE client_access (
  membership_id uuid NOT NULL REFERENCES memberships(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  PRIMARY KEY(membership_id,client_id)
);
CREATE TABLE zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  warehouse_id uuid NOT NULL REFERENCES warehouses(id), code text NOT NULL, name text NOT NULL,
  zone_type text NOT NULL, temperature_profile text, status record_status NOT NULL DEFAULT 'ACTIVE',
  UNIQUE(tenant_id,id), UNIQUE(warehouse_id,code)
);
CREATE TABLE locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  warehouse_id uuid NOT NULL REFERENCES warehouses(id), zone_id uuid NOT NULL REFERENCES zones(id),
  parent_location_id uuid REFERENCES locations(id), code text NOT NULL, location_type text NOT NULL,
  status location_status NOT NULL DEFAULT 'ACTIVE', capacity jsonb NOT NULL DEFAULT '{}'::jsonb,
  restrictions jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tenant_id,id), UNIQUE(warehouse_id,code)
);
CREATE TABLE suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  supplier_code text NOT NULL, name text NOT NULL, abn varchar(11), contacts jsonb NOT NULL DEFAULT '{}'::jsonb,
  status record_status NOT NULL DEFAULT 'ACTIVE', UNIQUE(tenant_id,id), UNIQUE(tenant_id,supplier_code)
);
CREATE TABLE products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  owner_client_id uuid, sku text NOT NULL, name text NOT NULL, description text,
  base_uom text NOT NULL, dimensions jsonb NOT NULL DEFAULT '{}'::jsonb,
  tracking_policy jsonb NOT NULL DEFAULT '{}'::jsonb, industry_profile text NOT NULL DEFAULT 'GENERAL',
  attributes jsonb NOT NULL DEFAULT '{}'::jsonb, status record_status NOT NULL DEFAULT 'ACTIVE',
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY(tenant_id,owner_client_id) REFERENCES clients(tenant_id,id),
  UNIQUE(tenant_id,id), UNIQUE(tenant_id,owner_client_id,sku)
);
CREATE TABLE product_identifiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  product_id uuid NOT NULL REFERENCES products(id), identifier_type text NOT NULL, identifier_value text NOT NULL,
  uom text, is_primary boolean NOT NULL DEFAULT false, UNIQUE(tenant_id,identifier_type,identifier_value)
);
CREATE TABLE handling_units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  warehouse_id uuid NOT NULL REFERENCES warehouses(id), hu_code text NOT NULL, hu_type text NOT NULL,
  parent_hu_id uuid REFERENCES handling_units(id), status text NOT NULL DEFAULT 'OPEN', attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE(tenant_id,id), UNIQUE(warehouse_id,hu_code)
);
CREATE TABLE inventory_lots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  product_id uuid NOT NULL REFERENCES products(id), lot_code text NOT NULL, manufacture_date date, expiry_date date,
  attributes jsonb NOT NULL DEFAULT '{}'::jsonb, UNIQUE(tenant_id,product_id,lot_code)
);
CREATE TABLE stock_balances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  warehouse_id uuid NOT NULL REFERENCES warehouses(id), location_id uuid NOT NULL REFERENCES locations(id),
  product_id uuid NOT NULL REFERENCES products(id), owner_client_id uuid,
  lot_id uuid REFERENCES inventory_lots(id), handling_unit_id uuid REFERENCES handling_units(id),
  on_hand numeric(18,4) NOT NULL DEFAULT 0 CHECK(on_hand >= 0), reserved numeric(18,4) NOT NULL DEFAULT 0 CHECK(reserved >= 0),
  allocated numeric(18,4) NOT NULL DEFAULT 0 CHECK(allocated >= 0), quarantined numeric(18,4) NOT NULL DEFAULT 0 CHECK(quarantined >= 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY(tenant_id,owner_client_id) REFERENCES clients(tenant_id,id),
  CHECK(reserved + allocated <= on_hand),
  UNIQUE(tenant_id,warehouse_id,location_id,product_id,owner_client_id,lot_id,handling_unit_id)
);
CREATE TABLE stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  warehouse_id uuid NOT NULL REFERENCES warehouses(id), product_id uuid NOT NULL REFERENCES products(id),
  owner_client_id uuid, from_location_id uuid REFERENCES locations(id), to_location_id uuid REFERENCES locations(id),
  lot_id uuid REFERENCES inventory_lots(id), handling_unit_id uuid REFERENCES handling_units(id),
  movement_type text NOT NULL, quantity numeric(18,4) NOT NULL CHECK(quantity > 0), uom text NOT NULL,
  source_type text NOT NULL, source_id uuid, idempotency_key text NOT NULL, reason text,
  actor_user_id uuid REFERENCES app_users(id), occurred_at timestamptz NOT NULL DEFAULT now(),
  correlation_id uuid NOT NULL DEFAULT gen_random_uuid(),
  FOREIGN KEY(tenant_id,owner_client_id) REFERENCES clients(tenant_id,id),
  UNIQUE(tenant_id,idempotency_key)
);
CREATE INDEX idx_stock_movements_product_time ON stock_movements(tenant_id,product_id,occurred_at DESC);
CREATE INDEX idx_stock_balances_lookup ON stock_balances(tenant_id,warehouse_id,product_id);
CREATE TABLE reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  warehouse_id uuid NOT NULL REFERENCES warehouses(id), product_id uuid NOT NULL REFERENCES products(id),
  owner_client_id uuid, reference_type text NOT NULL, reference_id uuid NOT NULL,
  quantity numeric(18,4) NOT NULL CHECK(quantity > 0), status text NOT NULL DEFAULT 'ACTIVE',
  expires_at timestamptz, idempotency_key text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY(tenant_id,owner_client_id) REFERENCES clients(tenant_id,id), UNIQUE(tenant_id,idempotency_key)
);
CREATE TABLE audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid REFERENCES tenants(id),
  actor_user_id uuid REFERENCES app_users(id), action audit_action NOT NULL, entity_type text NOT NULL,
  entity_id uuid, reason text, source text NOT NULL DEFAULT 'WEB', ip_address inet, user_agent text,
  before_data jsonb, after_data jsonb, correlation_id uuid NOT NULL DEFAULT gen_random_uuid(),
  occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_tenant_time ON audit_events(tenant_id,occurred_at DESC);
CREATE TABLE idempotency_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  idempotency_key text NOT NULL, request_hash text NOT NULL, response_status integer,
  response_body jsonb, created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz,
  UNIQUE(tenant_id,idempotency_key)
);

-- Tenant scoping must also be enforced in application queries and authorization.
-- Enable RLS only after the application transaction layer consistently sets app.tenant_id.
-- Example policy template is documented in docs/SECURITY_AND_TENANCY.md.

-- Composite tenant-consistency constraints: prevent cross-tenant references even if
-- an application query accidentally supplies another tenant's entity identifier.
ALTER TABLE zones ADD CONSTRAINT fk_zones_warehouse_tenant
  FOREIGN KEY (tenant_id,warehouse_id) REFERENCES warehouses(tenant_id,id);
ALTER TABLE locations ADD CONSTRAINT fk_locations_warehouse_tenant
  FOREIGN KEY (tenant_id,warehouse_id) REFERENCES warehouses(tenant_id,id);
ALTER TABLE locations ADD CONSTRAINT fk_locations_zone_tenant
  FOREIGN KEY (tenant_id,zone_id) REFERENCES zones(tenant_id,id);
ALTER TABLE locations ADD CONSTRAINT fk_locations_parent_tenant
  FOREIGN KEY (tenant_id,parent_location_id) REFERENCES locations(tenant_id,id);
ALTER TABLE product_identifiers ADD CONSTRAINT fk_identifiers_product_tenant
  FOREIGN KEY (tenant_id,product_id) REFERENCES products(tenant_id,id);
ALTER TABLE handling_units ADD CONSTRAINT fk_handling_units_warehouse_tenant
  FOREIGN KEY (tenant_id,warehouse_id) REFERENCES warehouses(tenant_id,id);
ALTER TABLE handling_units ADD CONSTRAINT fk_handling_units_parent_tenant
  FOREIGN KEY (tenant_id,parent_hu_id) REFERENCES handling_units(tenant_id,id);
ALTER TABLE inventory_lots ADD CONSTRAINT fk_lots_product_tenant
  FOREIGN KEY (tenant_id,product_id) REFERENCES products(tenant_id,id);
ALTER TABLE stock_balances ADD CONSTRAINT fk_balances_warehouse_tenant
  FOREIGN KEY (tenant_id,warehouse_id) REFERENCES warehouses(tenant_id,id);
ALTER TABLE stock_balances ADD CONSTRAINT fk_balances_location_tenant
  FOREIGN KEY (tenant_id,location_id) REFERENCES locations(tenant_id,id);
ALTER TABLE stock_balances ADD CONSTRAINT fk_balances_product_tenant
  FOREIGN KEY (tenant_id,product_id) REFERENCES products(tenant_id,id);
ALTER TABLE stock_balances ADD CONSTRAINT fk_balances_lot_tenant
  FOREIGN KEY (tenant_id,lot_id) REFERENCES inventory_lots(tenant_id,id);
ALTER TABLE stock_balances ADD CONSTRAINT fk_balances_hu_tenant
  FOREIGN KEY (tenant_id,handling_unit_id) REFERENCES handling_units(tenant_id,id);
ALTER TABLE stock_movements ADD CONSTRAINT fk_movements_warehouse_tenant
  FOREIGN KEY (tenant_id,warehouse_id) REFERENCES warehouses(tenant_id,id);
ALTER TABLE stock_movements ADD CONSTRAINT fk_movements_product_tenant
  FOREIGN KEY (tenant_id,product_id) REFERENCES products(tenant_id,id);
ALTER TABLE stock_movements ADD CONSTRAINT fk_movements_from_location_tenant
  FOREIGN KEY (tenant_id,from_location_id) REFERENCES locations(tenant_id,id);
ALTER TABLE stock_movements ADD CONSTRAINT fk_movements_to_location_tenant
  FOREIGN KEY (tenant_id,to_location_id) REFERENCES locations(tenant_id,id);
ALTER TABLE stock_movements ADD CONSTRAINT fk_movements_lot_tenant
  FOREIGN KEY (tenant_id,lot_id) REFERENCES inventory_lots(tenant_id,id);
ALTER TABLE stock_movements ADD CONSTRAINT fk_movements_hu_tenant
  FOREIGN KEY (tenant_id,handling_unit_id) REFERENCES handling_units(tenant_id,id);
ALTER TABLE reservations ADD CONSTRAINT fk_reservations_warehouse_tenant
  FOREIGN KEY (tenant_id,warehouse_id) REFERENCES warehouses(tenant_id,id);
ALTER TABLE reservations ADD CONSTRAINT fk_reservations_product_tenant
  FOREIGN KEY (tenant_id,product_id) REFERENCES products(tenant_id,id);
CREATE UNIQUE NULLS NOT DISTINCT INDEX uq_stock_balance_dimensions_nullsafe ON stock_balances
  (tenant_id,warehouse_id,location_id,product_id,owner_client_id,lot_id,handling_unit_id);

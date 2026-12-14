-- WAREFLOW Phase 7: outbound customer orders and atomic stock reservation
BEGIN;
CREATE TABLE sales_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL REFERENCES tenants(id),
  warehouse_id uuid NOT NULL, client_id uuid, order_number text NOT NULL,
  external_reference text, status text NOT NULL DEFAULT 'OPEN' CHECK(status IN ('OPEN','ALLOCATED','PICKING','PARTIALLY_SHIPPED','SHIPPED','CANCELLED')),
  requested_ship_date date, notes text, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tenant_id,id), UNIQUE(tenant_id,order_number),
  FOREIGN KEY(tenant_id,warehouse_id) REFERENCES warehouses(tenant_id,id),
  FOREIGN KEY(tenant_id,client_id) REFERENCES clients(tenant_id,id)
);
CREATE TABLE sales_order_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, sales_order_id uuid NOT NULL,
  line_number integer NOT NULL CHECK(line_number>0), product_id uuid NOT NULL,
  ordered_quantity numeric(18,4) NOT NULL CHECK(ordered_quantity>0), reserved_quantity numeric(18,4) NOT NULL DEFAULT 0 CHECK(reserved_quantity>=0),
  shipped_quantity numeric(18,4) NOT NULL DEFAULT 0 CHECK(shipped_quantity>=0), notes text,
  UNIQUE(tenant_id,id), UNIQUE(sales_order_id,line_number),
  FOREIGN KEY(tenant_id,sales_order_id) REFERENCES sales_orders(tenant_id,id),
  FOREIGN KEY(tenant_id,product_id) REFERENCES products(tenant_id,id),
  CHECK(reserved_quantity<=ordered_quantity), CHECK(shipped_quantity<=reserved_quantity)
);
CREATE INDEX idx_sales_orders_status ON sales_orders(tenant_id,status,created_at DESC);
CREATE INDEX idx_sales_order_lines_order ON sales_order_lines(tenant_id,sales_order_id,line_number);
COMMIT;

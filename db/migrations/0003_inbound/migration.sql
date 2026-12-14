-- WAREFLOW Phase 6: inbound purchasing and receiving foundation
BEGIN;
ALTER TABLE stock_movements ADD CONSTRAINT uq_stock_movements_tenant_id UNIQUE (tenant_id,id);
CREATE TABLE purchase_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  warehouse_id uuid NOT NULL,
  supplier_id uuid NOT NULL,
  po_number text NOT NULL,
  supplier_reference text,
  status text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('DRAFT','OPEN','PARTIALLY_RECEIVED','RECEIVED','CANCELLED')),
  expected_at date,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id), UNIQUE (tenant_id,po_number),
  FOREIGN KEY (tenant_id,warehouse_id) REFERENCES warehouses(tenant_id,id),
  FOREIGN KEY (tenant_id,supplier_id) REFERENCES suppliers(tenant_id,id)
);
CREATE TABLE purchase_order_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  purchase_order_id uuid NOT NULL,
  line_number integer NOT NULL CHECK (line_number > 0),
  product_id uuid NOT NULL,
  ordered_quantity numeric(18,4) NOT NULL CHECK (ordered_quantity > 0),
  received_quantity numeric(18,4) NOT NULL DEFAULT 0 CHECK (received_quantity >= 0),
  unit_cost numeric(18,4) CHECK (unit_cost IS NULL OR unit_cost >= 0),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id), UNIQUE (purchase_order_id,line_number),
  FOREIGN KEY (tenant_id,purchase_order_id) REFERENCES purchase_orders(tenant_id,id),
  FOREIGN KEY (tenant_id,product_id) REFERENCES products(tenant_id,id),
  CHECK (received_quantity <= ordered_quantity)
);
CREATE TABLE inbound_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  purchase_order_id uuid NOT NULL,
  receipt_number text NOT NULL,
  status text NOT NULL DEFAULT 'POSTED' CHECK (status IN ('POSTED','REVERSED')),
  received_at timestamptz NOT NULL DEFAULT now(),
  reference text,
  idempotency_key text NOT NULL,
  request_hash char(64) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id,id), UNIQUE (tenant_id,receipt_number), UNIQUE (tenant_id,idempotency_key),
  FOREIGN KEY (tenant_id,purchase_order_id) REFERENCES purchase_orders(tenant_id,id)
);
CREATE TABLE inbound_receipt_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  receipt_id uuid NOT NULL,
  purchase_order_line_id uuid NOT NULL,
  product_id uuid NOT NULL,
  warehouse_id uuid NOT NULL,
  location_id uuid NOT NULL,
  quantity numeric(18,4) NOT NULL CHECK (quantity > 0),
  uom text NOT NULL,
  lot_id uuid,
  movement_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (tenant_id,receipt_id) REFERENCES inbound_receipts(tenant_id,id),
  FOREIGN KEY (tenant_id,purchase_order_line_id) REFERENCES purchase_order_lines(tenant_id,id),
  FOREIGN KEY (tenant_id,product_id) REFERENCES products(tenant_id,id),
  FOREIGN KEY (tenant_id,warehouse_id) REFERENCES warehouses(tenant_id,id),
  FOREIGN KEY (tenant_id,location_id) REFERENCES locations(tenant_id,id),
  FOREIGN KEY (tenant_id,lot_id) REFERENCES inventory_lots(tenant_id,id),
  FOREIGN KEY (movement_id) REFERENCES stock_movements(id)
);
CREATE INDEX idx_purchase_orders_status ON purchase_orders(tenant_id,status,created_at DESC);
CREATE INDEX idx_po_lines_order ON purchase_order_lines(tenant_id,purchase_order_id,line_number);
CREATE INDEX idx_inbound_receipts_order ON inbound_receipts(tenant_id,purchase_order_id,received_at DESC);
ALTER TABLE inbound_receipt_lines ADD CONSTRAINT fk_receipt_lines_movement_tenant
  FOREIGN KEY (tenant_id,movement_id) REFERENCES stock_movements(tenant_id,id);
COMMIT;

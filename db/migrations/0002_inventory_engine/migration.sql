-- WAREFLOW Phase 4: transactional inventory engine safeguards.
-- Apply only after 0001_foundation. Test against a disposable database first.

ALTER TABLE stock_movements
  ADD COLUMN request_hash char(64);

ALTER TABLE stock_movements
  ADD CONSTRAINT chk_stock_movement_type CHECK (
    movement_type IN ('RECEIPT','TRANSFER','ADJUSTMENT_INCREASE','ADJUSTMENT_DECREASE','RETURN_RECEIPT','PICK','SHIP','REVERSAL')
  );

ALTER TABLE stock_movements
  ADD CONSTRAINT chk_stock_movement_location_shape CHECK (
    (movement_type = 'RECEIPT' AND to_location_id IS NOT NULL) OR
    (movement_type = 'TRANSFER' AND from_location_id IS NOT NULL AND to_location_id IS NOT NULL AND from_location_id <> to_location_id) OR
    (movement_type = 'ADJUSTMENT_INCREASE' AND to_location_id IS NOT NULL) OR
    (movement_type = 'ADJUSTMENT_DECREASE' AND from_location_id IS NOT NULL) OR
    movement_type IN ('RETURN_RECEIPT','PICK','SHIP','REVERSAL')
  );

CREATE INDEX idx_stock_movements_owner_time
  ON stock_movements (tenant_id, owner_client_id, occurred_at DESC);

CREATE OR REPLACE FUNCTION prevent_stock_movement_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'stock_movements is append-only; create a compensating movement instead';
END;
$$;

CREATE TRIGGER trg_stock_movements_append_only
  BEFORE UPDATE OR DELETE ON stock_movements
  FOR EACH ROW EXECUTE FUNCTION prevent_stock_movement_mutation();

COMMENT ON COLUMN stock_movements.request_hash IS
  'SHA-256 of the canonical request body used to reject idempotency-key reuse with different data.';

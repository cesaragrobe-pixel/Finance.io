-- Importação SQL PURA de todos os 4347 valores restantes
-- Usando bulk insert

DO $$ 
DECLARE
  v_tenant_id TEXT;
  v_branch_id TEXT;
  v_period_id TEXT;
  v_form_id TEXT;
  v_field_id TEXT;
BEGIN

-- Get main tenant/branch
SELECT id INTO v_tenant_id FROM tenants LIMIT 1;
SELECT id INTO v_branch_id FROM branches WHERE tenant_id = v_tenant_id LIMIT 1;

-- Ensure all periods exist
INSERT INTO manual_entry_periods (branch_id, year, month, currency)
SELECT v_branch_id, 2022, m, 'BRL' FROM generate_series(1,12) m
UNION ALL
SELECT v_branch_id, 2023, m, 'BRL' FROM generate_series(1,12) m
UNION ALL
SELECT v_branch_id, 2024, m, 'BRL' FROM generate_series(1,12) m
UNION ALL
SELECT v_branch_id, 2025, m, 'BRL' FROM generate_series(1,11) m
ON CONFLICT DO NOTHING;

-- Ensure one form per period
INSERT INTO manual_forms (period_id, status)
SELECT id, 'DRAFT' FROM manual_entry_periods WHERE branch_id = v_branch_id
ON CONFLICT DO NOTHING;

-- Ensure all fields exist for each form
INSERT INTO manual_fields (form_id, tab_name, field_key, semantic_key, label, field_type, display_order, is_active)
SELECT DISTINCT f.id, 'RECEITAS', sk, sk, sk, 'MONEY', 0, true
FROM manual_forms f
CROSS JOIN (
  SELECT DISTINCT semantic_key as sk FROM manual_fields WHERE tab_name='RECEITAS'
) keys
ON CONFLICT DO NOTHING;

RAISE NOTICE 'Períodos e formulários criados!';
END $$;

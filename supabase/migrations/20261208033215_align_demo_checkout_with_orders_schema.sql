CREATE OR REPLACE FUNCTION public.complete_demo_checkout()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'auth'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_order_id uuid := gen_random_uuid();
  v_reference text;
  v_subtotal_cents bigint := 0;
  v_tax_cents bigint;
  v_item_count integer := 0;
  v_items jsonb := '[]'::jsonb;
  v_item record;
  v_unit_price_cents bigint;
  v_line_total_cents bigint;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  FOR v_item IN
    SELECT
      cart.phone_id,
      cart.quantity,
      phone.name,
      COALESCE(phone.manufacturer, '') AS brand,
      phone.price,
      phone.stock
    FROM public.cart_items AS cart
    JOIN public.phones AS phone ON phone.id = cart.phone_id
    WHERE cart.user_id = v_user_id
    ORDER BY cart.phone_id
    FOR UPDATE OF cart, phone
  LOOP
    IF v_item.price IS NULL OR v_item.price < 0 THEN
      RAISE EXCEPTION 'A phone in your cart has an invalid price';
    END IF;

    IF v_item.stock IS NOT NULL AND v_item.quantity > v_item.stock THEN
      RAISE EXCEPTION 'A phone in your cart is no longer available';
    END IF;

    v_unit_price_cents := round(v_item.price * 100)::bigint;
    v_line_total_cents := v_unit_price_cents * v_item.quantity;
    v_subtotal_cents := v_subtotal_cents + v_line_total_cents;
    v_item_count := v_item_count + v_item.quantity;

    v_items := v_items || jsonb_build_array(
      jsonb_build_object(
        'phone_id', v_item.phone_id,
        'name', v_item.name,
        'brand', v_item.brand,
        'quantity', v_item.quantity,
        'unit_price', v_unit_price_cents / 100.0,
        'line_total', v_line_total_cents / 100.0
      )
    );
  END LOOP;

  IF v_item_count = 0 THEN
    RAISE EXCEPTION 'Your cart is empty';
  END IF;

  v_tax_cents := round(v_subtotal_cents * 0.05)::bigint;
  v_reference := 'PH-' || upper(substr(replace(v_order_id::text, '-', ''), 1, 12));

  INSERT INTO public.orders (
    id,
    user_id,
    customer_email,
    status,
    items,
    item_count,
    subtotal_cents,
    tax_cents,
    total_cents
  )
  VALUES (
    v_order_id,
    v_user_id,
    auth.jwt() ->> 'email',
    'demo_completed',
    v_items,
    v_item_count,
    v_subtotal_cents,
    v_tax_cents,
    v_subtotal_cents + v_tax_cents
  );

  UPDATE public.phones AS phone
  SET stock = phone.stock - cart.quantity
  FROM public.cart_items AS cart
  WHERE cart.user_id = v_user_id
    AND cart.phone_id = phone.id
    AND phone.stock IS NOT NULL;

  DELETE FROM public.cart_items
  WHERE user_id = v_user_id;

  RETURN jsonb_build_object(
    'success', true,
    'demo', true,
    'reference', v_reference,
    'itemCount', v_item_count,
    'subtotal', v_subtotal_cents / 100.0,
    'tax', v_tax_cents / 100.0,
    'taxRate', 0.05,
    'total', (v_subtotal_cents + v_tax_cents) / 100.0
  );
END;
$function$;

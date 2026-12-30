-- Kreasin: Atomic Order Creation & Stock Deduction RPC
-- Menghitung ulang harga, ongkir, diskon, dan mengurangi stok secara atomik di server.

create or replace function public.create_order_atomic(
  p_user_id uuid,
  p_shipping_name text,
  p_shipping_phone text,
  p_shipping_address text,
  p_shipping_city text,
  p_shipping_postal_code text,
  p_courier_code text,
  p_courier_service text,
  p_shipping_cost integer,
  p_voucher_code text,
  p_payment_outcome text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid := gen_random_uuid();
  v_order_number text;
  v_subtotal integer := 0;
  v_discount_amount integer := 0;
  v_total_amount integer := 0;
  v_voucher_id uuid := null;
  v_voucher_record record;
  v_item record;
  v_variant record;
  v_unit_price integer;
  v_item_subtotal integer;
  v_order_status text;
  v_payment_status text;
  v_is_paid boolean;
begin
  if p_payment_outcome not in ('success', 'failed') then
    raise exception 'Status pembayaran simulasi tidak valid.';
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Daftar item pesanan tidak boleh kosong.';
  end if;

  v_is_paid := (p_payment_outcome = 'success');
  v_order_status := case when v_is_paid then 'processing' else 'payment_failed' end;
  v_payment_status := case when v_is_paid then 'paid' else 'failed' end;
  v_order_number := 'KRS-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(v_order_id::text, '-', ''), 1, 6));

  -- 1. Kunci baris varian secara deterministik untuk mencegah race condition & stok minus
  for v_item in
    select
      (elem ->> 'variantId')::uuid as variant_id,
      nullif(elem ->> 'designId', '')::uuid as design_id,
      (elem ->> 'quantity')::integer as quantity,
      elem -> 'customDesignSnapshot' as custom_design_snapshot,
      elem ->> 'frontRenderUrl' as front_render_url,
      elem ->> 'backRenderUrl' as back_render_url
    from jsonb_array_elements(p_items) as elem
    order by (elem ->> 'variantId')::uuid
  loop
    if v_item.quantity is null or v_item.quantity <= 0 then
      raise exception 'Jumlah item harus lebih dari 0.';
    end if;

    select
      pv.id,
      pv.product_id,
      pv.color_name,
      pv.size,
      pv.price_adjustment,
      pv.stock,
      pv.is_active as variant_active,
      p.name as product_name,
      p.base_price,
      p.is_active as product_active
    into v_variant
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where pv.id = v_item.variant_id
    for update of pv;

    if not found or not v_variant.variant_active or not v_variant.product_active then
      raise exception 'Produk atau varian tidak tersedia.';
    end if;

    if v_variant.stock < v_item.quantity then
      raise exception 'Stok tidak mencukupi untuk % (% - %). Tersisa %.',
        v_variant.product_name, v_variant.color_name, v_variant.size, v_variant.stock;
    end if;

    v_unit_price := v_variant.base_price + v_variant.price_adjustment;
    v_item_subtotal := v_unit_price * v_item.quantity;
    v_subtotal := v_subtotal + v_item_subtotal;

    if v_is_paid then
      update public.product_variants
      set stock = stock - v_item.quantity
      where id = v_variant.id;
    end if;
  end loop;

  -- 2. Validasi dan hitung diskon voucher di server
  if p_voucher_code is not null and btrim(p_voucher_code) <> '' then
    select *
    into v_voucher_record
    from public.vouchers
    where code = upper(btrim(p_voucher_code))
    for update;

    if not found or not v_voucher_record.is_active then
      raise exception 'Voucher tidak valid atau sudah tidak aktif.';
    end if;

    if now() < v_voucher_record.valid_from or (v_voucher_record.valid_until is not null and now() > v_voucher_record.valid_until) then
      raise exception 'Voucher tidak berada dalam masa berlaku.';
    end if;

    if v_voucher_record.usage_limit is not null and v_voucher_record.used_count >= v_voucher_record.usage_limit then
      raise exception 'Kuota voucher sudah habis.';
    end if;

    if v_subtotal < v_voucher_record.min_order_amount then
      raise exception 'Minimal belanja untuk voucher ini belum terpenuhi.';
    end if;

    v_voucher_id := v_voucher_record.id;
    if v_voucher_record.discount_type = 'percentage' then
      v_discount_amount := floor((v_subtotal * v_voucher_record.discount_value) / 100.0)::integer;
      if v_voucher_record.max_discount_amount is not null then
        v_discount_amount := least(v_discount_amount, v_voucher_record.max_discount_amount);
      end if;
    else
      v_discount_amount := v_voucher_record.discount_value;
    end if;
    v_discount_amount := least(v_discount_amount, v_subtotal);

    if v_is_paid then
      update public.vouchers
      set used_count = used_count + 1
      where id = v_voucher_id;
    end if;
  end if;

  v_total_amount := greatest(0, v_subtotal - v_discount_amount) + greatest(0, p_shipping_cost);

  -- 3. Simpan header pesanan
  insert into public.orders (
    id,
    order_number,
    user_id,
    status,
    payment_status,
    shipping_name,
    shipping_phone,
    shipping_address,
    shipping_city,
    shipping_postal_code,
    courier_code,
    courier_service,
    shipping_cost,
    voucher_id,
    voucher_code,
    subtotal,
    discount_amount,
    total_amount
  )
  values (
    v_order_id,
    v_order_number,
    p_user_id,
    v_order_status,
    v_payment_status,
    p_shipping_name,
    p_shipping_phone,
    p_shipping_address,
    p_shipping_city,
    p_shipping_postal_code,
    p_courier_code,
    p_courier_service,
    p_shipping_cost,
    v_voucher_id,
    case when v_voucher_id is not null then upper(btrim(p_voucher_code)) else null end,
    v_subtotal,
    v_discount_amount,
    v_total_amount
  );

  -- 4. Simpan snapshot item pesanan
  for v_item in
    select
      (elem ->> 'variantId')::uuid as variant_id,
      nullif(elem ->> 'designId', '')::uuid as design_id,
      (elem ->> 'quantity')::integer as quantity,
      elem -> 'customDesignSnapshot' as custom_design_snapshot,
      elem ->> 'frontRenderUrl' as front_render_url,
      elem ->> 'backRenderUrl' as back_render_url
    from jsonb_array_elements(p_items) as elem
  loop
    select
      pv.id,
      pv.product_id,
      pv.color_name,
      pv.size,
      pv.price_adjustment,
      p.name as product_name,
      p.base_price
    into v_variant
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where pv.id = v_item.variant_id;

    v_unit_price := v_variant.base_price + v_variant.price_adjustment;
    v_item_subtotal := v_unit_price * v_item.quantity;

    insert into public.order_items (
      order_id,
      product_id,
      variant_id,
      design_id,
      product_name,
      variant_label,
      unit_price,
      quantity,
      subtotal,
      custom_design_snapshot,
      front_render_url,
      back_render_url
    )
    values (
      v_order_id,
      v_variant.product_id,
      v_variant.id,
      v_item.design_id,
      v_variant.product_name,
      v_variant.color_name || ' · ' || v_variant.size,
      v_unit_price,
      v_item.quantity,
      v_item_subtotal,
      v_item.custom_design_snapshot,
      v_item.front_render_url,
      v_item.back_render_url
    );
  end loop;

  -- 5. Bersihkan keranjang user jika pembayaran berhasil
  if v_is_paid then
    delete from public.cart_items where user_id = p_user_id;
  end if;

  return jsonb_build_object(
    'orderId', v_order_id,
    'orderNumber', v_order_number,
    'status', v_order_status,
    'paymentStatus', v_payment_status,
    'subtotal', v_subtotal,
    'discountAmount', v_discount_amount,
    'shippingCost', p_shipping_cost,
    'totalAmount', v_total_amount
  );
end;
$$;

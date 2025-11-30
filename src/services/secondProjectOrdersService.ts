import { supabaseSecond } from '@/lib/supabaseClients';

console.log('🔌 [Service Module] secondProjectOrdersService loaded');
console.log('🔌 [Service Module] supabaseSecond client:', {
  hasClient: !!supabaseSecond,
  clientType: typeof supabaseSecond,
  hasFrom: !!supabaseSecond?.from
});

export interface SecondProjectOrder {
  id: string;
  customer_name: string;
  customer_phone: string;
  customer_address?: string;
  customer_city?: string;
  created_at: string;
  items?: string; // JSON string containing items array
  order_code: string;
  status: string;
  order_status: string;
  total_amount: number;
  main_store_name: string;
  [key: string]: unknown;
}

export interface ParsedOrderItem {
  price: number;
  quantity: number;
  [key: string]: unknown;
}

/**
 * Fetch all orders from the second Supabase project
 * Returns the raw array of orders from the orders table
 */
export async function getSecondOrders(): Promise<{
  data: SecondProjectOrder[] | null;
  error: Error | null;
}> {
  try {
    console.log('🔌 [Service] Fetching orders from second project database...');

    const { data, error } = await supabaseSecond
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    console.log('🔌 [Service] Raw Supabase response:', {
      rawData: data,
      rawError: error,
      dataType: typeof data,
      dataIsArray: Array.isArray(data),
      dataLength: Array.isArray(data) ? data.length : 'N/A'
    });

    if (error) {
      console.error('❌ [Service] Database error fetching orders:', error);
      console.error('❌ [Service] Error details:', {
        code: error.code,
        message: error.message,
        details: error.details
      });
      throw new Error(`Failed to fetch orders: ${error.message}`);
    }

    if (!data) {
      console.warn('⚠️ [Service] No data returned from Supabase');
      return { data: [], error: null };
    }

    const ordersArray = Array.isArray(data) ? data : [data];

    console.log('✅ [Service] Orders fetched successfully from second project:', {
      count: ordersArray.length,
      orders: ordersArray,
      sampleOrder: ordersArray[0] || 'No orders'
    });

    return { data: (ordersArray as SecondProjectOrder[]), error: null };
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    console.error('❌ [Service] Error fetching orders from second project:', err);
    console.error('❌ [Service] Error stack:', err.stack);
    return { data: null, error: err };
  }
}

/**
 * Parse the items JSON field from an order
 * Items are stored as JSON strings in the database
 */
export function parseOrderItems(itemsStr: string | undefined): ParsedOrderItem[] {
  if (!itemsStr) {
    return [];
  }

  try {
    console.log('📦 [Service] Parsing items JSON:', itemsStr);
    const parsed = JSON.parse(itemsStr);
    const items = Array.isArray(parsed) ? parsed : [parsed];
    console.log('✅ [Service] Items parsed successfully:', items);
    return items;
  } catch (error) {
    console.error('❌ [Service] Error parsing items JSON:', error);
    return [];
  }
}

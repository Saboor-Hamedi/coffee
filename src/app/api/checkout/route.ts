import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
const midtransClient = require("midtrans-client");

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { order_id, gross_amount, first_name, email, phone } = body;

    if (!order_id || !gross_amount) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    // Fetch Server Key from Database
    const { data: apiData } = await supabaseAdmin
      .from("api_keys")
      .select("midtrans_server_key")
      .eq("id", 1)
      .single();

    const serverKey = apiData?.midtrans_server_key || process.env.MIDTRANS_SERVER_KEY || "SB-Mid-server-XXXXX";

    // Initialize Snap API
    let snap = new midtransClient.Snap({
      isProduction: false,
      serverKey: serverKey,
    });

    let parameter = {
      transaction_details: {
        order_id: order_id,
        gross_amount: Math.round(gross_amount),
      },
      customer_details: {
        first_name: first_name,
        email: email,
        phone: phone,
      },
    };

    const transaction = await snap.createTransaction(parameter);
    
    return NextResponse.json({
      token: transaction.token,
      redirect_url: transaction.redirect_url,
    });
  } catch (error: any) {
    console.error("Midtrans Error:", error.message);
    const errorMessage = error.message?.includes("401") || error.message?.includes("unauthorized") 
      ? "Invalid Midtrans Server Key. Please check your .env.local file." 
      : error.message || "Failed to create transaction";
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}

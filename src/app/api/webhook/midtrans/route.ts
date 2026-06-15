import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import crypto from "crypto";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Extract Midtrans payload
    const {
      order_id,
      transaction_status,
      fraud_status,
      signature_key,
      status_code,
      gross_amount,
    } = body;

    // Fetch Server Key from Database
    const { data: apiData } = await supabaseAdmin
      .from("api_keys")
      .select("midtrans_server_key")
      .eq("id", 1)
      .single();

    const serverKey = apiData?.midtrans_server_key || process.env.MIDTRANS_SERVER_KEY || "SB-Mid-server-XXXXX";
    const hashed = crypto
      .createHash("sha512")
      .update(order_id + status_code + gross_amount + serverKey)
      .digest("hex");

    if (hashed !== signature_key) {
      return NextResponse.json({ message: "Invalid Signature Key" }, { status: 403 });
    }

    let finalStatus = "Awaiting Payment";

    // Midtrans Transaction Status Flow
    if (transaction_status == "capture") {
      if (fraud_status == "challenge") {
        finalStatus = "Pending Verification";
      } else if (fraud_status == "accept") {
        finalStatus = "Paid";
      }
    } else if (transaction_status == "settlement") {
      finalStatus = "Paid";
    } else if (
      transaction_status == "cancel" ||
      transaction_status == "deny" ||
      transaction_status == "expire"
    ) {
      finalStatus = "Failed";
    } else if (transaction_status == "pending") {
      finalStatus = "Awaiting Payment";
    }

    // Update the database securely using supabaseAdmin
    const { error } = await supabaseAdmin
      .from("orders")
      .update({ payment_status: finalStatus })
      .eq("id", order_id);

    if (error) {
      console.error("Supabase Update Error:", error);
      return NextResponse.json({ message: "Failed to update database" }, { status: 500 });
    }

    return NextResponse.json({ status: "success" }, { status: 200 });
  } catch (error: any) {
    console.error("Webhook Error:", error.message);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

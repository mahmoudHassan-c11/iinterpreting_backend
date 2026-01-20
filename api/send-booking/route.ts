import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

console.log("EMAIL_USER:", process.env.EMAIL_USER ? "Set" : "Not Set");
console.log("EMAIL_PASS:", process.env.EMAIL_PASS ? "Set" : "Not Set");

export async function POST(request: Request) {
  try {
    const { name, contact, message, date } = await request.json();

    // التحقق من البيانات المطلوبة
    if (!name || !contact || !date) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // التحقق من الـ environment variables
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error("Missing email credentials in environment variables");
      return NextResponse.json(
        { success: false, error: "Server configuration error" },
        { status: 500 }
      );
    }

    // إعداد ناقل البريد الإلكتروني
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // التحقق من الاتصال
    await transporter.verify();

const mailOptions = {
  from: `"Booking Website" <${process.env.EMAIL_USER}>`,
  to: "hussein@iinterpreting.ie",
  subject: `New Booking Request - ${date}`,
  html: `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2 style="color: #166534;">New Booking Request</h2>
      <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 15px 0;">
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Contact:</strong> ${contact}</p>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Message:</strong> ${message || "No message provided"}</p>
      </div>
    </div>
  `,
  text: `New booking request from ${name} (${contact}) for date: ${date}. Message: ${message}`,
};
    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Email sending error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Unknown error occurred",
      },
      { status: 500 }
    );
  }
}

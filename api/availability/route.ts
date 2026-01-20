// import { Request, NextResponse } from "next/server";
// import fs from "fs/promises";
// import path from "path";
// import { a } from "framer-motion/client";
// export async function GET(request: Request) {
//   const filePath = path.join(process.cwd(), "data", "availability.json");

//   try {
//     const data = await fs.readFile(filePath, "utf-8");
//     const availability = JSON.parse(data);
//     return NextResponse.json(availability, { status: 200 });
//   } catch (error) {
//     return NextResponse.json(
//       { error: "Failed to read availability data." },
//       { status: 500 }
//     );
//   }
// }

// interface DayStatus {
//   date: string;
//   day: string;
//   availability: "full" | "partial";
// }
// export async function POST(request: Request) {
//   try {
//     const body = (await request.json()) as DayStatus;
//     const filePath = path.join(process.cwd(), "data", "availability.json");
//     const data = await fs.readFile(filePath, "utf-8");
//     const availability: DayStatus[] = JSON.parse(data);
//     availability.push(body);
//     await fs.writeFile(
//       filePath,
//       JSON.stringify(availability, null, 2),
//       "utf-8"
//     );
//     return NextResponse.json(
//       { message: "Availability added." },
//       { status: 201 }
//     );
//   } catch (error) {
//     return NextResponse.json(
//       { error: "Failed to add availability data." },
//       { status: 500 }
//     );
//   }
// }

// export async function DELETE(request: Request) {
//   try {
//     const filePath = path.join(process.cwd(), "data", "availability.json");
//     const data = await fs.readFile(filePath, "utf-8");
//     const availability: DayStatus[] = JSON.parse(data);
//     availability.length = 0; // حذف كل البيانات
//     await fs.writeFile(
//       filePath,
//       JSON.stringify(availability, null, 2),
//       "utf-8"
//     );
//     return NextResponse.json(
//       {
//         success: true,
//         message: "All availability data deleted.",
//         availability,
//       },
//       { status: 200 }
//     );
//   } catch (error) {
//     return NextResponse.json(
//       { error: "Failed to delete availability data." },
//       { status: 500 }
//     );
//   }
// }


import { NextResponse } from "next/server";
import { pool } from "@/app/lib/db";

interface DayStatus {
  date: string;
  day: string;
  availability: "full" | "partial";
}

// GET: جلب كل الأيام
export async function GET() {
  try {
    const [rows] = await pool.query(
      "SELECT date, day, availability FROM availability ORDER BY date ASC",
    );

    return NextResponse.json(rows, { status: 200 });
  } catch (error) {
    console.error("DB Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch availability data." },
      { status: 500 },
    );
  }
}

// POST: إضافة يوم جديد
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as DayStatus;

    if (!body.date || !body.day || !body.availability) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    await pool.query(
      "INSERT INTO availability (date, day, availability) VALUES (?, ?, ?)",
      [body.date, body.day, body.availability],
    );

    return NextResponse.json(
      { message: "Availability added." },
      { status: 201 },
    );
  } catch (error) {
    console.error("DB Error:", error);
    return NextResponse.json(
      { error: "Failed to add availability data." },
      { status: 500 },
    );
  }
}

// DELETE: حذف كل البيانات
export async function DELETE() {
  try {
    await pool.query("DELETE FROM availability");

    return NextResponse.json(
      {
        success: true,
        message: "All availability data deleted.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("DB Error:", error);
    return NextResponse.json(
      { error: "Failed to delete availability data." },
      { status: 500 },
    );
  }
}

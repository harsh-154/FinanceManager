"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { saveScanResultSchema } from "@/lib/validators";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/lib/utils";
import type { ScannedBillResult } from "@/types";

const NVIDIA_API_URL = "https://integrate.api.nvidia.com/v1/chat/completions";

export async function scanBillWithLLM(
  base64Image: string,
  mimeType: string
): Promise<ActionResult<ScannedBillResult>> {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: "Unauthorized" };

    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
      return { success: false, error: "NVIDIA API key not configured" };
    }

    const response = await fetch(NVIDIA_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({
        model: "meta/llama-3.2-11b-vision-instruct",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analyze this receipt/bill image. Extract ALL information and return ONLY valid JSON with no markdown formatting:
{
  "vendor": "store/business name",
  "date": "YYYY-MM-DD or empty string if not found",
  "items": [{"name": "item name", "quantity": 1, "unitPrice": 0.00, "totalPrice": 0.00}],
  "subtotal": 0.00,
  "tax": 0.00,
  "discount": 0.00,
  "total": 0.00,
  "currency": "INR"
}

Rules:
- All prices must be numbers, not strings
- If quantity is not clear, default to 1
- If currency symbol is ₹ or Rs, set currency to "INR"
- If you can't extract items, return an empty items array
- Always try to find the total amount
- Return ONLY the JSON object, no other text`,
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:${mimeType};base64,${base64Image}`,
                },
              },
            ],
          },
        ],
        max_tokens: 2000,
        temperature: 0,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("NVIDIA API error:", response.status, errorBody);
      return { success: false, error: `AI service error: ${response.status}` };
    }

    const result = await response.json();
    const content = result.choices?.[0]?.message?.content;

    if (!content) {
      return { success: false, error: "No response from AI" };
    }

    // Parse JSON from response (handle potential markdown wrapping)
    let jsonStr = content.trim();
    if (jsonStr.startsWith("```")) {
      jsonStr = jsonStr.replace(/```json?\n?/g, "").replace(/```$/g, "").trim();
    }

    const parsed: ScannedBillResult = JSON.parse(jsonStr);

    // Save scan record
    await prisma.scannedBill.create({
      data: {
        userId: session.user.id,
        rawText: content,
        parsedData: JSON.parse(JSON.stringify(parsed)),
        totalAmount: parsed.total,
        status: "processed",
      },
    });

    return { success: true, data: parsed };
  } catch (error) {
    console.error("Bill scan error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to scan bill",
    };
  }
}

export async function saveScanAsTransaction(data: {
  totalAmount: number;
  category: "expense" | "income";
  description?: string;
  source?: string;
  expenseCategory?: string;
  parsedData?: ScannedBillResult;
  rawText?: string;
}): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: "Unauthorized" };

    const validated = saveScanResultSchema.parse(data);

    if (validated.category === "expense") {
      await prisma.expense.create({
        data: {
          userId: session.user.id,
          category: validated.expenseCategory || "General",
          amount: validated.totalAmount,
          description: validated.description || "Scanned bill",
        },
      });
    } else {
      await prisma.income.create({
        data: {
          userId: session.user.id,
          source: validated.source || "Scanned receipt",
          amount: validated.totalAmount,
        },
      });
    }

    revalidatePath("/personal-finance");
    revalidatePath("/bill-scanner");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save transaction",
    };
  }
}

export async function getScanHistory() {
  const session = await auth();
  if (!session?.user?.id) return [];

  const scans = await prisma.scannedBill.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return scans.map((s: any) => ({
    ...s,
    totalAmount: s.totalAmount ? Number(s.totalAmount) : null,
  }));
}

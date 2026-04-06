"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { registerSchema, updateProfileSchema } from "@/lib/validators";
import bcrypt from "bcryptjs";
import type { ActionResult } from "@/lib/utils";

export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
}): Promise<ActionResult> {
  try {
    const validated = registerSchema.parse(data);

    const existing = await prisma.user.findUnique({
      where: { email: validated.email },
    });
    if (existing) {
      return { success: false, error: "An account with this email already exists." };
    }

    const hashedPassword = await bcrypt.hash(validated.password, 12);

    await prisma.user.create({
      data: {
        name: validated.name.trim(),
        email: validated.email.toLowerCase(),
        password: hashedPassword,
      },
    });

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Registration failed",
    };
  }
}

export async function getProfile() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      createdAt: true,
    },
  });

  return user;
}

export async function updateProfile(data: {
  name: string;
}): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: "Unauthorized" };

    const validated = updateProfileSchema.parse(data);

    await prisma.user.update({
      where: { id: session.user.id },
      data: { name: validated.name.trim() },
    });

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update profile",
    };
  }
}

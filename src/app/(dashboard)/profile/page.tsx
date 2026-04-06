import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getProfile } from "@/actions/user.actions";
import ProfileClient from "./ProfileClient";

export default async function ProfilePage() {
  const session = await auth();
  if (!session) redirect("/login");

  const profile = await getProfile();
  if (!profile) redirect("/login");

  return <ProfileClient profile={JSON.parse(JSON.stringify(profile))} />;
}

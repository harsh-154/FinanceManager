"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfile } from "@/actions/user.actions";
import { getInitials } from "@/lib/utils";
import { motion } from "framer-motion";

interface ProfileData {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  createdAt: string;
}

export default function ProfileClient({ profile }: { profile: ProfileData }) {
  const router = useRouter();
  const [name, setName] = useState(profile.name || "");
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError("Name cannot be empty"); return; }
    setLoading(true); setError(""); setMessage("");

    const result = await updateProfile({ name: name.trim() });
    if (result.success) {
      setMessage("Profile updated!");
      setEditing(false);
      router.refresh();
    } else {
      setError(result.error || "Failed to update");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-purple-50/50 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950/20 px-4 sm:px-6 py-8">
      <div className="max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 flex items-center gap-2">
            <span className="material-icons text-blue-500">person</span>
            Profile Settings
          </h1>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700/50 p-8 relative overflow-hidden"
        >
          {/* Decorative gradient */}
          <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 opacity-10" />

          {/* Avatar */}
          <div className="flex flex-col items-center relative z-10 mb-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-indigo-500/25 mb-4">
              {profile.image ? (
                <img src={profile.image} alt="" className="w-24 h-24 rounded-full object-cover" />
              ) : (
                getInitials(profile.name || profile.email)
              )}
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {profile.name || profile.email}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{profile.email}</p>
            <p className="text-xs text-gray-400 mt-1">Member since {new Date(profile.createdAt).toLocaleDateString()}</p>
          </div>

          <hr className="border-gray-200 dark:border-gray-700 mb-6" />

          {/* Edit Section */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Display Name</h3>
            {!editing ? (
              <div className="flex items-center justify-between">
                <span className="text-gray-900 dark:text-white font-medium">{profile.name || <span className="italic text-gray-400">Not set</span>}</span>
                <button onClick={() => setEditing(true)} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition-colors">
                  Edit
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  required
                />
                {message && <p className="text-sm text-emerald-600">{message}</p>}
                {error && <p className="text-sm text-red-500">{error}</p>}
                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => { setEditing(false); setName(profile.name || ""); setError(""); setMessage(""); }}
                    className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                    Cancel
                  </button>
                  <button type="submit" disabled={loading}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-medium rounded-xl transition-colors">
                    {loading ? "Saving..." : "Save"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

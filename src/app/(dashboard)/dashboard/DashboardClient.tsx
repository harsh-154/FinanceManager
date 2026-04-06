"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createGroup, deleteGroup } from "@/actions/splitwise.actions";
import { motion } from "framer-motion";

interface GroupData {
  id: string;
  name: string;
  createdById: string;
  createdAt: string;
  members: {
    id: string;
    userId: string;
    user: { id: string; name: string | null; email: string; image: string | null };
  }[];
  _count: { expenses: number };
}

export default function DashboardClient({ groups }: { groups: GroupData[] }) {
  const router = useRouter();
  const [groupName, setGroupName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    setLoading(true);
    setError("");

    const result = await createGroup({ name: groupName });
    if (result.success) {
      setGroupName("");
      router.refresh();
    } else {
      setError(result.error || "Failed to create group");
    }
    setLoading(false);
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (!confirm("Delete this group and all its expenses?")) return;
    const result = await deleteGroup(groupId);
    if (result.success) {
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950/30 px-4 sm:px-6 py-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <span className="material-icons text-white text-xl">groups</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Groups</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Split expenses with friends & family
            </p>
          </div>
        </motion.div>

        {/* Create Group */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700/50 p-6"
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="material-icons text-green-500">add_circle</span>
            Create a New Group
          </h2>
          <form onSubmit={handleCreateGroup} className="flex gap-3">
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Enter group name..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
            <button
              type="submit"
              disabled={loading || !groupName.trim()}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium rounded-xl shadow-md shadow-indigo-500/25 transition-all"
            >
              {loading ? "Creating..." : "Create"}
            </button>
          </form>
          {error && (
            <p className="mt-2 text-sm text-red-500">{error}</p>
          )}
        </motion.div>

        {/* Groups List */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="material-icons text-purple-500">list_alt</span>
            Your Groups
          </h2>

          {groups.length === 0 ? (
            <div className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700/50 p-12 text-center">
              <span className="material-icons text-gray-300 dark:text-gray-600 text-5xl mb-3">group_off</span>
              <p className="text-gray-500 dark:text-gray-400">No groups yet. Create one to get started!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {groups.map((group, i) => (
                <motion.div
                  key={group.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * i }}
                  className="group bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700/50 p-5 hover:shadow-lg hover:border-indigo-200 dark:hover:border-indigo-700/50 transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-3">
                    <Link href={`/group/${group.id}`} className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {group.name}
                      </h3>
                    </Link>
                    <button
                      onClick={() => handleDeleteGroup(group.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <span className="material-icons text-lg">delete</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-3">
                    <span className="flex items-center gap-1">
                      <span className="material-icons text-sm">person</span>
                      {group.members.length} members
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="material-icons text-sm">receipt</span>
                      {group._count.expenses} expenses
                    </span>
                  </div>

                  {/* Member avatars */}
                  <div className="flex -space-x-2">
                    {group.members.slice(0, 5).map((member) => (
                      <div
                        key={member.id}
                        className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold border-2 border-white dark:border-gray-800"
                        title={member.user.name || member.user.email}
                      >
                        {(member.user.name || member.user.email)[0]?.toUpperCase()}
                      </div>
                    ))}
                    {group.members.length > 5 && (
                      <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-xs font-bold text-gray-600 dark:text-gray-300 border-2 border-white dark:border-gray-800">
                        +{group.members.length - 5}
                      </div>
                    )}
                  </div>

                  <Link
                    href={`/group/${group.id}`}
                    className="mt-4 inline-flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 font-medium hover:underline"
                  >
                    View details
                    <span className="material-icons text-sm">arrow_forward</span>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

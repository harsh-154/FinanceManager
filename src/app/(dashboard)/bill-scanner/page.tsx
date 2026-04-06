"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { scanBillWithLLM, saveScanAsTransaction } from "@/actions/bill-scanner.actions";
import { formatCurrency } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import type { ScannedBillResult } from "@/types";

export default function BillScannerPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScannedBillResult | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [category, setCategory] = useState<"expense" | "income">("expense");
  const [expenseCategory, setExpenseCategory] = useState("General");
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be under 10MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result as string);
      setResult(null);
      setError("");
      setSaved(false);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleScan = async () => {
    if (!preview) return;
    setScanning(true);
    setError("");
    setResult(null);

    try {
      const base64 = preview.split(",")[1];
      const mimeMatch = preview.match(/data:(.+);base64/);
      const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";

      const res = await scanBillWithLLM(base64, mimeType);
      if (res.success && res.data) {
        setResult(res.data);
      } else {
        setError(res.error || "Failed to scan bill");
      }
    } catch (err) {
      setError("An error occurred during scanning");
    } finally {
      setScanning(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    setSaving(true);

    const res = await saveScanAsTransaction({
      totalAmount: result.total,
      category,
      description: result.vendor ? `${result.vendor} receipt` : "Scanned bill",
      source: result.vendor || "Scanned receipt",
      expenseCategory: category === "expense" ? expenseCategory : undefined,
      parsedData: result,
    });

    if (res.success) {
      setSaved(true);
      router.refresh();
    } else {
      setError(res.error || "Failed to save");
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50/50 via-white to-pink-50/50 dark:from-gray-950 dark:via-gray-900 dark:to-purple-950/20 px-4 sm:px-6 py-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/25">
            <span className="material-icons text-white text-xl">document_scanner</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Bill Scanner</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Upload a receipt photo and AI will extract the details</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upload Section */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700/50 p-6"
          >
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <span className="material-icons text-purple-500">upload_file</span> Upload Receipt
            </h2>

            {/* Drop zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
                dragOver
                  ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                  : "border-gray-300 dark:border-gray-600 hover:border-purple-400 hover:bg-purple-50/50 dark:hover:bg-purple-900/10"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
              <span className="material-icons text-4xl text-gray-300 dark:text-gray-600 mb-2">cloud_upload</span>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Drag & drop a receipt image, or click to browse
              </p>
              <p className="text-xs text-gray-400 mt-1">Supports JPG, PNG, WEBP (max 10MB)</p>
            </div>

            {/* Preview */}
            {preview && (
              <div className="mt-4">
                <img
                  src={preview}
                  alt="Receipt preview"
                  className="w-full max-h-64 object-contain rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600"
                />
                <button
                  onClick={handleScan}
                  disabled={scanning}
                  className="mt-4 w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 text-white font-semibold rounded-xl shadow-lg shadow-purple-500/25 transition-all"
                >
                  {scanning ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Analyzing with AI...
                    </>
                  ) : (
                    <>
                      <span className="material-icons text-lg">auto_awesome</span>
                      Scan with AI
                    </>
                  )}
                </button>
              </div>
            )}

            {error && (
              <div className="mt-4 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm px-4 py-3 rounded-xl border border-red-100 dark:border-red-800">
                {error}
              </div>
            )}
          </motion.div>

          {/* Results Section */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800/60 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700/50 p-6"
          >
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <span className="material-icons text-pink-500">receipt</span> Results
            </h2>

            <AnimatePresence mode="wait">
              {scanning && (
                <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center py-16"
                >
                  <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">AI is reading your receipt...</p>
                </motion.div>
              )}

              {!scanning && !result && (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-16 text-center"
                >
                  <span className="material-icons text-5xl text-gray-200 dark:text-gray-600 mb-3">description</span>
                  <p className="text-gray-400">Upload and scan a receipt to see results here</p>
                </motion.div>
              )}

              {!scanning && result && (
                <motion.div key="result" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  {/* Vendor & Date */}
                  <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-xl">
                    <p className="text-sm"><strong>Vendor:</strong> {result.vendor || "Unknown"}</p>
                    <p className="text-sm"><strong>Date:</strong> {result.date || "Not found"}</p>
                    <p className="text-sm"><strong>Currency:</strong> {result.currency || "INR"}</p>
                  </div>

                  {/* Items Table */}
                  {result.items.length > 0 && (
                    <div className="mb-4 overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-200 dark:border-gray-700">
                            <th className="text-left py-2 text-gray-500 dark:text-gray-400 font-medium">Item</th>
                            <th className="text-right py-2 text-gray-500 dark:text-gray-400 font-medium">Qty</th>
                            <th className="text-right py-2 text-gray-500 dark:text-gray-400 font-medium">Price</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.items.map((item, i) => (
                            <tr key={i} className="border-b border-gray-100 dark:border-gray-700/50">
                              <td className="py-2 text-gray-900 dark:text-white">{item.name}</td>
                              <td className="py-2 text-right text-gray-600 dark:text-gray-300">{item.quantity}</td>
                              <td className="py-2 text-right text-gray-900 dark:text-white font-medium">{formatCurrency(item.totalPrice)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Totals */}
                  <div className="space-y-1 mb-4 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-xl">
                    {result.subtotal > 0 && <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatCurrency(result.subtotal)}</span></div>}
                    {result.tax > 0 && <div className="flex justify-between text-sm"><span>Tax</span><span>{formatCurrency(result.tax)}</span></div>}
                    {result.discount > 0 && <div className="flex justify-between text-sm text-green-600"><span>Discount</span><span>-{formatCurrency(result.discount)}</span></div>}
                    <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-200 dark:border-gray-600">
                      <span>Total</span>
                      <span className="text-indigo-600 dark:text-indigo-400">{formatCurrency(result.total)}</span>
                    </div>
                  </div>

                  {/* Categorize & Save */}
                  {!saved ? (
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <button onClick={() => setCategory("expense")}
                          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors ${category === "expense" ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 ring-2 ring-red-500" : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"}`}>
                          Expense
                        </button>
                        <button onClick={() => setCategory("income")}
                          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors ${category === "income" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 ring-2 ring-emerald-500" : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"}`}>
                          Income
                        </button>
                      </div>
                      {category === "expense" && (
                        <select value={expenseCategory} onChange={e => setExpenseCategory(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                          {["General", "Food", "Transport", "Entertainment", "Utilities", "Shopping", "Health"].map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      )}
                      <button onClick={handleSave} disabled={saving}
                        className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 text-white font-semibold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2">
                        {saving ? "Saving..." : <><span className="material-icons text-lg">save</span>Save as {category}</>}
                      </button>
                    </div>
                  ) : (
                    <div className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 p-4 rounded-xl text-center font-medium flex items-center justify-center gap-2">
                      <span className="material-icons">check_circle</span>
                      Saved to your {category}s!
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Star, CheckCircle, XCircle, MessageSquare, ChevronDown } from "lucide-react";
import { format } from "date-fns";

type Review = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  admin_reply: string | null;
  is_approved: boolean | null;
  is_featured: boolean | null;
  created_at: string | null;
  user_id: string | null;
  product_id: string | null;
  users: { name: string | null; phone: string | null } | null;
  products: { name: string } | null;
};

type Filter = "all" | "pending" | "approved" | "rejected";

export default function ReviewsPage() {
  const supabase = createClient();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchReviews = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("reviews")
      .select(`
        id, rating, title, body, admin_reply, is_approved, is_featured, created_at, user_id, product_id,
        users (name, phone),
        products (name)
      `)
      .order("created_at", { ascending: false });
    setReviews((data as unknown as Review[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredReviews = reviews.filter((r) => {
    if (filter === "pending") return !r.is_approved && r.is_approved !== false;
    if (filter === "approved") return r.is_approved === true;
    if (filter === "rejected") return r.is_approved === false;
    return true;
  });

  const handleApprove = async (id: string) => {
    await supabase.from("reviews").update({ is_approved: true }).eq("id", id);
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, is_approved: true } : r)));
  };

  const handleReject = async (id: string) => {
    await supabase.from("reviews").update({ is_approved: false }).eq("id", id);
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, is_approved: false } : r)));
  };

  const handleToggleFeatured = async (id: string, current: boolean | null) => {
    await supabase.from("reviews").update({ is_featured: !current }).eq("id", id);
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, is_featured: !current } : r)));
  };

  const handleSaveReply = async (id: string) => {
    setSaving(true);
    await supabase.from("reviews").update({ admin_reply: replyText }).eq("id", id);
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, admin_reply: replyText } : r))
    );
    setReplyingTo(null);
    setReplyText("");
    setSaving(false);
  };

  const counts = {
    all: reviews.length,
    pending: reviews.filter((r) => r.is_approved === null).length,
    approved: reviews.filter((r) => r.is_approved === true).length,
    rejected: reviews.filter((r) => r.is_approved === false).length,
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reviews</h1>
        <p className="text-sm text-gray-500">Manage, approve, and reply to customer reviews</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {(["all", "pending", "approved", "rejected"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-sm font-medium capitalize transition-all ${
              filter === f
                ? "bg-green-600 text-white shadow-md"
                : "bg-white border border-gray-200 text-gray-600 hover:border-green-300 hover:text-green-600"
            }`}
          >
            {f} ({counts[f]})
          </button>
        ))}
      </div>

      {/* Reviews List */}
      {loading ? (
        <div className="text-center py-20 text-gray-400">Loading reviews…</div>
      ) : filteredReviews.length === 0 ? (
        <div className="text-center py-20 text-gray-400 bg-white rounded-2xl border border-gray-100">
          No reviews in this category.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((review) => (
            <div key={review.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={16}
                          className={s <= review.rating ? "text-amber-400 fill-amber-400" : "text-gray-200 fill-gray-200"}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-gray-900">{review.title || "Untitled Review"}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{review.body}</p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
                    <span>By: <strong className="text-gray-600">{review.users?.name || "Unknown"}</strong> ({review.users?.phone})</span>
                    <span>Product: <strong className="text-gray-600">{review.products?.name}</strong></span>
                    <span>{review.created_at ? format(new Date(review.created_at), "MMM d, yyyy") : ""}</span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  {review.is_approved === true && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <CheckCircle size={12} /> Approved
                    </span>
                  )}
                  {review.is_approved === false && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      <XCircle size={12} /> Rejected
                    </span>
                  )}
                  {review.is_approved === null && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      Pending
                    </span>
                  )}
                </div>
              </div>

              {/* Admin reply */}
              {review.admin_reply && replyingTo !== review.id && (
                <div className="mt-3 bg-blue-50 border border-blue-100 rounded-xl p-3 text-sm text-blue-700">
                  <strong className="block text-xs font-semibold text-blue-500 mb-1">Admin Reply</strong>
                  {review.admin_reply}
                </div>
              )}

              {/* Reply editor */}
              {replyingTo === review.id && (
                <div className="mt-3">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm text-gray-800 focus:outline-none focus:border-green-500 resize-none"
                    rows={3}
                    placeholder="Write your reply…"
                  />
                  <div className="flex gap-2 mt-2 justify-end">
                    <button
                      onClick={() => setReplyingTo(null)}
                      className="px-4 py-2 rounded-lg text-sm text-gray-600 border border-gray-200 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleSaveReply(review.id)}
                      disabled={saving}
                      className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
                    >
                      {saving ? "Saving…" : "Save Reply"}
                    </button>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
                {review.is_approved !== true && (
                  <button
                    onClick={() => handleApprove(review.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-white bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle size={14} /> Approve
                  </button>
                )}
                {review.is_approved !== false && (
                  <button
                    onClick={() => handleReject(review.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-white bg-red-500 hover:bg-red-600"
                  >
                    <XCircle size={14} /> Reject
                  </button>
                )}
                <button
                  onClick={() => {
                    setReplyingTo(review.id);
                    setReplyText(review.admin_reply || "");
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-blue-600 border border-blue-200 hover:bg-blue-50"
                >
                  <MessageSquare size={14} /> {review.admin_reply ? "Edit Reply" : "Reply"}
                </button>
                <button
                  onClick={() => handleToggleFeatured(review.id, review.is_featured)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                    review.is_featured
                      ? "bg-amber-100 text-amber-700 border-amber-200"
                      : "text-gray-600 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <Star size={14} /> {review.is_featured ? "Featured" : "Feature"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

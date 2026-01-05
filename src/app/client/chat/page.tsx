"use client";
import { useState, useEffect } from "react";
import { getUserProfile, type UserProfile } from "@/lib/utils/auth";

export default function JournalPage() {
  const [entry, setEntry] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    tone: Record<string, number>;
    tags: string[];
    reflection: string;
    journalingPrompt?: string;
  } | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Get authenticated user on component mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Get user profile if user exists
        const profile = await getUserProfile();
        console.log("profile", profile);
        setUserProfile(profile);
      } catch (error) {
        console.error("Error getting authenticated user:", error);
      } finally {
        setAuthLoading(false);
      }
    };

    checkAuth();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      // First, analyze the journal entry
      const analyzeRes = await fetch("/api/analyze-journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ journalText: entry }),
      });

      const analysisData = await analyzeRes.json();
      if (analyzeRes.ok) {
        setResult(analysisData);

        // Then, store the analysis in Supabase
        try {
          const storeRes = await fetch("/api/store-analyze-journal", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              journalText: entry,
              analysis: analysisData,
              userId: userProfile?.user_id || null, // Use authenticated user ID
            }),
          });

          const storeData = await storeRes.json();
          if (!storeRes.ok) {
            console.error("Failed to store analysis:", storeData.error);
          } else {
            console.log("Analysis stored successfully:", storeData.data);
          }
        } catch (storeErr) {
          console.error("Error storing analysis:", storeErr);
        }
      } else {
        alert(analysisData.error || "Something went wrong.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to analyze journal entry.");
    } finally {
      setLoading(false);
    }
  };

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-10 px-4 max-w-2xl mx-auto">
        <div className="text-center">
          <div className="text-xl">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-4 text-center">Daily Journal</h1>

      {userProfile && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700">
            Welcome back, {userProfile?.full_name}! Your journal entries will be
            saved to your account.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          rows={6}
          className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Write your thoughts here..."
          value={entry}
          onChange={(e) => setEntry(e.target.value)}
        />

        <button
          type="submit"
          disabled={loading || entry.length < 10}
          className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:opacity-50">
          {loading ? "Analyzing..." : "Submit Entry"}
        </button>
      </form>

      {result && (
        <div className="mt-8 bg-white p-6 rounded-md shadow-md space-y-4">
          <div>
            <h2 className="font-semibold">🎯 Tone Scores:</h2>
            <ul className="ml-4 list-disc">
              {Object.entries(result.tone).map(([mood, score]) => (
                <li key={mood}>
                  {mood}: {((score as number) * 100).toFixed(1)}%
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-semibold">🏷️ Mood Tags:</h2>
            <div className="flex flex-wrap gap-2">
              {result.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-1 text-sm bg-gray-200 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-semibold">🧠 AI Reflection:</h2>
            <p className="text-gray-700 whitespace-pre-line">
              {result.reflection}
            </p>
          </div>
          <div>
            <h2 className="font-semibold">🧠 AI Journaling Prompt:</h2>
            <p className="text-gray-700 whitespace-pre-line">
              {result.journalingPrompt || "No prompt generated."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

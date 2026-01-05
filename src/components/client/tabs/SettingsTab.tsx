"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { useToast } from "@/components/ui";
import { useAuth } from "@/contexts/AuthContext";

const SettingsTab: React.FC = () => {
  const { showToast } = useToast();
  const { user, intakeForm } = useAuth();
  const [therapistConnected, setTherapistConnected] = useState<boolean>(false);
  const [therapistEmail, setTherapistEmail] = useState("Dr. Sarah Chen");
  const [dailyReminderTime, setDailyReminderTime] = useState("07:00 AM");
  const [streakAlerts, setStreakAlerts] = useState(true);
  const [loading, setLoading] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    const fetchSettings = async () => {
      console.log("intakeForm?.therapist_email", intakeForm?.therapist_email);
      try {
        setTherapistEmail(
          typeof intakeForm?.therapist_email === "string" &&
            intakeForm?.therapist_email.length > 0
            ? intakeForm.therapist_email
            : "...."
        );

        // Check therapist connection from DB
        const { data: connection } = await supabase
          .from("therapist_client_connection")
          .select("*")
          .eq("client_id", intakeForm?.user_id)
          .single();

        setTherapistConnected(!!connection);

        setDailyReminderTime("07:00 AM");
        setStreakAlerts(true);
      } catch (error) {
        console.error("Error fetching settings:", error);
      }
    };
    fetchSettings();
  }, [supabase, user, intakeForm]);

  const handleManageConnection = async () => {
    // Check if therapist email exist in user_profiles table and role therapist in DB
    console.log("Therapist Email", therapistEmail);
    const { data, error } = await supabase
      .from("user_profiles")
      .select("*")
      .eq("email", therapistEmail)
      .eq("role", "therapist")
      .single();

    if (error) {
      showToast({
        type: "error",
        title: "Therapist Not Found",
        message:
          "The therapist email is not registered. Please check with your therapist.",
      });
      console.error("Error fetching therapist profile:", error);
      return;
    }

    const { error: saveError } = await supabase
      .from("therapist_client_connection")
      .insert({
        client_id: user?.id,
        therapist_id: data?.user_id,
      });

    if (saveError) {
      showToast({
        type: "error",
        title: "Connection Error",
        message: "Failed to connect to therapist. Please try again.",
      });
      console.error("Error saving therapist connection:", saveError);
      return;
    }

    showToast({
      type: "success",
      title: "Therapist Found",
      message: `You are connected to ${therapistEmail}.`,
    });
    setTherapistConnected(true);
    // You can now use 'data' for the therapist profile
    console.log("Therapist profile:", data);
  };

  const handleUpdatePreferences = async () => {
    setLoading(true);
    try {
      // Save notification preferences
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      // In real app, save to settings table
      console.log("Preferences updated:", {
        dailyReminderTime,
        streakAlerts,
      });

      // Show success message
      alert("Preferences updated successfully!");
    } catch (error) {
      console.error("Error updating preferences:", error);
      alert("Failed to update preferences");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-[19px]">
      {/* Therapist Connection Panel */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-[18px] font-[600] text-[#273445] mb-6">
          Therapist Connection
        </h2>

        <div className="space-y-4">
          {/* Connection Status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-blue-600">
                  {therapistEmail
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </span>
              </div>
              <div>
                <p className="font-[400] text-[#273445] text-[14px]">
                  Connect to {therapistEmail}
                </p>
              </div>
            </div>
            <span className="px-2 py-1 bg-[#40CF87] text-[#FFFFFF] text-xs font-medium rounded-full">
              Active
            </span>
          </div>

          {/* Description */}
          <p className="text-[#6B7280] text-[14px] font-medium leading-relaxed">
            Your reflections are automatically shared to help track progress
            between sessions.
          </p>

          {/* Action Button */}
          <div className="flex justify-center">
            <button
              onClick={handleManageConnection}
              disabled={
                therapistConnected ||
                !therapistEmail ||
                therapistEmail === "...."
              }
              className={`w-[50%] min-h-[35px] px-4 py-2 text-sm font-[600] text-[#FFFFFF] bg-[#7591B0] border border-[#E7E9EF] rounded-lg cursor-pointer transition-colors text-[14px] ${
                therapistConnected ? "opacity-50 cursor-not-allowed" : ""
              }`}>
              Manage Connection
            </button>
          </div>
        </div>
      </div>

      {/* Notification Preferences Panel */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">
          Notification Preferences
        </h2>

        <div className="space-y-6">
          {/* Daily Reminders */}
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-[#6B7280]">Daily reminders</p>
              {/* <p className="text-sm text-gray-500">
                Get reminded to reflect each day
              </p> */}
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-[#7591B0] border border-[#E6E2E2] rounded-full p-1">
                {dailyReminderTime}
              </span>
              {/* <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                Edit
              </button> */}
            </div>
          </div>

          {/* Streak Alerts */}
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-[#273445]">Streak alerts</p>
              {/* <p className="text-sm text-gray-500">
                Get notified about your reflection streaks
              </p> */}
            </div>
            <button
              onClick={() => setStreakAlerts(!streakAlerts)}
              className={`cursor-pointer relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                streakAlerts
                  ? "bg-[#7591B0] text-[#FFFFFF]"
                  : "bg-gray-100 text-gray-600"
              } `}>
              <span
                className={`cursor-pointer inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  streakAlerts ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* Action Button */}
          <div className="flex justify-center">
            <button
              onClick={handleUpdatePreferences}
              disabled={loading}
              className="w-[50%] min-h-[35px] px-4 py-2 text-sm font-[600] text-[#FFFFFF] bg-[#7591B0] border border-[#E7E9EF] rounded-lg cursor-pointer transition-colors text-[14px]">
              {loading ? "Updating..." : "Update Preferences"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsTab;

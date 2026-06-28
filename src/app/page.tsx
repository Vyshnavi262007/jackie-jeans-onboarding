"use client";

import React, { useState, useEffect } from "react";
import { LandingScreen } from "../components/LandingScreen";
import { ManualQuiz } from "../components/ManualQuiz";
import { VoiceStylist } from "../components/VoiceStylist";
import { CompletionScreen } from "../components/CompletionScreen";
import { FitProfile, OnboardingFlow } from "../types";

export default function Home() {
  const [flow, setFlow] = useState<OnboardingFlow>("landing");
  const [profile, setProfile] = useState<Partial<FitProfile>>({});
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Load from local storage on mount to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
    const savedProfile = localStorage.getItem("jackie_jeans_fit_profile");
    if (savedProfile) {
      try {
        setProfile(JSON.parse(savedProfile));
      } catch (e) {
        console.error("Failed to parse saved profile", e);
      }
    }

    // Match device theme preference
    const darkModeMediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    setIsDarkMode(darkModeMediaQuery.matches);

    const handleThemeChange = (e: MediaQueryListEvent) => {
      setIsDarkMode(e.matches);
    };
    darkModeMediaQuery.addEventListener("change", handleThemeChange);
    return () => darkModeMediaQuery.removeEventListener("change", handleThemeChange);
  }, []);

  // Update theme class on HTML element
  useEffect(() => {
    if (!mounted) return;
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDarkMode, mounted]);

  const handleStartFlow = (selectedFlow: OnboardingFlow) => {
    setFlow(selectedFlow);
  };

  const handleCompleteFlow = (completedProfile: FitProfile) => {
    setProfile(completedProfile);
    localStorage.setItem("jackie_jeans_fit_profile", JSON.stringify(completedProfile));
    setFlow("completion");
  };

  const handleUpdateProfile = (updatedProfile: FitProfile) => {
    setProfile(updatedProfile);
    localStorage.setItem("jackie_jeans_fit_profile", JSON.stringify(updatedProfile));
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="flex flex-col items-center space-y-4">
          <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-denim-700 to-denim-500 text-white font-extrabold text-xl shadow-lg">
            J
          </div>
          <div className="text-sm font-semibold text-denim-600 dark:text-denim-400 animate-pulse">
            Loading Jackie Jeans...
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen flex flex-col justify-between relative transition-colors duration-300">
      {/* Background Decorative Circles */}
      <div className="absolute top-0 left-1/4 w-72 h-72 bg-denim-200/20 dark:bg-denim-950/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-denim-300/10 dark:bg-denim-900/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Floating Theme Toggle Switch */}
      <div className="absolute top-4 right-4 z-50">
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-full glass-card border border-white/20 dark:border-white/10 text-denim-700 dark:text-denim-300 hover:scale-105 transition-transform"
          aria-label="Toggle theme"
        >
          {isDarkMode ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 7a5 5 0 100 10 5 5 0 000-10z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>
      </div>

      {/* Body Content */}
      <div className="flex-grow flex items-center justify-center w-full z-10">
        {flow === "landing" && (
          <LandingScreen onStartFlow={handleStartFlow} />
        )}
        {flow === "manual" && (
          <ManualQuiz
            initialProfile={profile}
            onComplete={handleCompleteFlow}
            onBackToLanding={() => setFlow("landing")}
          />
        )}
        {flow === "voice" && (
          <VoiceStylist
            onComplete={handleCompleteFlow}
            onBackToLanding={() => setFlow("landing")}
          />
        )}
        {flow === "completion" && (
          <CompletionScreen
            profile={profile as FitProfile}
            onUpdateProfile={handleUpdateProfile}
          />
        )}
      </div>

      {/* Premium Footer */}
      <footer className="w-full py-4 border-t border-denim-100/50 dark:border-white/5 text-center text-[10px] font-medium text-denim-400 dark:text-slate-500 z-10">
        &copy; {new Date().getFullYear()} Jackie Jeans Inc. All Rights Reserved. | <span className="hover:underline cursor-pointer">Privacy</span> &middot; <span className="hover:underline cursor-pointer">Terms of Service</span>
      </footer>
    </main>
  );
}

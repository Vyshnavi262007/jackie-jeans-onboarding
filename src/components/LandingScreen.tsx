import React from "react";
import { OnboardingFlow } from "../types";

interface LandingScreenProps {
  onStartFlow: (flow: OnboardingFlow) => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({ onStartFlow }) => {
  return (
    <div className="flex flex-col items-center justify-between min-h-[90vh] px-4 py-8 md:py-16 max-w-md mx-auto animate-fade-in">
      {/* Brand Header */}
      <div className="flex flex-col items-center text-center mt-8 space-y-3 animate-slide-up">
        {/* Custom Premium Logo Badge */}
        <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-denim-700 to-denim-500 text-white font-extrabold text-2xl shadow-lg shadow-denim-600/20 mb-2">
          J
          <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-denim-300 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-denim-400"></span>
          </span>
        </div>
        
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-denim-950 dark:text-white font-display">
          Jackie Jeans
        </h1>
        <p className="text-lg font-medium text-denim-600 dark:text-denim-300 font-sans tracking-wide">
          Find jeans that actually fit.
        </p>
      </div>

      {/* Hero Visual or Design Accent */}
      <div className="w-full my-8 flex justify-center animate-slide-up" style={{ animationDelay: "0.15s" }}>
        <div className="relative w-64 h-64 rounded-full bg-gradient-to-br from-denim-100 to-denim-50 dark:from-denim-950/40 dark:to-denim-900/10 flex items-center justify-center p-6 glass-card shadow-inner border border-white/20">
          <svg
            className="w-40 h-40 text-denim-600 dark:text-denim-400 opacity-80"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
            />
          </svg>
          {/* Decorative denim texture effect */}
          <div className="absolute inset-0 rounded-full border border-dashed border-denim-300/30 dark:border-denim-700/50 m-3 pointer-events-none"></div>
        </div>
      </div>

      {/* Description & Action Cards */}
      <div className="w-full space-y-6 animate-slide-up" style={{ animationDelay: "0.3s" }}>
        <p className="text-center text-sm md:text-base text-denim-800 dark:text-denim-200 px-2 font-light leading-relaxed">
          Answer a few quick questions and we&apos;ll help you find your perfect-fitting jeans.
        </p>

        <div className="space-y-4">
          {/* Manual Fit Quiz Option */}
          <button
            onClick={() => onStartFlow("manual")}
            className="w-full flex items-center justify-between p-5 rounded-2xl glass-card border border-denim-200/20 dark:border-white/10 hover:border-denim-400 dark:hover:border-denim-500 transition-all duration-300 group hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-denim-400 text-left"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-denim-100 dark:bg-denim-900/60 rounded-xl text-denim-700 dark:text-denim-300 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-denim-950 dark:text-white text-base">Start Manual Fit Quiz</h3>
                <p className="text-xs text-denim-600 dark:text-denim-400 font-light mt-0.5">Quick self-service sizing questionnaire</p>
              </div>
            </div>
            <div className="text-denim-400 group-hover:text-denim-700 dark:group-hover:text-denim-300 transition-colors">
              <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>

          {/* AI Stylist Option */}
          <button
            onClick={() => onStartFlow("voice")}
            className="w-full flex items-center justify-between p-5 rounded-2xl bg-gradient-to-r from-denim-700 to-denim-800 text-white hover:from-denim-800 hover:to-denim-950 transition-all duration-300 group hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-denim-400 text-left glow-btn"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-white/10 rounded-xl text-white group-hover:scale-110 transition-transform relative">
                {/* Ping micro-animation for AI voice icon */}
                <span className="absolute top-0 right-0 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                </span>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-base flex items-center">
                  Talk to AI Stylist
                  <span className="ml-2 text-[10px] bg-denim-500/50 border border-white/20 text-white px-2 py-0.5 rounded-full font-light uppercase tracking-wider">Voice</span>
                </h3>
                <p className="text-xs text-denim-200 font-light mt-0.5">Let our voice AI build your profile naturally</p>
              </div>
            </div>
            <div className="text-white/70 group-hover:text-white transition-colors">
              <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
